import "./style.css";
import * as THREE from "three";

/**
 * FASE 3 - Prototipo de coche en escenario de pruebas.
 * Objetivo: conducir con teclado o joystick táctil, chocar con obstáculos,
 * cámara en tercera persona, velocímetro y botón de reiniciar.
 *
 * Nota: esto es un escenario de PRUEBAS (no es el mapa real de Huesca).
 * El mapa real (OSM) se cargará en la fase 6.
 */

// -----------------------------
// Utilidades pequeñas
// -----------------------------
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// -----------------------------
// DOM
// -----------------------------
const canvas = document.getElementById("game-canvas") as HTMLCanvasElement | null;
const speedEl = document.getElementById("speed-value") as HTMLSpanElement | null;
const resetBtn = document.getElementById("btn-reset") as HTMLButtonElement | null;
const resetBtnTouch = document.getElementById("btn-reset-touch") as HTMLButtonElement | null;
const joystickBase = document.getElementById("joystick-base") as HTMLDivElement | null;
const joystickKnob = document.getElementById("joystick-knob") as HTMLDivElement | null;

if (!canvas || !speedEl || !resetBtn || !resetBtnTouch || !joystickBase || !joystickKnob) {
  throw new Error("Faltan elementos del HTML. Revisa apps/game/index.html");
}

// A partir de aquí TS sabe que existen
const canvasEl: HTMLCanvasElement = canvas;
const speedElSafe: HTMLSpanElement = speedEl;
const resetBtnEl: HTMLButtonElement = resetBtn;
const resetBtnTouchEl: HTMLButtonElement = resetBtnTouch;
const joystickBaseEl: HTMLDivElement = joystickBase;
const joystickKnobEl: HTMLDivElement = joystickKnob;

// -----------------------------
// Renderer / Escena / Cámara
// -----------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe3f2); // cielo suave
scene.fog = new THREE.Fog(0xcfe3f2, 45, 140);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 300);
camera.position.set(0, 8, -12);

