(async () => {
  const libsLoaded = await (window.loadBirthdayLibs ? window.loadBirthdayLibs() : Promise.resolve(false));
  if (!libsLoaded || !window.THREE || !window.gsap) {
    const subtitle = document.getElementById("subtitle");
    const message = document.getElementById("message");
    if (subtitle) subtitle.textContent = "Perlu koneksi internet untuk memuat efek 3D.";
    if (message) {
      message.textContent =
        "Sambungkan internet lalu refresh, atau simpan three.min.js, gsap.min.js, dan file postprocessing di folder libs/.";
    }
    return;
  }

  const canvas = document.getElementById("canvas");
  const subtitleEl = document.getElementById("subtitle");
  const messageEl = document.getElementById("message");
  const startBtn = document.getElementById("start-btn");
  const sparkBtn = document.getElementById("spark-btn");
  const bgm = document.getElementById("bgm");
  const emojiLayer = document.getElementById("emoji-layer");
  const ui = document.getElementById("ui");

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffd9f2, 8, 38);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 120);
camera.position.set(-3, 3.2, 12);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;

  let composer = null;
  if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 1.2, 0.5, 0.85);
    composer.addPass(bloom);
  }

const palette = [0xff9bd6, 0xffc7f5, 0xf9d6ff, 0xffd6a5, 0xbec5ff];

const ambient = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambient);

const pinkLight = new THREE.PointLight(0xffa7f2, 6, 40);
pinkLight.position.set(4, 6, 6);
scene.add(pinkLight);

const blueLight = new THREE.PointLight(0xaad4ff, 4, 30);
blueLight.position.set(-6, 4, -4);
scene.add(blueLight);

const stageGroup = new THREE.Group();
scene.add(stageGroup);

// Base stage
const stageGeo = new THREE.CircleGeometry(8, 64);
const stageMat = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.8,
  metalness: 0.08,
  emissive: 0xffefff,
  emissiveIntensity: 0.1,
});
const stage = new THREE.Mesh(stageGeo, stageMat);
stage.receiveShadow = true;
stage.rotation.x = -Math.PI / 2;
stage.position.y = -1.4;
stageGroup.add(stage);

// Floating sparkly background
function createFloaties() {
  const count = 240;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = THREE.MathUtils.randFloatSpread(30);
    positions[i + 1] = Math.random() * 12 + 1;
    positions[i + 2] = THREE.MathUtils.randFloatSpread(24);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.08,
    color: 0xffffff,
    opacity: 0.7,
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  stageGroup.add(points);
}
createFloaties();

