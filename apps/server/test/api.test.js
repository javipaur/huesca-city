import "dotenv/config";
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { buildServer } from "../src/app.js";

/**
 * Tests de la API (fase 4).
 * Usan la BD real de desarrollo (docker postgres local) pero limpian
 * los datos que crean (usuarios de test por prefijo de email).
 */

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-no-usar-en-produccion";

const prisma = new PrismaClient();
const app = buildServer();

const TEST_PREFIX = `test_${Date.now()}_`;
const playerEmail = `${TEST_PREFIX}player@example.com`;
const playerPassword = "Password123!";
const adminEmail = `${TEST_PREFIX}admin@example.com`;
const adminPassword = "AdminPass123!";

let playerToken = "";
let adminToken = "";
let playerId = "";
let adminId = "";
let missionId = "";
let placeId = "";

async function cleanup() {
  // Borrar en orden por relaciones
  const users = await prisma.user.findMany({
    where: { email: { startsWith: TEST_PREFIX } },
    select: { id: true },
  });
  const ids = users.map((u) => u.id);
  if (ids.length > 0) {
    await prisma.auditLog.deleteMany({ where: { actorId: { in: ids } } });
    await prisma.userMission.deleteMany({ where: { userId: { in: ids } } });
    await prisma.playerState.deleteMany({ where: { userId: { in: ids } } });
    await prisma.user.deleteMany({ where: { id: { in: ids } } });
  }
  await prisma.mission.deleteMany({ where: { title: { startsWith: TEST_PREFIX } } });
  await prisma.place.deleteMany({ where: { name: { startsWith: TEST_PREFIX } } });
  await prisma.gameSetting.deleteMany({ where: { key: { startsWith: TEST_PREFIX } } });
}

before(async () => {
  await app.ready();
  await cleanup();

  // Crear admin de prueba directamente en BD
  const hash = await argon2.hash(adminPassword);
  const admin = await prisma.user.create({
    data: {
      name: "Admin Test",
      email: adminEmail,
      passwordHash: hash,
      role: "admin",
      playerState: { create: {} },
    },
  });
  adminId = admin.id;

  // Asegurar que exista al menos una misión/place visibles para pruebas de lectura
  const mission = await prisma.mission.create({
    data: {
      title: `${TEST_PREFIX}Mision`,
      description: "Misión de prueba",
      startX: 0, startY: 0, startZ: 0,
      endX: 10, endY: 0, endZ: 10,
      active: true,
    },
  });
  missionId = mission.id;

  const place = await prisma.place.create({
    data: {
      name: `${TEST_PREFIX}Lugar`,
      description: "Lugar de prueba",
      posX: 1, posY: 0, posZ: 2,
      visible: true,
    },
  });
  placeId = place.id;
});

after(async () => {
  await cleanup();
  await app.close();
  await prisma.$disconnect();
});

test("health responde ok", async () => {
  const res = await app.inject({ method: "GET", url: "/health" });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.ok, true);
});

test("registro crea jugador y devuelve token", async () => {
  const res = await app.inject({
    method: "POST",
    url: "/auth/register",
    payload: { name: "Jugador Test", email: playerEmail, password: playerPassword },
  });
  assert.equal(res.statusCode, 201);
  const body = res.json();
  assert.ok(body.token);
  assert.equal(body.user.email, playerEmail);
  assert.equal(body.user.role, "player");
  assert.equal(body.user.blocked, false);
  assert.equal("passwordHash" in body.user, false);
  playerToken = body.token;
  playerId = body.user.id;
});

test("registro duplicado falla", async () => {
  const res = await app.inject({
    method: "POST",
    url: "/auth/register",
    payload: { name: "Otro", email: playerEmail, password: playerPassword },
  });
  assert.equal(res.statusCode, 409);
});

test("login correcto devuelve token", async () => {
  const res = await app.inject({
    method: "POST",
    url: "/auth/login",
    payload: { email: playerEmail, password: playerPassword },
  });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.ok(body.token);
  assert.equal(body.user.email, playerEmail);
  playerToken = body.token;
});

