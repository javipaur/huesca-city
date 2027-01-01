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
│   ├── game/          # Experiencia 3D y jugabilidad
│   ├── server/        # API backend
│   └── admin/         # Panel de administración
│
├── packages/
│   └── shared/        # Tipos y recursos compartidos
│
├── data/              # Datos geográficos y recursos
│
├── package.json
└── README.md
```

---

## 🗺️ Construido a partir de la ciudad real

La recreación del entorno urbano toma como referencia datos geográficos de OpenStreetMap.

La intención es utilizar información real para representar calles y edificios, evitando inventar elementos geográficos cuando no existan datos disponibles.

Se incluirá la correspondiente atribución a OpenStreetMap y sus colaboradores.

---

## 🚀 Instalación y desarrollo

### Requisitos

- Node.js 20 o superior.
- npm.
- Git.
- Docker (para los servicios que lo requieran).

### Clonar el repositorio

```bash
git clone https://github.com/javipaur/huesca-city.git

cd huesca-city
```

### Instalar dependencias

```bash
npm install
```

### Iniciar el entorno de desarrollo

```bash
npm run dev
```

### Otros comandos

```bash
# Ejecutar el cliente 3D
npm run dev:game

# Ejecutar el servidor
npm run dev:server

# Ejecutar el panel de administración
npm run dev:admin

# Compilar los proyectos
npm run build

# Ejecutar los tests
npm run test
```

---

## 🛣️ Roadmap

- [x] Preparación del repositorio y arquitectura inicial.
- [x] Desarrollo inicial de la API Fastify.
- [x] Autenticación, roles y validaciones iniciales.
- [ ] Construcción del entorno 3D.
- [ ] Recreación del casco histórico.
- [ ] Personaje y controles de movimiento.
- [ ] Cámara en tercera persona y colisiones.
- [ ] Sistema de misiones.
- [ ] Adaptación y optimización móvil.
- [ ] Panel de administración.
- [ ] Ampliación progresiva de la ciudad.

---

## 🎯 Visión del proyecto

Huesca City quiere ir más allá de un mapa convencional.

La idea es crear una ciudad digital en la que explorar, interactuar y descubrir lugares de una manera diferente, combinando desarrollo web, modelado 3D y experiencias interactivas.

**Huesca no solo se visita. También se puede explorar virtualmente.**

---

<p align="center">
  <strong>HUESCA CITY</strong><br/>
  <em>Explore the city. Experience something different.</em>
</p>

<p align="center">
  Developed with ❤️ and technology.
</p>