// Cute cake asset built from primitives
function createCake() {
  const cake = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xfff6fd,
    roughness: 0.55,
    metalness: 0.05,
  });
  const icingMat = new THREE.MeshStandardMaterial({
    color: 0xffb7e4,
    emissive: 0xff8ed4,
    emissiveIntensity: 0.18,
    roughness: 0.35,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 1.6, 48), baseMat);
  base.castShadow = true;
  base.receiveShadow = true;
  base.position.y = -0.3;
  cake.add(base);

  const icing = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.9, 0.35, 48), icingMat);
  icing.castShadow = true;
  icing.position.y = 0.8;
  cake.add(icing);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.7, 0.45, 48), new THREE.MeshStandardMaterial({
    color: 0xfff3fb,
    roughness: 0.3,
    metalness: 0.08,
    emissive: 0xffefff,
    emissiveIntensity: 0.06,
  }));
  top.position.y = 1.15;
  top.castShadow = true;
  cake.add(top);

  // Icing drips
  for (let i = 0; i < 16; i++) {
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), icingMat);
    const angle = (i / 16) * Math.PI * 2;
    const radius = 2.4 + Math.random() * 0.1;
    drip.position.set(Math.cos(angle) * radius, 0.55 - Math.random() * 0.5, Math.sin(angle) * radius);
    cake.add(drip);
  }

  // Sprinkles
  const sprinkleGeo = new THREE.BoxGeometry(0.08, 0.28, 0.08);
  for (let i = 0; i < 40; i++) {
    const sprinkle = new THREE.Mesh(
      sprinkleGeo,
      new THREE.MeshStandardMaterial({ color: palette[Math.floor(Math.random() * palette.length)] })
    );
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.5 + Math.random() * 0.2;
    sprinkle.position.set(Math.cos(angle) * radius, 1.25, Math.sin(angle) * radius);
    sprinkle.rotation.y = Math.random() * Math.PI;
    cake.add(sprinkle);
  }

  // Candles with glow
  const candleGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 12);
  const flameGeo = new THREE.SphereGeometry(0.12, 12, 12);
  const candlePositions = [
    [0, 1.4, 0],
    [0.7, 1.4, 0.5],
    [-0.7, 1.4, -0.4],
    [0.5, 1.4, -0.7],
    [-0.4, 1.4, 0.8],
  ];
  candlePositions.forEach(([x, y, z], idx) => {
    const candle = new THREE.Mesh(
      candleGeo,
      new THREE.MeshStandardMaterial({ color: palette[(idx + 1) % palette.length], roughness: 0.35 })
    );
    candle.position.set(x, y, z);
    candle.castShadow = true;
    cake.add(candle);

    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xfff1a8,
      emissive: 0xffa53d,
      emissiveIntensity: 1.5,
      transparent: true,
      opacity: 0.95,
    });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(x, y + 0.55, z);
    cake.add(flame);

    gsap.to(flame.scale, {
      y: 1.3,
      duration: 0.4 + Math.random() * 0.3,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      delay: Math.random(),
    });
  });

  cake.position.y = -0.2;
  return cake;
}

const cake = createCake();
stageGroup.add(cake);

// Heart mesh factory
const heartShape = new THREE.Shape();
heartShape.moveTo(0, 0.35);
heartShape.bezierCurveTo(0, 0.35, -0.35, 0, -0.55, -0.1);
heartShape.bezierCurveTo(-0.95, -0.4, -0.6, -0.95, 0, -0.6);
heartShape.bezierCurveTo(0.6, -0.95, 0.95, -0.4, 0.55, -0.1);
heartShape.bezierCurveTo(0.35, 0, 0, 0.35, 0, 0.35);
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 });

function createHeart(color = 0xff9bd6) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.25,
    metalness: 0.08,
    emissive: color,
    emissiveIntensity: 0.25,
  });
  const mesh = new THREE.Mesh(heartGeo, mat);
  mesh.castShadow = true;
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// Balloons
function createBalloon(color) {
  const group = new THREE.Group();

  const headGeo = new THREE.SphereGeometry(0.75, 32, 32);
  const headMat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.2,
    metalness: 0.08,
    emissive: color,
    emissiveIntensity: 0.15,
  });
  const head = new THREE.Mesh(headGeo, headMat);
  head.scale.set(1, 1.2, 1);

  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 12), new THREE.MeshStandardMaterial({ color }));
  knot.position.y = -0.82;

  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 10), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  string.position.y = -2;

  group.add(head, knot, string);
  return group;
}