const renderer = new THREE.WebGLRenderer({
  canvas: canvasEl,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// -----------------------------
// Luces
// -----------------------------
const hemi = new THREE.HemisphereLight(0xffffff, 0x6f8a5f, 0.95);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff3d6, 1.0);
sun.position.set(25, 40, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -60;
sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60;
sun.shadow.camera.bottom = -60;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 140;
scene.add(sun);
scene.add(sun.target);

// -----------------------------
// Suelo (escenario de pruebas)
// -----------------------------
const GROUND_SIZE = 120;
const groundGeo = new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x8a9a7a, roughness: 1, metalness: 0 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Cuadrícula suave para ver el movimiento
const grid = new THREE.GridHelper(GROUND_SIZE, 24, 0x6f7f63, 0x9aaa8f);
grid.position.y = 0.01;
scene.add(grid);

// Pista/zonas simples (solo visual)
const roadMat = new THREE.MeshStandardMaterial({ color: 0x707777, roughness: 0.95, metalness: 0.02 });
const road1 = new THREE.Mesh(new THREE.PlaneGeometry(14, 90), roadMat);
road1.rotation.x = -Math.PI / 2;
road1.position.set(0, 0.02, 0);
road1.receiveShadow = true;
scene.add(road1);

const road2 = new THREE.Mesh(new THREE.PlaneGeometry(70, 14), roadMat);
road2.rotation.x = -Math.PI / 2;
road2.position.set(0, 0.02, -10);
road2.receiveShadow = true;
scene.add(road2);

// -----------------------------
// Obstáculos / límites (colisión AABB)
// -----------------------------
type BoxCollider = {
  mesh: THREE.Mesh;
  halfW: number; // X
  halfD: number; // Z
};

const colliders: BoxCollider[] = [];

function addBox(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: number,
  opts?: { cast?: boolean; receive?: boolean }
): BoxCollider {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.05 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts?.cast ?? true;
  mesh.receiveShadow = opts?.receive ?? true;
  scene.add(mesh);
  const collider = { mesh, halfW: w / 2, halfD: d / 2 };
  colliders.push(collider);
  return collider;
}

// Muros límite del escenario
const WALL_H = 2.2;
const WALL_T = 1.2;
const LIMIT = GROUND_SIZE / 2 - 2;
addBox(GROUND_SIZE - 2, WALL_H, WALL_T, 0, WALL_H / 2, -LIMIT, 0xc9b8a5); // norte
addBox(GROUND_SIZE - 2, WALL_H, WALL_T, 0, WALL_H / 2, LIMIT, 0xc9b8a5);  // sur
addBox(WALL_T, WALL_H, GROUND_SIZE - 2, -LIMIT, WALL_H / 2, 0, 0xc9b8a5); // oeste
addBox(WALL_T, WALL_H, GROUND_SIZE - 2, LIMIT, WALL_H / 2, 0, 0xc9b8a5);  // este

// "Edificios" de prueba (no son Huesca real, solo escenario)
addBox(10, 5, 8, -18, 2.5, -18, 0xd7c6b0);
addBox(8, 4, 10, 18, 2, -22, 0xcdbca8);
addBox(12, 6, 7, 20, 3, 18, 0xdacaa9);
addBox(7, 3.5, 7, -20, 1.75, 18, 0xcab89f);
addBox(6, 3, 12, -6, 1.5, 24, 0xd2c1aa);
addBox(6, 3, 6, 6, 1.5, -34, 0xd2c1aa);

// Conos/cajas pequeñas para practicar esquiva
addBox(1.2, 1.2, 1.2, -4, 0.6, -2, 0xe07a3f);
addBox(1.2, 1.2, 1.2, 4, 0.6, 6, 0xe07a3f);
addBox(1.2, 1.2, 1.2, -2, 0.6, 14, 0xe07a3f);
addBox(1.2, 1.2, 1.2, 10, 0.6, -6, 0xe07a3f);

// -----------------------------
// Coche (modelo simple con primitivas)
// -----------------------------
const car = new THREE.Group();
scene.add(car);

const carBodyMat = new THREE.MeshStandardMaterial({ color: 0xd45a42, roughness: 0.45, metalness: 0.2 });
const carTopMat = new THREE.MeshStandardMaterial({ color: 0xb94834, roughness: 0.5, metalness: 0.15 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fd3ea, roughness: 0.15, metalness: 0.4 });
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9, metalness: 0.05 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xbfc6cc, roughness: 0.4, metalness: 0.5 });

const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 3.6), carBodyMat);
body.position.y = 0.55;
body.castShadow = true;
body.receiveShadow = true;
car.add(body);

const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 1.6), carTopMat);
top.position.set(0, 1.05, -0.2);
top.castShadow = true;
car.add(top);

const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 0.1), glassMat);
windshield.position.set(0, 1.02, 0.65);
windshield.rotation.x = -0.15;
car.add(windshield);

const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.1), glassMat);
rearGlass.position.set(0, 1.0, -1.0);
rearGlass.rotation.x = 0.2;
car.add(rearGlass);

// Parachoques / detalles
const bumperMat = new THREE.MeshStandardMaterial({ color: 0x2f3336, roughness: 0.8, metalness: 0.1 });
const bumperFront = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.25, 0.2), bumperMat);
bumperFront.position.set(0, 0.35, 1.78);
bumperFront.castShadow = true;
car.add(bumperFront);
const bumperRear = bumperFront.clone();
bumperRear.position.z = -1.78;
car.add(bumperRear);

// Luces
const headMat = new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffe07a, emissiveIntensity: 0.8 });
const headL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.05), headMat);
headL.position.set(-0.55, 0.58, 1.83);
car.add(headL);
const headR = headL.clone();
headR.position.x = 0.55;
car.add(headR);

const tailMat = new THREE.MeshStandardMaterial({ color: 0xff6b5a, emissive: 0xd83a2a, emissiveIntensity: 0.6 });
const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.05), tailMat);
tailL.position.set(-0.55, 0.58, -1.83);
car.add(tailL);
const tailR = tailL.clone();
tailR.position.x = 0.55;
car.add(tailR);

