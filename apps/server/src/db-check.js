import "dotenv/config";

// Pequeño script para comprobar que la BD responde y ver conteos.
// Uso: node src/db-check.js

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const counts = {
    users: await prisma.user.count(),
    player_state: await prisma.playerState.count(),
    missions: await prisma.mission.count(),
    user_missions: await prisma.userMission.count(),
    places: await prisma.place.count(),
    game_settings: await prisma.gameSetting.count(),
    audit_log: await prisma.auditLog.count(),
  };

  console.log("Conexión OK. Conteo de filas por tabla:");
  for (const [table, n] of Object.entries(counts)) {
    console.log(`- ${table}: ${n}`);
  }
}

main()
  .catch((e) => {
    console.error("Error al conectar con la BD:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
