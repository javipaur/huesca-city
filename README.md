# 🏙️ HUESCA CITY

### Discover Huesca. Explore it. Live the experience.

**Huesca City** es una experiencia urbana interactiva en 3D que permite explorar el casco histórico de Huesca desde una perspectiva inmersiva en tercera persona.

Recorre sus calles, descubre sus lugares más emblemáticos y completa misiones mientras exploras una recreación digital de la ciudad.

<br/>

<!-- HERO: sustituye esta imagen por la captura de Stitch -->
<p align="center">
  <img src="docs/assets/huesca-city-preview.png" alt="Huesca City - Experiencia urbana 3D" width="100%" />
</p>

<p align="center">
  <strong>Una nueva forma de descubrir Huesca.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge" />
  <img src="https://img.shields.io/badge/3D-Three.js-black?style=for-the-badge&logo=threedotjs" />
  <img src="https://img.shields.io/badge/TypeScript-Ready-blue?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/Platform-Web-4285F4?style=for-the-badge" />
</p>

---

## 🌆 El proyecto

Huesca City nace con una idea: transformar la ciudad en un entorno digital explorable.

El proyecto combina tecnologías web modernas y gráficos 3D para construir una experiencia interactiva en la que el usuario puede desplazarse libremente por diferentes zonas de la ciudad.

El objetivo es recrear progresivamente el entorno urbano, sus calles y edificios, incorporando personajes, navegación, misiones y nuevas posibilidades de interacción.

### 🧭 Explora lugares emblemáticos

La primera experiencia de juego está centrada en el casco histórico de Huesca:

- **Plaza López Allué**
- **San Pedro el Viejo**
- **Ayuntamiento**
- **Catedral de Huesca**

### 🎮 ¿Qué podrás hacer?

- Explorar la ciudad en tercera persona.
- Caminar y correr por el entorno urbano.
- Descubrir edificios y espacios emblemáticos.
- Completar misiones y objetivos.
- Recoger y entregar objetos.
- Consultar información mediante elementos interactivos.
- Disfrutar de una experiencia adaptada a dispositivos móviles.

---

## 🖥️ Tecnologías

| Tecnología | Utilización |
|---|---|
| TypeScript | Desarrollo tipado |
| Three.js | Renderizado y entorno 3D |
| Vite | Desarrollo y compilación del cliente |
| Node.js | Entorno de ejecución |
| Fastify | API backend |
| PostgreSQL | Persistencia de datos |
| Prisma | ORM y acceso a datos |
| Docker | Entorno de servicios |

---

## 🏗️ Arquitectura del proyecto

El proyecto está organizado como un monorepo para separar las diferentes responsabilidades:

```text
huesca-city/
│
├── apps/
│   ├── game/          # Experiencia 3D y