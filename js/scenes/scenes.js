// js/scenes/scenes.js
// Three.js scene builders for the cover and slides 3, 6 and 12. Each builder receives the Three.js namespace
// (loaded on demand from vendor/three) and returns { scene, camera, update(time) }.
// Geometry and materials are simple primitives; their disposal is handled by scene-mount.js.

const PALETTE = Object.freeze({
  nature: 0x2e7a4e,
  forest: 0x12301f,
  mist: 0xe9f2e7,
  ice: 0xd7edf5,
  stone: 0x5e6f64,
  ember: 0x9a5f24,
  night: 0x0b2016,
  bark: 0x6b4a2b,
  grass: 0xbfe7c9,
  water: 0x9fd3e6,
  smoke: 0x9aa59e,
});

function baseScene(THREE, aspect, { fov = 40, position, target }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 100);
  camera.position.set(...position);
  camera.lookAt(...target);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8d8c2, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  return { scene, camera };
}

function material(THREE, color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...extra });
}

function mesh(THREE, geometry, color, position = [0, 0, 0], extra = {}) {
  const object = new THREE.Mesh(geometry, material(THREE, color, extra));
  object.position.set(...position);
  return object;
}

function disc(THREE, radius, color, position = [0, 0, 0]) {
  const object = mesh(THREE, new THREE.CircleGeometry(radius, 48), color, position);
  object.rotation.x = -Math.PI / 2;
  return object;
}

function tree(THREE, x, z, scale, leaf = PALETTE.nature) {
  const group = new THREE.Group();
  const trunk = mesh(THREE, new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 1.2 * scale, 10), PALETTE.bark, [0, 0.6 * scale, 0]);
  const crown = mesh(THREE, new THREE.SphereGeometry(0.7 * scale, 20, 14), leaf, [0, 1.6 * scale, 0]);
  group.add(trunk, crown);
  group.position.set(x, 0, z);
  return group;
}

function deadTree(THREE, x, z, scale) {
  const group = new THREE.Group();
  const trunk = mesh(THREE, new THREE.CylinderGeometry(0.08 * scale, 0.14 * scale, 1.9 * scale, 8), PALETTE.stone, [0, 0.95 * scale, 0]);
  const branch = mesh(THREE, new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 0.8 * scale, 6), PALETTE.stone, [0.25 * scale, 1.7 * scale, 0]);
  branch.rotation.z = -0.8;
  group.add(trunk, branch);
  group.position.set(x, 0, z);
  return group;
}