function releaseBalloon(origin) {
  const color = palette[Math.floor(Math.random() * palette.length)];
  const balloon = createBalloon(color);
  balloon.position.copy(origin || new THREE.Vector3(THREE.MathUtils.randFloatSpread(6), -2.5, THREE.MathUtils.randFloatSpread(4)));
  stageGroup.add(balloon);

  gsap.to(balloon.position, {
    y: "+=" + (6 + Math.random() * 4),
    duration: 6 + Math.random() * 3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(balloon.rotation, {
    y: "+=1",
    duration: 9 + Math.random() * 2,
    repeat: -1,
    ease: "none",
  });
}

for (let i = 0; i < 10; i++) releaseBalloon();

// Sparkle bursts
function sparkleBurst(position = new THREE.Vector3()) {
  const geometry = new THREE.BufferGeometry();
  const count = 90;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i += 3) {
    pos[i] = THREE.MathUtils.randFloatSpread(2.5);
    pos[i + 1] = THREE.MathUtils.randFloatSpread(2.5);
    pos[i + 2] = THREE.MathUtils.randFloatSpread(2.5);
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.08,
    color: palette[Math.floor(Math.random() * palette.length)],
    transparent: true,
    opacity: 0.95,
  });
  const points = new THREE.Points(geometry, mat);
  points.position.copy(position);
  stageGroup.add(points);

  gsap.to(points.scale, { x: 1.8, y: 1.8, z: 1.8, duration: 1.2, ease: "power2.out" });
  gsap.to(mat, {
    opacity: 0,
    duration: 1.4,
    ease: "sine.out",
    onComplete: () => stageGroup.remove(points),
  });
}

// Confetti rain for buttons
function confettiRain() {
  const count = 70;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = THREE.MathUtils.randFloatSpread(6);
    positions[i * 3 + 1] = Math.random() * 3 + 4;
    positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(4);

    const color = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    colors.set([color.r, color.g, color.b], i * 3);
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, mat);
  stageGroup.add(points);

  gsap.to(points.position, { y: "-=3.5", duration: 1.3, ease: "sine.in" });
  gsap.to(mat, {
    opacity: 0,
    duration: 1.3,
    ease: "sine.out",
    onComplete: () => stageGroup.remove(points),
  });
}

// UI emoji burst fallback so user sees feedback instantly
function emojiBurst(x, y, type = "heart") {
  if (!emojiLayer) return;
  const icons = type === "spark" ? ["✨", "🌟", "💫", "🎆"] : ["💗", "💕", "💖", "💝"];
  for (let i = 0; i < 10; i++) {
    const span = document.createElement("span");
    span.className = "emoji-burst";
    span.textContent = icons[Math.floor(Math.random() * icons.length)];
    const offsetX = (Math.random() - 0.5) * 80;
    const offsetY = (Math.random() - 0.5) * 30;
    span.style.left = `${x + offsetX}px`;
    span.style.top = `${y + offsetY}px`;
    span.style.fontSize = `${18 + Math.random() * 10}px`;
    emojiLayer.appendChild(span);
    setTimeout(() => span.remove(), 1100);
  }
}

// Heart burst on click/tap
function heartBurst(worldPos) {
  const count = 8;
  for (let i = 0; i < count; i++) {
    const heart = createHeart(palette[Math.floor(Math.random() * palette.length)]);
    heart.position.copy(worldPos || new THREE.Vector3());
    heart.scale.setScalar(0.6 + Math.random() * 0.4);
    stageGroup.add(heart);

    const target = heart.position.clone().add(new THREE.Vector3(
      THREE.MathUtils.randFloatSpread(2.2),
      Math.random() * 2 + 0.8,
      THREE.MathUtils.randFloatSpread(2.2)
    ));

    gsap.to(heart.position, { x: target.x, y: target.y, z: target.z, duration: 1.5, ease: "power3.out" });
    gsap.to(heart.rotation, { y: "+=" + (Math.random() * 2), duration: 1.4, ease: "sine.inOut" });
    gsap.to(heart.scale, {
      x: 0.2,
      y: 0.2,
      z: 0.2,
      duration: 1.6,
      ease: "sine.in",
      delay: 0.3,
      onComplete: () => stageGroup.remove(heart),
    });
  }
}