// Ruedas (visual) - giran según velocidad
const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 14);
wheelGeo.rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10);
rimGeo.rotateZ(Math.PI / 2);

function makeWheel(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0.34, z);
  const tire = new THREE.Mesh(wheelGeo, wheelMat);
  tire.castShadow = true;
  g.add(tire);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  g.add(rim);
  car.add(g);
  return g;
}

const wheelFL = makeWheel(-0.82, 1.15);
const wheelFR = makeWheel(0.82, 1.15);
const wheelRL = makeWheel(-0.82, -1.15);
const wheelRR = makeWheel(0.82, -1.15);
const wheels = [wheelFL, wheelFR, wheelRL, wheelRR];

// Tamaño del coche para colisiones (caja aproximada)
const CAR_HALF_W = 0.95;
const CAR_HALF_D = 1.9;

// Estado inicial del coche
const startPosition = new THREE.Vector3(0, 0, 20);
const startRotation = 0; // mirando hacia -Z
car.position.copy(startPosition);
car.rotation.y = startRotation;

// -----------------------------
// Estado de control / física simple
// -----------------------------
const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

const joystick = {
  active: false,
  pointerId: -1,
  x: 0, // -1..1 (izq/der)
  y: 0, // -1..1 (arriba/abajo, arriba = acelerar)
};

let speed = 0; // m/s (aprox). + adelante, - atrás
let heading = startRotation; // radianes
let steerAngle = 0; // visual / control

const MAX_SPEED = 14;          // m/s (~50 km/h)
const MAX_REVERSE = 5.5;       // m/s
const ACCEL = 18;              // m/s^2
const BRAKE = 26;              // m/s^2
const FRICTION = 6;            // desaceleración natural
const TURN_RATE = 1.9;         // rad/s a baja velocidad
const MAX_STEER = 0.45;        // rad (visual ruedas delanteras)

// Cámara (suavizado)
const camTargetPos = new THREE.Vector3();
const camLookAt = new THREE.Vector3();
const camDesired = new THREE.Vector3();
let camCurrentPos = new THREE.Vector3(0, 8, 32);
let camCurrentLook = new THREE.Vector3(0, 1, 20);

function resetCar(): void {
  car.position.copy(startPosition);
  car.rotation.y = startRotation;
  heading = startRotation;
  speed = 0;
  steerAngle = 0;
  // colocar cámara detrás sin salto brusco
  camCurrentPos.set(startPosition.x, 8, startPosition.z + 12);
  camCurrentLook.set(startPosition.x, 1, startPosition.z);
}

resetBtnEl.addEventListener("click", resetCar);
resetBtnTouchEl.addEventListener("click", resetCar);

// -----------------------------
// Teclado
// -----------------------------
function setKey(e: KeyboardEvent, pressed: boolean): void {
  const k = e.key.toLowerCase();
  if (k === "arrowup" || k === "w") keys.up = pressed;
  if (k === "arrowdown" || k === "s") keys.down = pressed;
  if (k === "arrowleft" || k === "a") keys.left = pressed;
  if (k === "arrowright" || k === "d") keys.right = pressed;

  if (pressed && k === "r") {
    resetCar();
  }
}

window.addEventListener("keydown", (e) => {
  // Evitar scroll con flechas/espacio
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }
  setKey(e, true);
});
window.addEventListener("keyup", (e) => setKey(e, false));

// -----------------------------
// Joystick táctil (y también ratón) para mover/girar
// -----------------------------
function updateJoystickKnob(): void {
  const maxPx = 34; // recorrido visual del knob
  const x = joystick.x * maxPx;
  const y = -joystick.y * maxPx; // en pantalla Y crece hacia abajo
  joystickKnobEl.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
}

function resetJoystick(): void {
  joystick.active = false;
  joystick.pointerId = -1;
  joystick.x = 0;
  joystick.y = 0;
  updateJoystickKnob();
}