test("login con contraseña mal falla", async () => {
  const res = await app.inject({
    method: "POST",
    url: "/auth/login",
    payload: { email: playerEmail, password: "mala" },
  });
  assert.equal(res.statusCode, 401);
});

test("login admin correcto", async () => {
  const res = await app.inject({
    method: "POST",
    url: "/auth/login",
    payload: { email: adminEmail, password: adminPassword },
  });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.user.role, "admin");
  adminToken = body.token;
});

test("/me requiere auth", async () => {
  const res = await app.inject({ method: "GET", url: "/me" });
  assert.equal(res.statusCode, 401);
});

test("/me con token devuelve perfil", async () => {
  const res = await app.inject({
    method: "GET",
    url: "/me",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.user.email, playerEmail);
});

test("guardar y leer posición", async () => {
  const put = await app.inject({
    method: "PUT",
    url: "/me/position",
    headers: { authorization: `Bearer ${playerToken}` },
    payload: { x: 1.5, y: 0, z: -3.2, rotY: 1.57 },
  });
  assert.equal(put.statusCode, 200);
  const get = await app.inject({
    method: "GET",
    url: "/me/position",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(get.statusCode, 200);
  const body = get.json();
  assert.equal(body.position.x, 1.5);
  assert.equal(body.position.z, -3.2);
});

test("listar misiones y lugares (autenticado)", async () => {
  const missions = await app.inject({
    method: "GET",
    url: "/missions",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(missions.statusCode, 200);
  assert.ok(Array.isArray(missions.json().missions));

  const places = await app.inject({
    method: "GET",
    url: "/places",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(places.statusCode, 200);
  assert.ok(Array.isArray(places.json().places));
});

test("iniciar y completar misión", async () => {
  const start = await app.inject({
    method: "POST",
    url: `/me/missions/${missionId}/start`,
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(start.statusCode, 200);
  assert.equal(start.json().mission.status, "in_progress");

  const done = await app.inject({
    method: "POST",
    url: `/me/missions/${missionId}/complete`,
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(done.statusCode, 200);
  assert.equal(done.json().mission.status, "completed");
});

test("jugador NO puede usar rutas admin", async () => {
  const res = await app.inject({
    method: "GET",
    url: "/admin/users",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(res.statusCode, 403);
});

test("admin puede listar usuarios", async () => {
  const res = await app.inject({
    method: "GET",
    url: "/admin/users",
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.ok(Array.isArray(body.users));
  const found = body.users.find((u) => u.email === playerEmail);
  assert.ok(found);
});

test("admin puede cambiar ajuste y queda en audit log", async () => {
  const key = `${TEST_PREFIX}setting`;
  const put = await app.inject({
    method: "PUT",
    url: `/admin/settings/${encodeURIComponent(key)}`,
    headers: { authorization: `Bearer ${adminToken}` },
    payload: { value: "123" },
  });
  assert.equal(put.statusCode, 200);
  assert.equal(put.json().setting.value, "123");

  const audit = await app.inject({
    method: "GET",
    url: "/admin/audit-log",
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(audit.statusCode, 200);
  const logs = audit.json().logs;
  const found = logs.find((l) => l.action === "setting.update" && l.details && l.details.includes(key));
  assert.ok(found, "debe existir registro de auditoría del cambio");
});

test("admin puede bloquear y desbloquear jugador", async () => {
  const block = await app.inject({
    method: "PATCH",
    url: `/admin/users/${playerId}/block`,
    headers: { authorization: `Bearer ${adminToken}` },
    payload: { blocked: true },
  });
  assert.equal(block.statusCode, 200);
  assert.equal(block.json().user.blocked, true);

  // jugador bloqueado no puede autenticarse
  const me = await app.inject({
    method: "GET",
    url: "/me",
    headers: { authorization: `Bearer ${playerToken}` },
  });
  assert.equal(me.statusCode, 403);

  const unblock = await app.inject({
    method: "PATCH",
    url: `/admin/users/${playerId}/block`,
    headers: { authorization: `Bearer ${adminToken}` },
    payload: { blocked: false },
  });
  assert.equal(unblock.statusCode, 200);
  assert.equal(unblock.json().user.blocked, false);
});
