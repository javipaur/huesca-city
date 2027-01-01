// Punto de entrada del servidor (fase 1: prueba simple sin dependencias)
// En la fase 3 se cambiará a Fastify con la API real.

const port = Number(process.env.PORT || 3000);

const server = await import("node:http").then((m) =>
  m.createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, service: "huesca-city-server", phase: 1 }));
      return;
    }
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("Huesca City API (fase 1). Prueba: GET /health");
  })
);

server.listen(port, () => {
  console.log(`[server] escuchando en http://localhost:${port}`);
  console.log(`[server] prueba: http://localhost:${port}/health`);
});