function handleJoystickPointer(clientX: number, clientY: number): void {
  const rect = joystickBaseEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;

  // Normalizamos a -1..1 dentro de un radio
  const radius = rect.width * 0.36;
  let nx = dx / radius;
  let ny = -(dy / radius); // arriba positivo (acelerar)

  // Limitar a círculo
  const len = Math.hypot(nx, ny);
  if (len > 1) {
    nx /= len;
    ny /= len;
  }

  // Zona muerta pequeña para que no tiemble
  const dead = 0.12;
  joystick.x = Math.abs(nx) < dead ? 0 : nx;
  joystick.y = Math.abs(ny) < dead ? 0 : ny;
  updateJoystickKnob();
}

joystickBaseEl.addEventListener("pointerdown", (e) => {
  joystick.active = true;
  joystick.pointerId = e.pointerId;
  joystickBaseEl.setPointerCapture(e.pointerId);
  handleJoystickPointer(e.clientX, e.clientY);
  e.preventDefault();
});

joystickBaseEl.addEventListener("pointermove", (e) => {
  if (!joystick.active || e.pointerId !== joystick.pointerId) return;
  handleJoystickPointer(e.clientX, e.clientY);
  e.preventDefault();
});

function endJoystick(e: PointerEvent): void {
  if (e.pointerId !== joystick.pointerId) return;
  resetJoystick();
  e.preventDefault();
}
joystickBaseEl.addEventListener("pointerup", endJoystick);
joystickBaseEl.addEventListener("pointercancel", endJoystick);
joystickBaseEl.addEventListener("pointerleave", (e) => {
  // Si el puntero sigue presionado, mantenemos control; si no, reseteamos
  if (!joystick.active) return;
  if (e.pointerId === joystick.pointerId && e.pressure === 0) resetJoystick();
});

// Evitar gestos del navegador sobre el canvas/controles
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });

// -----------------------------
// Colisiones (coche como círculo aproximado vs cajas AABB)
// -----------------------------
function resolveCollisions(nextX: number, nextZ: number): { x: number; z: number; hit: boolean } {
  let x = nextX;
  let z = nextZ;
  let hit = false;
  const carRadius = Math.max(CAR_HALF_W, 0.9); // aproximación simple y estable

  for (const c of colliders) {
    const bx = c.mesh.position.x;
    const bz = c.mesh.position.z;
    const minX = bx - c.halfW - carRadius;
    const maxX = bx + c.halfW + carRadius;
    const minZ = bz - c.halfD - carRadius;
    const maxZ = bz + c.halfD + carRadius;

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      // Estamos dentro de la caja expandida: sacamos por el lado más cercano
      const dxLeft = x - minX;
      const dxRight = maxX - x;
      const dzTop = z - minZ;
      const dzBottom = maxZ - z;
      const minPen = Math.min(dxLeft, dxRight, dzTop, dzBottom);

      if (minPen === dxLeft) x = minX;
      else if (minPen === dxRight) x = maxX;
      else if (minPen === dzTop) z = minZ;
      else z = maxZ;

      hit = true;
    }
  }

  // Límite extra por si acaso
  const maxRange = GROUND_SIZE / 2 - 2;
  x = clamp(x, -maxRange, maxRange);
  z = clamp(z, -maxRange, maxRange);

  return { x, z, hit };
}

// -----------------------------
// Bucle de juego
// -----------------------------
const clock = new THREE.Clock();

function getInput() {
  // Teclado
  let throttle = 0; // -1..1
  let steer = 0;    // -1..1

  if (keys.up) throttle += 1;
  if (keys.down) throttle -= 1;
  if (keys.left) steer += 1;
  if (keys.right) steer -= 1;

  // Joystick (tiene prioridad si se está usando)
  if (joystick.active || Math.abs(joystick.x) > 0 || Math.abs(joystick.y) > 0) {
    throttle = clamp(joystick.y, -1, 1);
    steer = clamp(joystick.x, -1, 1);
  }

  return { throttle, steer };
}

