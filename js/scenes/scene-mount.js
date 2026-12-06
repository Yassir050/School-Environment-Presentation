// js/scenes/scene-mount.js
// Mounts at most one Three.js scene: the one on the current slide. Three.js is loaded on demand from
// vendor/three. The 2D image stays visible unless a scene renders. Any WebGL failure is caught here,
// the scene is torn down, and further attempts stop for the rest of the session.
import { SCENE_BUILDERS } from './scenes.js';

const THREE_MODULE = new URL('../../vendor/three/three.module.js', import.meta.url).href;
const MAX_PIXEL_RATIO = 1.5;

function detectWebGL(doc) {
  try {
    const probe = doc.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    for (const item of materials) {
      if (!item) continue;
      for (const value of Object.values(item)) {
        if (value && value.isTexture) value.dispose();
      }
      item.dispose();
    }
  });
}

export function createSceneController({
  doc = document,
  win = window,
  loadThree = () => import(THREE_MODULE),
  hasWebGL = null,
} = {}) {
  const reducedMotion = () => Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const webgl = hasWebGL ?? (() => detectWebGL(doc));
  let webglBroken = false;
  let threePromise = null;
  const mounted = new Set();

  function three() {
    if (!threePromise) threePromise = loadThree();
    return threePromise;
  }

  function teardown(entry) {
    entry.stopped = true;
    if (entry.frame) win.cancelAnimationFrame(entry.frame);
    entry.observers.forEach((observer) => observer.disconnect());
    doc.removeEventListener('visibilitychange', entry.onVisibility);
    if (entry.built) disposeObject(entry.built.scene);
    if (entry.renderer) {
      entry.renderer.dispose();
      entry.renderer.forceContextLoss?.();
    }
    entry.canvas?.remove();
    entry.host.classList.remove('is-3d');
    entry.host.dataset.sceneState = 'fallback';
    mounted.delete(entry);
  }

  async function mount(host) {
    const name = host.dataset.scene;
    if (!SCENE_BUILDERS[name]) return;
    host.dataset.sceneState = 'fallback';
    if (webglBroken || !webgl()) return;

    const entry = { host, stopped: false, frame: 0, observers: [], onVisibility: null, built: null, renderer: null, canvas: null };
    mounted.add(entry);

    try {
      const THREE = await three();
      if (entry.stopped) return;

      const canvas = doc.createElement('canvas');
      canvas.className = 'scene-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      host.append(canvas);
      entry.canvas = canvas;

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      entry.renderer = renderer;
      renderer.setPixelRatio(Math.min(win.devicePixelRatio || 1, MAX_PIXEL_RATIO));

      const size = () => {
        const { width, height } = host.getBoundingClientRect();
        return { width: Math.max(1, width), height: Math.max(1, height) };
      };
      const first = size();
      entry.built = SCENE_BUILDERS[name](THREE, { aspect: first.width / first.height });
      renderer.setSize(first.width, first.height, false);

      const resize = () => {
        const next = size();
        renderer.setSize(next.width, next.height, false);
        entry.built.camera.aspect = next.width / next.height;
        entry.built.camera.updateProjectionMatrix();
      };
      if (win.ResizeObserver) {
        const observer = new win.ResizeObserver(resize);
        observer.observe(host);
        entry.observers.push(observer);
      }

      let inView = true;
      if (win.IntersectionObserver) {
        const observer = new win.IntersectionObserver((entries) => {
          inView = entries.some((item) => item.isIntersecting);
          schedule();
        });
        observer.observe(host);
        entry.observers.push(observer);
      }

      entry.onVisibility = () => schedule();
      doc.addEventListener('visibilitychange', entry.onVisibility);

      const still = reducedMotion();
      const started = win.performance?.now() ?? 0;

      const draw = () => {
        entry.built.update(still ? 0 : ((win.performance?.now() ?? 0) - started) / 1000);
        renderer.render(entry.built.scene, entry.built.camera);
      };

      function schedule() {
        if (entry.stopped) return;
        const running = !doc.hidden && inView && !still;
        if (running && !entry.frame) {
          const loop = () => {
            entry.frame = 0;
            if (entry.stopped) return;
            draw();
            if (!doc.hidden && inView) entry.frame = win.requestAnimationFrame(loop);
          };
          entry.frame = win.requestAnimationFrame(loop);
        } else if (!running && entry.frame) {
          win.cancelAnimationFrame(entry.frame);
          entry.frame = 0;
        }
      }

      draw();
      host.classList.add('is-3d');
      host.dataset.sceneState = 'live';
      schedule();
    } catch (error) {
      webglBroken = true;
      console.warn('[school-environment] 3D scene unavailable, showing the 2D image.', error?.message ?? error);
      teardown(entry);
    }
  }

  function unmountAll() {
    for (const entry of [...mounted]) teardown(entry);
  }

  function sync(container) {
    unmountAll();
    for (const host of container.querySelectorAll('[data-scene]')) {
      mount(host);
    }
  }

  return Object.freeze({ sync, unmountAll, get mountedCount() { return mounted.size; } });
}