// Floating ribbons around the cake
function addRibbons() {
  for (let i = 0; i < 16; i++) {
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.18 + Math.random() * 0.15, 0.055, 10, 20),
      new THREE.MeshStandardMaterial({ color: palette[i % palette.length], emissive: palette[i % palette.length], emissiveIntensity: 0.1, roughness: 0.45 })
    );
    torus.position.set(THREE.MathUtils.randFloatSpread(6), Math.random() * 3 + 0.5, THREE.MathUtils.randFloatSpread(6));
    torus.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    stageGroup.add(torus);
    gsap.to(torus.rotation, { y: "+=" + Math.PI * 2, duration: 6 + Math.random() * 2, repeat: -1, ease: "none" });
  }
}
addRibbons();

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function pointerToWorld(x, y) {
  pointer.x = (x / innerWidth) * 2 - 1;
  pointer.y = -(y / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  raycaster.ray.intersectPlane(plane, hit);
  return hit;
}

let started = false;
let sparkleTimer;

function typeText(el, text) {
  el.textContent = "";
  let idx = 0;
  const interval = setInterval(() => {
    el.textContent += text[idx];
    idx += 1;
    if (idx >= text.length) clearInterval(interval);
  }, 25);
}

function startParty() {
  if (started) return;
  started = true;

  document.getElementById("ui").classList.add("active");
  typeText(messageEl, "Semoga hari ulang tahunmu penuh tawa, kebahagiaan, dan kejutan manis. Kamu layak mendapatkan semua hal indah di dunia ini. 🎀✨");

  bgm?.play().catch(() => {});

  sparkleTimer = setInterval(() => sparkleBurst(new THREE.Vector3(THREE.MathUtils.randFloatSpread(5), Math.random() * 3 + 1.5, THREE.MathUtils.randFloatSpread(4))), 1500);
  sparkleBurst(new THREE.Vector3(0, 2, 0));
  heartBurst(new THREE.Vector3(0, 1.5, 0));
  confettiRain();
  releaseBalloon(new THREE.Vector3(0, -2.4, 0));
  gsap.fromTo("#title", { scale: 0.9 }, { scale: 1, duration: 0.6, ease: "back.out(2.2)" });
  emojiBurst(innerWidth / 2, innerHeight / 2, "heart");
  setTimeout(() => ui?.classList.add("peeking"), 3200);
}

if (startBtn) startBtn.addEventListener("click", (e) => {
  startParty();
  emojiBurst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, "heart");
});

if (sparkBtn) sparkBtn.addEventListener("click", (e) => {
  sparkleBurst(new THREE.Vector3(THREE.MathUtils.randFloatSpread(3), Math.random() * 2 + 1, THREE.MathUtils.randFloatSpread(3)));
  heartBurst(new THREE.Vector3(0, 1 + Math.random(), 0));
  confettiRain();
  emojiBurst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, "spark");
});

window.addEventListener("click", (e) => {
  if (!started) startParty();
  const hit = pointerToWorld(e.clientX, e.clientY);
  sparkleBurst(hit.clone().add(new THREE.Vector3(0, 0.6, 0)));
  heartBurst(hit.clone().add(new THREE.Vector3(0, 0.4, 0)));
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    releaseBalloon(new THREE.Vector3(THREE.MathUtils.randFloatSpread(4), -2.4, THREE.MathUtils.randFloatSpread(4)));
  }
});

// Parallax
const targetRotation = { x: 0, y: 0 };
window.addEventListener("pointermove", (e) => {
  targetRotation.x = THREE.MathUtils.mapLinear(e.clientY, 0, innerHeight, 0.2, -0.2);
  targetRotation.y = THREE.MathUtils.mapLinear(e.clientX, 0, innerWidth, -0.4, 0.4);
});

// Looping animation
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  stageGroup.rotation.y += (targetRotation.y - stageGroup.rotation.y) * 0.04;
  stageGroup.rotation.x += (targetRotation.x - stageGroup.rotation.x) * 0.04;

  cake.rotation.y = Math.sin(t * 0.3) * 0.15;
  camera.position.x += ((-targetRotation.y * 2.2) - camera.position.x) * 0.02;
  camera.lookAt(0, 0.6, 0);

  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}
animate();

window.addEventListener("resize", () => {
  renderer.setSize(innerWidth, innerHeight);
  if (composer) composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

})();
