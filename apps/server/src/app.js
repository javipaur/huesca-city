import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import rateLimit from "@fastify/rate-limit";
import jwt from "@fastify/jwt";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { fileURLToPath } from "node:url";

const prisma = new PrismaClient();

export function buildServer() {
  const app = Fastify({
    logger: process.env.NODE_ENV !== "test",
  });

  // CORS (en desarrollo permitimos orígenes locales; en producción se limitará)
  app.register(cors, { origin: true });
  app.register(sensible);
  app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  const jwtSecret =
    process.env.JWT_SECRET && process.env.JWT_SECRET !== "cambia_esto_por_un_secreto_largo_y_aleatorio"
      ? process.env.JWT_SECRET
      : "test-secret-no-usar-en-produccion";

  if (process.env.NODE_ENV !== "test") {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "cambia_esto_por_un_secreto_largo_y_aleatorio") {
      app.log.warn("JWT_SECRET no está configurado o usa el valor de ejemplo. Cámbialo en apps/server/.env");
    }
  }

  app.register(jwt, { secret: jwtSecret });

  // Devuelve el usuario sin datos sensibles
  function safeUser(user) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      blocked: user.blocked,
      createdAt: user.createdAt,
    };
  }

  // Hook: exige usuario autenticado
  app.decorate("authenticate", async function (request, reply) {
    try {
      await request.jwtVerify();
      const user = await prisma.user.findUnique({
        where: { id: request.user.sub },
        select: { id: true, name: true, email: true, role: true, blocked: true, createdAt: true },
      });
      if (!user) return reply.unauthorized("Usuario no encontrado");
      if (user.blocked) return reply.forbidden("Usuario bloqueado");
      request.currentUser = user;
    } catch {
      return reply.unauthorized("Token no válido o ausente");
    }
  });

  // Hook: exige rol admin (usar después de authenticate)
  app.decorate("requireAdmin", async function (request, reply) {
    if (!request.currentUser) return reply.unauthorized("No autenticado");
    if (request.currentUser.role !== "admin") {
      return reply.forbidden("Solo administradores");
    }
  });

  // -------------------------
  // Salud
  // -------------------------
  app.get("/health", async () => ({ ok: true, service: "huesca-city-server", phase: 4 }));

  // -------------------------
  // Auth
  // -------------------------
  app.post(
    "/auth/register",
    {
      config: { rateLimit: { max: 10, timeWindow: "1 minute" } },
      schema: {
        body: {
          type: "object",
          required: ["name", "email", "password"],
          additionalProperties: false,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 60 },
            email: { type: "string", format: "email", maxLength: 120 },
            password: { type: "string", minLength: 8, maxLength: 100 },
          },
        },
      },
    },
    async (request, reply) => {
      const { name, email, password } = request.body;
      const emailNorm = email.toLowerCase().trim();

      const existing = await prisma.user.findUnique({ where: { email: emailNorm } });
      if (existing) return reply.conflict("Ya existe un usuario con ese email");

      const passwordHash = await argon2.hash(password);
      const user = await prisma.user.create({
        data: {
          name: name.trim(),
          email: emailNorm,
          passwordHash,
          role: "player",
          playerState: { create: {} },
        },
      });

      const token = app.jwt.sign({ sub: user.id, role: user.role });
      return reply.code(201).send({ token, user: safeUser(user) });
    }
  );

  app.post(
    "/auth/login",
    {
      config: { rateLimit: { max: 10, timeWindow: "1 minute" } },
      schema: {
        body: {
          type: "object",
          required: ["email", "password"],
          additionalProperties: false,
          properties: {
            email: { type: "string", format: "email", maxLength: 120 },
            password: { type: "string", minLength: 1, maxLength: 100 },
          },
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body;
      const emailNorm = email.toLowerCase().trim();

      const user = await prisma.user.findUnique({ where: { email: emailNorm } });
      if (!user) return reply.unauthorized("Email o contraseña incorrectos");
      if (user.blocked) return reply.forbidden("Usuario bloqueado");

      const ok = await argon2.verify(user.passwordHash, password);
      if (!ok) return reply.unauthorized("Email o contraseña incorrectos");

      const token = app.jwt.sign({ sub: user.id, role: user.role });
      return { token, user: safeUser(user) };
    }
  );

  app.get("/me", { preHandler: [app.authenticate] }, async (request) => {
    return { user: request.currentUser };
  });

  // -------------------------
  // Posición del jugador
  // -------------------------
  app.get("/me/position", { preHandler: [app.authenticate] }, async (request, reply) => {
    const state = await prisma.playerState.findUnique({ where: { userId: request.currentUser.id } });
    if (!state) return reply.notFound("No hay estado de jugador");
    return {
      position: { x: state.posX, y: state.posY, z: state.posZ, rotY: state.rotY, lastSeenAt: state.lastSeenAt },
    };
  });

  app.put(
    "/me/position",
    {
      preHandler: [app.authenticate],
      schema: {
        body: {
          type: "object",
          required: ["x", "y", "z", "rotY"],
          additionalProperties: false,
          properties: {
            x: { type: "number" },
            y: { type: "number" },
            z: { type: "number" },
            rotY: { type: "number" },
          },
        },
      },
    },
    async (request) => {
      const { x, y, z, rotY } = request.body;
      const state = await prisma.playerState.upsert({
        where: { userId: request.currentUser.id },
        update: { posX: x, posY: y, posZ: z, rotY, lastSeenAt: new Date() },
        create: { userId: request.currentUser.id, posX: x, posY: y, posZ: z, rotY, lastSeenAt: new Date() },
      });
      return {
        position: { x: state.posX, y: state.posY, z: state.posZ, rotY: state.rotY, lastSeenAt: state.lastSeenAt },
      };
    }
  );

  // -------------------------
  // Misiones (jugador)
  // -------------------------
  app.get("/missions", { preHandler: [app.authenticate] }, async () => {
    const missions = await prisma.mission.findMany({
      where: { active: true },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        startX: true,
        startY: true,
        startZ: true,
        endX: true,
        endY: true,
        endZ: true,
        active: true,
      },
    });
    return { missions };
  });

  app.get("/me/missions", { preHandler: [app.authenticate] }, async (request) => {
    const rows = await prisma.userMission.findMany({
      where: { userId: request.currentUser.id },
      include: { mission: { select: { id: true, title: true, description: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return {
      missions: rows.map((r) => ({
        missionId: r.missionId,
        status: r.status,
        startedAt: r.startedAt,
        completedAt: r.completedAt,
        mission: r.mission,
      })),
    };
  });

  app.post(
    "/me/missions/:missionId/start",
    {
      preHandler: [app.authenticate],
      schema: {
        params: {
          type: "object",
          required: ["missionId"],
          additionalProperties: false,
          properties: { missionId: { type: "string", minLength: 1 } },
        },
      },
    },
    async (request, reply) => {
      const { missionId } = request.params;
      const mission = await prisma.mission.findUnique({ where: { id: missionId } });
      if (!mission || !mission.active) return reply.notFound("Misión no encontrada");

      const row = await prisma.userMission.upsert({
        where: { userId_missionId: { userId: request.currentUser.id, missionId } },
        update: { status: "in_progress", startedAt: new Date(), completedAt: null },
        create: { userId: request.currentUser.id, missionId, status: "in_progress", startedAt: new Date() },
      });
      return { mission: { missionId: row.missionId, status: row.status, startedAt: row.startedAt, completedAt: row.completedAt } };
    }
  );

  app.post(
    "/me/missions/:missionId/complete",
    {
      preHandler: [app.authenticate],
      schema: {
        params: {
          type: "object",
          required: ["missionId"],
          additionalProperties: false,
          properties: { missionId: { type: "string", minLength: 1 } },
        },
      },
    },
    async (request, reply) => {
      const { missionId } = request.params;
      const mission = await prisma.mission.findUnique({ where: { id: missionId } });
      if (!mission) return reply.notFound("Misión no encontrada");

      const existing = await prisma.userMission.findUnique({
        where: { userId_missionId: { userId: request.currentUser.id, missionId } },
      });
      if (!existing) return reply.badRequest("Primero debes iniciar la misión");

      const row = await prisma.userMission.update({
        where: { userId_missionId: { userId: request.currentUser.id, missionId } },
        data: { status: "completed", completedAt: new Date() },
      });
      return { mission: { missionId: row.missionId, status: row.status, startedAt: row.startedAt, completedAt: row.completedAt } };
    }
  );

  // -------------------------
  // Lugares
  // -------------------------
  app.get("/places", { preHandler: [app.authenticate] }, async () => {
    const places = await prisma.place.findMany({
      where: { visible: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, description: true, posX: true, posY: true, posZ: true },
    });
    return { places };
  });

  // -------------------------
  // Ajustes del juego (lectura)
  // -------------------------
  app.get("/settings", { preHandler: [app.authenticate] }, async () => {
    const rows = await prisma.gameSetting.findMany({ orderBy: { key: "asc" } });
    const settings = {};
    for (const r of rows) settings[r.key] = r.value;
    return { settings };
  });

  // -------------------------
  // Admin
  // -------------------------
  app.get("/admin/users", { preHandler: [app.authenticate, app.requireAdmin] }, async () => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        blocked: true,
        createdAt: true,
        playerState: { select: { posX: true, posY: true, posZ: true, rotY: true, lastSeenAt: true } },
      },
    });
    return { users };
  });

  app.patch(
    "/admin/users/:id/block",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        params: {
          type: "object",
          required: ["id"],
          additionalProperties: false,
          properties: { id: { type: "string", minLength: 1 } },
        },
        body: {
          type: "object",
          required: ["blocked"],
          additionalProperties: false,
          properties: { blocked: { type: "boolean" } },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const { blocked } = request.body;

      if (id === request.currentUser.id && blocked) {
        return reply.badRequest("No puedes bloquearte a ti mismo");
      }

      const target = await prisma.user.findUnique({ where: { id } });
      if (!target) return reply.notFound("Usuario no encontrado");

      const user = await prisma.user.update({
        where: { id },
        data: { blocked },
        select: { id: true, name: true, email: true, role: true, blocked: true, createdAt: true },
      });

      await prisma.auditLog.create({
        data: {
          actorId: request.currentUser.id,
          action: blocked ? "user.block" : "user.unblock",
          details: JSON.stringify({ targetUserId: id, email: target.email }),
        },
      });

      return { user };
    }
  );

  app.post(
    "/admin/missions",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        body: {
          type: "object",
          required: ["title", "description", "startX", "startZ", "endX", "endZ"],
          additionalProperties: false,
          properties: {
            title: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", minLength: 2, maxLength: 1000 },
            startX: { type: "number" },
            startY: { type: "number" },
            startZ: { type: "number" },
            endX: { type: "number" },
            endY: { type: "number" },
            endZ: { type: "number" },
            active: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const b = request.body;
      const mission = await prisma.mission.create({
        data: {
          title: b.title.trim(),
          description: b.description.trim(),
          startX: b.startX,
          startY: b.startY ?? 0,
          startZ: b.startZ,
          endX: b.endX,
          endY: b.endY ?? 0,
          endZ: b.endZ,
          active: b.active ?? true,
        },
      });
      await prisma.auditLog.create({
        data: {
          actorId: request.currentUser.id,
          action: "mission.create",
          details: JSON.stringify({ missionId: mission.id, title: mission.title }),
        },
      });
      return reply.code(201).send({ mission });
    }
  );

  app.patch(
    "/admin/missions/:id",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        params: { type: "object", required: ["id"], additionalProperties: false, properties: { id: { type: "string", minLength: 1 } } },
        body: {
          type: "object",
          additionalProperties: false,
          properties: {
            title: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", minLength: 2, maxLength: 1000 },
            startX: { type: "number" },
            startY: { type: "number" },
            startZ: { type: "number" },
            endX: { type: "number" },
            endY: { type: "number" },
            endZ: { type: "number" },
            active: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const exists = await prisma.mission.findUnique({ where: { id } });
      if (!exists) return reply.notFound("Misión no encontrada");
      const mission = await prisma.mission.update({ where: { id }, data: request.body });
      await prisma.auditLog.create({
        data: { actorId: request.currentUser.id, action: "mission.update", details: JSON.stringify({ missionId: id }) },
      });
      return { mission };
    }
  );

  app.post(
    "/admin/places",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        body: {
          type: "object",
          required: ["name", "description", "posX", "posZ"],
          additionalProperties: false,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", minLength: 2, maxLength: 1000 },
            posX: { type: "number" },
            posY: { type: "number" },
            posZ: { type: "number" },
            visible: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const b = request.body;
      const place = await prisma.place.create({
        data: {
          name: b.name.trim(),
          description: b.description.trim(),
          posX: b.posX,
          posY: b.posY ?? 0,
          posZ: b.posZ,
          visible: b.visible ?? true,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: request.currentUser.id, action: "place.create", details: JSON.stringify({ placeId: place.id, name: place.name }) },
      });
      return reply.code(201).send({ place });
    }
  );

  app.patch(
    "/admin/places/:id",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        params: { type: "object", required: ["id"], additionalProperties: false, properties: { id: { type: "string", minLength: 1 } } },
        body: {
          type: "object",
          additionalProperties: false,
          properties: {
            name: { type: "string", minLength: 2, maxLength: 120 },
            description: { type: "string", minLength: 2, maxLength: 1000 },
            posX: { type: "number" },
            posY: { type: "number" },
            posZ: { type: "number" },
            visible: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const { id } = request.params;
      const exists = await prisma.place.findUnique({ where: { id } });
      if (!exists) return reply.notFound("Lugar no encontrado");
      const place = await prisma.place.update({ where: { id }, data: request.body });
      await prisma.auditLog.create({
        data: { actorId: request.currentUser.id, action: "place.update", details: JSON.stringify({ placeId: id }) },
      });
      return { place };
    }
  );

  app.put(
    "/admin/settings/:key",
    {
      preHandler: [app.authenticate, app.requireAdmin],
      schema: {
        params: { type: "object", required: ["key"], additionalProperties: false, properties: { key: { type: "string", minLength: 1, maxLength: 60 } } },
        body: { type: "object", required: ["value"], additionalProperties: false, properties: { value: { type: "string", minLength: 1, maxLength: 200 } } },
      },
    },
    async (request) => {
      const { key } = request.params;
      const { value } = request.body;
      const setting = await prisma.gameSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
      await prisma.auditLog.create({
        data: { actorId: request.currentUser.id, action: "setting.update", details: JSON.stringify({ key, value }) },
      });
      return { setting };
    }
  );

  app.get("/admin/audit-log", { preHandler: [app.authenticate, app.requireAdmin] }, async () => {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { actor: { select: { id: true, email: true, name: true } } },
    });
    return { logs };
  });

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}

export { prisma };

async function start() {
  const app = buildServer();
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "0.0.0.0";
  try {
    await app.listen({ port, host });
    console.log(`[server] escuchando en http://localhost:${port}`);
    console.log(`[server] health: http://localhost:${port}/health`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

// Arranque solo cuando se ejecuta este archivo directamente
const thisFile = fileURLToPath(import.meta.url);
const argvFile = process.argv[1] ? process.argv[1] : "";
if (argvFile && thisFile.toLowerCase() === argvFile.replace(/\\/g, "/").toLowerCase() || argvFile.endsWith("src/index.js") || argvFile.endsWith("src\\index.js")) {
  start();
}