// Cover globe: a locally generated Earth texture keeps the 3D scene self-contained.
// It is an illustrative procedural map, not a scientific satellite texture.
function createEarthTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  const ocean = ctx.createLinearGradient(0, 0, 0, canvas.height);
  ocean.addColorStop(0, '#0c6680');
  ocean.addColorStop(0.48, '#07506f');
  ocean.addColorStop(1, '#062c4c');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle ocean depth lines.
  for (let y = 30; y < canvas.height; y += 44) {
    ctx.strokeStyle = `rgba(130, 220, 230, ${0.025 + (y % 3) * 0.008})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(380, y - 18, 940, y + 20, canvas.width, y - 8);
    ctx.stroke();
  }

  const land = ctx.createLinearGradient(0, 100, 0, 700);
  land.addColorStop(0, '#a6c77a');
  land.addColorStop(0.45, '#4f9b62');
  land.addColorStop(1, '#276b4b');
  ctx.fillStyle = land;
  const continents = [
    [[120,170],[180,115],[260,95],[330,130],[365,185],[335,235],[300,250],[280,320],[235,365],[205,325],[180,265],[135,245]],
    [[330,385],[385,420],[420,495],[400,585],[360,655],[325,590],[300,510]],
    [[650,150],[720,105],[810,120],[860,165],[930,155],[995,205],[965,260],[900,275],[860,330],[800,300],[755,260],[700,245],[660,205]],
    [[790,315],[855,325],[900,390],[880,485],[830,590],[785,540],[755,445],[760,370]],
    [[1030,165],[1120,120],[1230,135],[1320,185],[1380,245],[1350,300],[1275,320],[1220,285],[1155,300],[1100,260],[1045,235]],
    [[1260,480],[1320,455],[1380,490],[1360,550],[1300,570]],
    [[565,95],[600,80],[625,110],[605,135]],
  ];
  for (const points of continents) {
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  }

  // Light atmospheric cloud streaks.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 30; i += 1) {
    const x = (i * 173) % canvas.width;
    const y = 80 + ((i * 97) % 600);
    ctx.strokeStyle = `rgba(245, 252, 255, ${0.08 + (i % 4) * 0.025})`;
    ctx.lineWidth = 5 + (i % 5) * 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 28 + (i % 7) * 8, 7 + (i % 3) * 3, -0.2, 0, Math.PI * 1.35);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeLeaf(THREE, color, position, rotation, scale) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.38, 0.48, 0, 1.05);
  shape.quadraticCurveTo(-0.38, 0.48, 0, 0);
  const leaf = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }),
  );
  leaf.position.set(...position);
  leaf.rotation.set(...rotation);
  leaf.scale.setScalar(scale);
  return leaf;
}

export function buildCoverEarthScene(THREE, { aspect }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, aspect, 0.1, 100);
  camera.position.set(0, 0, 6.2);
  scene.add(new THREE.AmbientLight(0xb8e7d0, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0x19c878, 2.8, 12);
  rim.position.set(2.8, -1.5, 2.5);
  scene.add(rim);

  const globeGroup = new THREE.Group();
  const radius = 1.48;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 72, 56),
    new THREE.MeshPhongMaterial({ map: createEarthTexture(THREE), shininess: 18, specular: new THREE.Color(0x315e70) }),
  );
  earth.rotation.y = -0.72;
  globeGroup.add(earth);

  const cloudMaterial = new THREE.MeshBasicMaterial({ color: 0xe8f7f4, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
  const cloudShell = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.012, 48, 36), cloudMaterial);
  globeGroup.add(cloudShell);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.075, 48, 36),
    new THREE.MeshBasicMaterial({ color: 0x19c878, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  globeGroup.add(atmosphere);

  const leaves = [
    makeLeaf(THREE, 0x4ca66a, [-1.75, 0.9, 0.1], [0.2, 0.1, -0.8], 0.46),
    makeLeaf(THREE, 0x8bc98c, [1.62, 0.8, -0.15], [-0.1, 0.2, 0.95], 0.34),
    makeLeaf(THREE, 0x2f8755, [-1.68, -0.92, 0.2], [0.2, -0.2, 0.9], 0.38),
    makeLeaf(THREE, 0xa7d8b5, [1.65, -0.82, -0.1], [0.1, 0.2, -0.9], 0.3),
  ];
  leaves.forEach((leaf) => globeGroup.add(leaf));
  globeGroup.rotation.z = -0.08;
  scene.add(globeGroup);

  return {
    scene,
    camera,
    update(time) {
      globeGroup.rotation.y = -0.72 + time * 0.055;
      globeGroup.position.y = Math.sin(time * 0.55) * 0.045;
      cloudShell.rotation.y = time * 0.012;
    },
  };
}

export function buildEnvironmentScene(THREE, { aspect }) {
  const { scene, camera } = baseScene(THREE, aspect, { fov: 40, position: [0, 2.4, 9], target: [0, 1.1, 0] });
  scene.add(disc(THREE, 12, PALETTE.grass));
  scene.add(disc(THREE, 1.1, PALETTE.water, [1.6, 0.01, 1.2]));
  scene.add(tree(THREE, -2.8, -0.5, 1.2), tree(THREE, 2.9, -0.8, 1.0), tree(THREE, -1.2, -2.2, 0.8), tree(THREE, 1.5, -2.6, 1.1));

  const sky = mesh(THREE, new THREE.SphereGeometry(0.4, 16, 12), PALETTE.ice, [3.8, 4.6, -3]);
  scene.add(sky);

  let tick = 0;
  return {
    scene,
    camera,
    update(time) {
      tick = time;
      camera.position.x = Math.sin(tick * 0.05) * 0.6;
      camera.lookAt(0, 1.1, 0);
    },
  };
}

export function buildComparisonScene(THREE, { aspect }) {
  const { scene, camera } = baseScene(THREE, aspect, { fov: 42, position: [0, 2.6, 10.5], target: [0, 1.0, 0] });

  // Clean side (left).
  const clean = new THREE.Group();
  clean.position.x = -3;
  clean.add(disc(THREE, 2.4, PALETTE.grass));
  clean.add(disc(THREE, 0.9, PALETTE.water, [0.8, 0.01, 0.6]));
  clean.add(tree(THREE, -1.1, -0.6, 1.0), tree(THREE, 0.9, -1.1, 0.9));
  clean.add(mesh(THREE, new THREE.BoxGeometry(0.4, 0.7, 0.4), PALETTE.nature, [-0.2, 0.35, 1.0]));
  clean.add(mesh(THREE, new THREE.BoxGeometry(0.4, 0.7, 0.4), PALETTE.stone, [0.3, 0.35, 1.0]));
  scene.add(clean);

  // Polluted side (right).
  const polluted = new THREE.Group();
  polluted.position.x = 3;
  polluted.add(disc(THREE, 2.4, PALETTE.bark));
  polluted.add(disc(THREE, 0.8, PALETTE.forest, [0.7, 0.01, 0.5]));
  polluted.add(deadTree(THREE, -1.1, -0.6, 1.0), deadTree(THREE, 0.9, -1.1, 0.9));
  polluted.add(mesh(THREE, new THREE.BoxGeometry(1.1, 1.6, 0.9), PALETTE.stone, [-0.2, 0.8, -1.7]));
  polluted.add(mesh(THREE, new THREE.CylinderGeometry(0.12, 0.14, 1.4, 10), PALETTE.stone, [0.7, 1.4, -1.8]));
  const smoke = [];
  for (let i = 0; i < 4; i += 1) {
    const puff = mesh(THREE, new THREE.SphereGeometry(0.28 + i * 0.05, 14, 10), PALETTE.smoke, [0.7 + i * 0.12, 2.3 + i * 0.35, -1.8], { transparent: true, opacity: 0.55 });
    smoke.push(puff);
    polluted.add(puff);
  }
  polluted.add(mesh(THREE, new THREE.BoxGeometry(0.35, 0.2, 0.35), PALETTE.ember, [-0.6, 0.1, 1.1]));
  polluted.add(mesh(THREE, new THREE.BoxGeometry(0.3, 0.3, 0.3), PALETTE.ember, [0.4, 0.15, 1.3]));
  scene.add(polluted);

  return {
    scene,
    camera,
    update(time) {
      smoke.forEach((puff, i) => {
        puff.position.y = 2.3 + i * 0.35 + ((time * 0.12 + i * 0.4) % 1) * 0.6;
      });
    },
  };
}

export function buildRecyclingScene(THREE, { aspect }) {
  const { scene, camera } = baseScene(THREE, aspect, { fov: 40, position: [0, 2.2, 8.5], target: [0, 1.0, 0] });
  scene.add(disc(THREE, 7, PALETTE.mist));

  const binColors = [PALETTE.nature, PALETTE.ice, PALETTE.ember];
  binColors.forEach((color, i) => {
    scene.add(mesh(THREE, new THREE.BoxGeometry(1.2, 1.6, 1.0), color, [(i - 1) * 2.1, 0.8, -0.5]));
    scene.add(mesh(THREE, new THREE.BoxGeometry(1.4, 0.16, 1.2), PALETTE.night, [(i - 1) * 2.1, 1.68, -0.5]));
  });

  const loop = mesh(THREE, new THREE.TorusGeometry(0.9, 0.11, 12, 48), PALETTE.nature, [0, 3.0, -0.5]);
  scene.add(loop);

  const bottle = mesh(THREE, new THREE.CylinderGeometry(0.22, 0.22, 0.9, 16), PALETTE.ice, [-4, 0.45, 2.2]);
  scene.add(bottle);

  return {
    scene,
    camera,
    update(time) {
      loop.rotation.y = time * 0.25;
      const phase = (time * 0.18) % 1;
      bottle.position.x = -4 + phase * 6;
      bottle.rotation.z = phase * Math.PI * 2;
    },
  };
}

export const SCENE_BUILDERS = Object.freeze({
  coverEarth: buildCoverEarthScene,
  environment: buildEnvironmentScene,
  comparison: buildComparisonScene,
  recycling: buildRecyclingScene,
});
