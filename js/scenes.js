
/* =========================================
   SCHOOL ENVIRONMENT
   Three.js Scenes
========================================= */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const Scenes = {
  stage: null,
  renderer: null,
  scene: null,
  camera: null,
  earth: null,
  animationId: null,
  resizeHandler: null,

  init(stage) {
    this.stage = stage;

    document.addEventListener("slideChanged", (event) => {
      this.handleSlideChange(event.detail);
    });

    this.handleSlideChange({
      number: 1,
      slide: null
    });

    console.info("🌍 Three.js scenes initialized.");
  },

  createEarthScene(container) {
    this.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      38,
      width / height,
      0.1,
      100
    );

    this.camera.position.z = 5;

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 2)
    );

    this.renderer.setSize(width, height);

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(this.renderer.domElement);

    // Earth geometry
    const geometry = new THREE.SphereGeometry(1.65, 96, 96);

    const material = new THREE.MeshStandardMaterial({
      color: 0x168b63,
      roughness: 0.82,
      metalness: 0.02
    });

    this.earth = new THREE.Mesh(geometry, material);

    this.scene.add(this.earth);

    // Earth lighting
    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      1.5
    );

    this.scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(
      0xffffff,
      3
    );

    mainLight.position.set(4, 3, 5);

    this.scene.add(mainLight);

    const greenLight = new THREE.PointLight(
      0x19c878,
      18,
      12
    );

    greenLight.position.set(-3, 1, -2);

    this.scene.add(greenLight);

    // Soft atmospheric glow
    const glowGeometry = new THREE.SphereGeometry(
      1.72,
      64,
      64
    );

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x19c878,
      transparent: true,
      opacity: 0.09,
      side: THREE.BackSide
    });

    const glow = new THREE.Mesh(
      glowGeometry,
      glowMaterial
    );

    this.scene.add(glow);

    this.resizeHandler = () => {
      if (!this.renderer || !this.camera) return;

      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;

      if (!newWidth || !newHeight) return;

      this.camera.aspect = newWidth / newHeight;
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", this.resizeHandler);

    this.animate();
  },

  animate() {
    if (!this.renderer) return;

    this.animationId = requestAnimationFrame(
      () => this.animate()
    );

    if (this.earth) {
      this.earth.rotation.y += 0.0018;
    }

    this.renderer.render(this.scene, this.camera);
  },

  handleSlideChange({ number }) {
    if (number !== 1) {
      this.dispose();
      return;
    }

    const container = this.stage.querySelector(
      "[data-scene='cover-earth']"
    );

    if (container) {
      this.createEarthScene(container);
    }
  },

  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (this.resizeHandler) {
      window.removeEventListener(
        "resize",
        this.resizeHandler
      );

      this.resizeHandler = null;
    }

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement.remove();
      this.renderer = null;
    }

    if (this.scene) {
      this.scene.traverse((object) => {
        if (object.geometry) {
          object.geometry.dispose();
        }

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach((material) => material.dispose());
        }
      });

      this.scene = null;
    }

    this.camera = null;
    this.earth = null;
  }
};

export function initScenes(stage) {
  Scenes.init(stage);
}

export { Scenes };
