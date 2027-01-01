import "./style.css";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) throw new Error("No se encontró #app");

app.innerHTML = `
  <main class="page">
    <p class="tag">Fase 1 · Estructura</p>
    <h1>Huesca City — Panel admin</h1>
    <p>Página de prueba de <strong>apps/admin</strong>.</p>
    <p class="small">El panel real se hará en la fase 7 (solo para admins).</p>
  </main>
`;
