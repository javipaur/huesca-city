import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const adminName = process.env.ADMIN_NAME || "Admin";
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@huesca.city").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.trim().length < 8) {
    throw new Error(
      "Falta ADMIN_PASSWORD en .env (mínimo 8 caracteres). " +
        "Copia .env.example a .env y pon tu contraseña de admin antes de ejecutar el seed."
    );
  }

  // Contraseña guardada como hash con argon2 (nunca en texto claro)
  const passwordHash = await argon2.hash(adminPassword);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash,
      role: "admin",
      blocked: false,
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "admin",
      blocked: false,
    },
  });

  // Estado inicial del jugador/admin (posición por defecto)
  await prisma.playerState.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      posX: 0,
      posY: 0,
      posZ: 0,
      rotY: 0,
    },
  });

  // Ajustes del juego por defecto (se pueden cambiar desde el panel en fase 8)
  const settings = [
    { key: "walk_speed", value: "2.5" },
    { key: "run_speed", value: "5.0" },
    { key: "camera_distance", value: "6" },
    { key: "maintenance_mode", value: "false" },
  ];

  for (const s of settings) {
    await prisma.gameSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }

  // Lugares reales del casco antiguo de Huesca (coordenadas provisionales en metros,
  // se ajustarán cuando carguemos el mapa OSM en la fase 6)
  const places = [
    {
      name: "Plaza López Allué",
      description: "Plaza del casco antiguo de Huesca (punto de inicio de la misión).",
      posX: 0,
      posY: 0,
      posZ: 0,
    },
    {
      name: "Catedral de Huesca",
      description: "Catedral de la Transfiguración del Señor.",
      posX: 120,
      posY: 0,
      posZ: -80,
    },
    {
      name: "Iglesia de San Pedro el Viejo",
      description: "Monasterio románico de San Pedro el Viejo.",
      posX: -60,
      posY: 0,
      posZ: -120,
    },
    {
      name: "Ayuntamiento de Huesca",
      description: "Ayuntamiento de Huesca.",
      posX: 40,
      posY: 0,
      posZ: -40,
    },
  ];

  for (const p of places) {
    const existing = await prisma.place.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.place.create({ data: p });
    }
  }

  // Misión principal de la fase 1 del juego
  const missionTitle = "El paquete de la plaza";
  const existingMission = await prisma.mission.findFirst({ where: { title: missionTitle } });
  if (!existingMission) {
    await prisma.mission.create({
      data: {
        title: missionTitle,
        description:
          "Recoge un paquete en la Plaza López Allué y llévalo a la Catedral de Huesca.",
        startX: 0,
        startY: 0,
        startZ: 0,
        endX: 120,
        endY: 0,
        endZ: -80,
        active: true,
      },
    });
  }

  const counts = {
    users: await prisma.user.count(),
    playerStates: await prisma.playerState.count(),
    missions: await prisma.mission.count(),
    places: await prisma.place.count(),
    settings: await prisma.gameSetting.count(),
  };

  console.log("Seed completado.");
  console.log(`Admin: ${adminEmail} (rol: ${admin.role})`);
  console.log("Tablas con datos:", counts);
}

main()
  .catch((e) => {
    console.error("Error en seed:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
