import * as THREE from 'three';
import type { Work } from '../data/catalog';

interface WorldOptions {
  host: HTMLElement;
  base: string;
  imageRoot: string;
  featured: Work[];
}

export function mountHeroWorld({ host, base, imageRoot, featured }: WorldOptions) {
  const canvas = host.querySelector<HTMLCanvasElement>('[data-scene-canvas]') as HTMLCanvasElement | null;
  const fallback = host.querySelector<HTMLElement>('[data-scene-fallback]') as HTMLElement | null;
  if (!canvas || !fallback) throw new Error('The 3D scene canvas or fallback is missing.');
  const sceneCanvas = canvas as HTMLCanvasElement;
  const fallbackContent = fallback as HTMLElement;
  if (!('WebGLRenderingContext' in window)) throw new Error('WebGL is unavailable.');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = window.matchMedia('(max-width: 560px)').matches;
  const hardware = navigator as Navigator & { deviceMemory?: number };
  const capable = (navigator.hardwareConcurrency || 4) >= 8 && (hardware.deviceMemory || 4) >= 8;
  const renderer = new THREE.WebGLRenderer({
    canvas: sceneCanvas,
    alpha: true,
    antialias: !narrow && capable,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, capable && !narrow ? 1.5 : 1.15));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x071033, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);
  camera.position.set(0, 0, narrow ? 9.2 : 8.8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x9ebcff, 1.8));
  const keyLight = new THREE.PointLight(0x5e9bff, 26, 18, 2);
  keyLight.position.set(-3.6, 3.3, 4.4);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x105efe, 20, 16, 2);
  fillLight.position.set(3.4, -1.6, 2.3);
  scene.add(fillLight);

  const world = new THREE.Group();
  scene.add(world);
  const deepMaterial = new THREE.MeshStandardMaterial({ color: 0x0a1747, metalness: 0.55, roughness: 0.33 });
  const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x183779, metalness: 0.68, roughness: 0.26, emissive: 0x07164a, emissiveIntensity: 0.45 });

  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(7.4, 5.1, 0.18), deepMaterial);
  backdrop.position.z = -1.05;
  world.add(backdrop);

  const stage = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.35, 0.2, 72), edgeMaterial);
  stage.rotation.x = Math.PI / 2;
  stage.position.set(0, -2.05, -0.25);
  world.add(stage);
  const stageTop = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: 0x5e9bff, transparent: true, opacity: 0.62 }));
  stageTop.rotation.x = Math.PI / 2;
  stageTop.position.set(0, -1.93, -0.15);
  world.add(stageTop);

  const markFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 3.1, 0.24), edgeMaterial);
  markFrame.position.set(0, 0.15, 0.12);
  world.add(markFrame);
  const markInner = new THREE.Mesh(new THREE.BoxGeometry(2.94, 2.94, 0.08), deepMaterial);
  markInner.position.set(0, 0.15, 0.28);
  world.add(markInner);

  let logoLoaded = false;
  const logoTexture = new THREE.TextureLoader().load(
    `${base}brand/logo-mark.webp`,
    () => { logoLoaded = true; draw(); },
    undefined,
    () => revealFallback(),
  );
  logoTexture.colorSpace = THREE.SRGBColorSpace;
  logoTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  const logoMaterial = new THREE.MeshBasicMaterial({ map: logoTexture, transparent: true, alphaTest: 0.012, depthWrite: false, toneMapped: false });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(2.78, 2.78), logoMaterial);
  logo.position.set(0, 0.15, 0.34);
  world.add(logo);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: 0x5e9bff, transparent: true, opacity: 0.55 }));
  halo.position.set(0, 0.15, -0.45);
  halo.rotation.set(1.19, 0.08, 0.08);
  world.add(halo);

  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x193b82, metalness: 0.56, roughness: 0.28 });
  const imageMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const textureLoader = new THREE.TextureLoader();
  const artworkMeshes: THREE.Mesh[] = [];

  featured.slice(0, 2).forEach((work, index) => {
    const image = work.imgs[0];
    const ratio = image.fw / image.fh;
    const width = narrow ? 1.22 : 1.4;
    const height = width / Math.max(0.68, Math.min(1.55, ratio));
    const x = index === 0 ? -2.12 : 2.12;
    const y = index === 0 ? 0.23 : -0.2;
    const card = new THREE.Mesh(new THREE.BoxGeometry(width + 0.13, height + 0.13, 0.12), frameMaterial);
    card.position.set(x, y, 0.46);
    card.rotation.y = index === 0 ? 0.25 : -0.25;
    card.rotation.z = index === 0 ? -0.04 : 0.04;
    world.add(card);

    const texture = textureLoader.load(`${imageRoot}${image.stem}.webp`, () => draw(), undefined, () => revealFallback());
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const material = imageMaterial.clone();
    material.map = texture;
    const artwork = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    artwork.position.set(x, y, 0.54);
    artwork.rotation.copy(card.rotation);
    world.add(artwork);
    artworkMeshes.push(artwork);
  });

  const sideBarMaterial = new THREE.MeshStandardMaterial({ color: 0x0c4de0, metalness: 0.38, roughness: 0.32, emissive: 0x0c4de0, emissiveIntensity: 0.24 });
  for (const [x, height] of [[-3.24, 1.15], [-2.92, 0.58], [2.92, 0.58], [3.24, 1.15]]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, 0.04), sideBarMaterial);
    bar.position.set(x, -0.65, 0.22);
    world.add(bar);
  }

  let visible = true;
  let disposed = false;
  let frameRequested = false;
  let pointerX = 0;
  let pointerY = 0;
  const canMove = !reducedMotion;

  function draw() {
    if (disposed || !visible || document.visibilityState === 'hidden') return;
    if (canMove) {
      world.rotation.y += (pointerX * 0.055 - world.rotation.y) * 0.11;
      world.rotation.x += (-pointerY * 0.032 - world.rotation.x) * 0.11;
    }
    renderer.render(scene, camera);
    if (logoLoaded && !sceneCanvas.classList.contains('is-ready')) {
      sceneCanvas.classList.add('is-ready');
      fallbackContent.hidden = true;
    }
    frameRequested = false;
  }

  function requestDraw() {
    if (frameRequested || disposed) return;
    frameRequested = true;
    requestAnimationFrame(draw);
  }

  function revealFallback() {
    sceneCanvas.classList.remove('is-ready');
    fallbackContent.hidden = false;
  }

  function resize() {
    const rect = host.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    camera.aspect = rect.width / rect.height;
    camera.position.z = rect.width < 560 ? 9.2 : 8.8;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(rect.width), Math.round(rect.height), false);
    requestDraw();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) requestDraw();
  });
  visibilityObserver.observe(host);

  function pointerMove(event: PointerEvent) {
    if (!canMove) return;
    const rect = host.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    requestDraw();
  }
  function pointerLeave() {
    pointerX = 0;
    pointerY = 0;
    requestDraw();
  }
  function visibilityChange() { if (document.visibilityState === 'visible') requestDraw(); }
  function contextLost(event: Event) {
    event.preventDefault();
    revealFallback();
  }
  function contextRestored() { requestDraw(); }
  function dispose() {
    if (disposed) return;
    disposed = true;
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    host.removeEventListener('pointermove', pointerMove);
    host.removeEventListener('pointerleave', pointerLeave);
    document.removeEventListener('visibilitychange', visibilityChange);
    sceneCanvas.removeEventListener('webglcontextlost', contextLost);
    sceneCanvas.removeEventListener('webglcontextrestored', contextRestored);
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if ('map' in material && material.map) material.map.dispose();
          material.dispose();
        });
      }
    });
    renderer.dispose();
  }

  host.addEventListener('pointermove', pointerMove, { passive: true });
  host.addEventListener('pointerleave', pointerLeave, { passive: true });
  document.addEventListener('visibilitychange', visibilityChange);
  sceneCanvas.addEventListener('webglcontextlost', contextLost);
  sceneCanvas.addEventListener('webglcontextrestored', contextRestored);
  window.addEventListener('pagehide', dispose, { once: true });
  resize();
  draw();
}
