import "dotenv/config";
import { buildServer } from "./app.js";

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
