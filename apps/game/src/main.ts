import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("No se encontró #app");

app.innerHTML = `
  <main class="page">
    <p class="tag">Fase 1 · Estructura</p>
    <h1>Huesca City</h1>
    <p>Juego web 3D (móvil primero). Esta es la página de prueba de <strong>apps/game</strong>.</p>
    <ul>
      <li>✅ Vite + TypeScript funcionando</li>
      <li>✅ Estructura de workspaces creada</li>
      <li>⏳ Fase 2: base de datos</li>
    </ul>
    <p class="small">Si ves esto en el navegador, la fase 1 está bien montada.</p>
  </main>
`;