function update(dt: number): void {
  const { throttle, steer } = getInput();

  // Acelerar / frenar / marcha atrás
  if (throttle > 0) {
    // Acelerar hacia adelante
    speed += throttle * ACCEL * dt;
  } else if (throttle < 0) {
    // Si vamos hacia adelante, frena; si ya estamos parados, marcha atrás
    if (speed > 0.5) {
      speed += throttle * BRAKE * dt; // throttle es negativo
    } else {
      speed += throttle * (ACCEL * 0.7) * dt; // marcha atrás más suave
    }
  } else {
    // Rozamiento natural
    if (speed > 0) speed = Math.max(0, speed - FRICTION * dt);
    if (speed < 0) speed = Math.min(0, speed + FRICTION * dt);
  }

  speed = clamp(speed, -MAX_REVERSE, MAX_SPEED);

  // Giro: solo gira si el coche se mueve (un poco de realismo)
  const speedFactor = clamp(Math.abs(speed) / MAX_SPEED, 0, 1);
  const turnStrength = (0.25 + speedFactor * 0.75); // gira poco parado/lento
  const reverseFactor = speed < -0.2 ? -1 : 1; // al ir marcha atrás se invierte el giro

  // Suavizamos el ángulo de dirección (para que no sea brusco)
  const targetSteer = steer * MAX_STEER;
  steerAngle = lerp(steerAngle, targetSteer, 1 - Math.pow(0.001, dt));

  if (Math.abs(speed) > 0.15) {
    heading += steerAngle * TURN_RATE * turnStrength * reverseFactor * dt * (speed >= 0 ? 1 : 1);
  }

  // Movimiento
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const nextX = car.position.x + forwardX * speed * dt;
  const nextZ = car.position.z + forwardZ * speed * dt;

  const resolved = resolveCollisions(nextX, nextZ);
  if (resolved.hit) {
    // Si chocamos, perdemos bastante velocidad (sensación de golpe)
    speed *= 0.35;
    if (Math.abs(speed) < 0.6) speed = 0;
  }
  car.position.x = resolved.x;
  car.position.z = resolved.z;
  car.rotation.y = heading;

  // Ruedas (visual): giran y las delanteras giran al virar
  const wheelSpin = (speed * dt) / 0.34;
  for (const w of wheels) {
    // girar la malla de la rueda (primer hijo es el neumático/aro girado en grupo; giramos en X local)
    w.rotation.x += wheelSpin;
  }
  wheelFL.rotation.y = steerAngle;
  wheelFR.rotation.y = steerAngle;

  // Cámara tercera persona suave
  const distance = 10.5;
  const height = 5.2;
  camDesired.set(
    car.position.x - forwardX * distance,
    car.position.y + height,
    car.position.z - forwardZ * distance
  );

  // Seguimiento suave (más lento = más suave)
  const camFollow = 1 - Math.pow(0.004, dt);
  const lookFollow = 1 - Math.pow(0.0015, dt);
  camCurrentPos.lerp(camDesired, camFollow);

  camTargetPos.set(
    car.position.x + forwardX * 2.5,
    car.position.y + 1.0,
    car.position.z + forwardZ * 2.5
  );
  camCurrentLook.lerp(camTargetPos, lookFollow);

  camera.position.copy(camCurrentPos);
  camera.lookAt(camCurrentLook);

  // Luz sigue al coche para que las sombras se vean bien cerca
  sun.target.position.copy(car.position);
  sun.position.set(car.position.x + 25, 40, car.position.z + 15);

  // HUD
  const kmh = Math.round(Math.abs(speed) * 3.6);
  speedElSafe.textContent = String(kmh);
}

function onResize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener("resize", onResize);
window.addEventListener("orientationchange", () => {
  // En móvil el tamaño cambia un poco después del giro
  setTimeout(onResize, 80);
  setTimeout(onResize, 250);
});

function animate(): void {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05); // limitar saltos grandes
  update(dt);
  renderer.render(scene, camera);
}

// Mensaje útil en consola
console.log("Huesca City - Fase 3 (escenario de pruebas). Controles: WASD/flechas, joystick táctil, R reiniciar.");

animate();


