import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Song } from '../types';

interface DiscStage3DProps {
  songs: Song[];
  currentTrackIndex: number;
  isPlaying: boolean;
  onSelectTrack: (index: number, autoPlay?: boolean) => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const DISC_RADIUS = 1.52;
const HUB_OUTER_RADIUS = 0.42;
const HOLE_RADIUS = 0.21;
const DISC_THICKNESS = 0.03;

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x2a2a2a);

  const panelGeo = new THREE.PlaneGeometry(10, 10);
  const keyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const softMat = new THREE.MeshBasicMaterial({ color: 0x999999, side: THREE.DoubleSide });

  const topPanel = new THREE.Mesh(panelGeo, keyMat);
  topPanel.position.set(4, 8, 5);
  topPanel.lookAt(0, 0, 0);
  envScene.add(topPanel);

  const sidePanel = new THREE.Mesh(panelGeo, softMat);
  sidePanel.position.set(-7, -3, 4);
  sidePanel.lookAt(0, 0, 0);
  envScene.add(sidePanel);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  panelGeo.dispose();
  keyMat.dispose();
  softMat.dispose();
  return rt.texture;
}

function createBackDataTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const baseGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
  baseGrad.addColorStop(0, '#cfd2d8');
  baseGrad.addColorStop(0.5, '#e5e7ec');
  baseGrad.addColorStop(1, '#c4c7ce');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  const conic = ctx.createConicGradient(0.4, cx, cy);
  conic.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  conic.addColorStop(0.18, 'rgba(170, 215, 255, 0.24)');
  conic.addColorStop(0.36, 'rgba(255, 195, 230, 0.24)');
  conic.addColorStop(0.55, 'rgba(255, 255, 255, 0.28)');
  conic.addColorStop(0.75, 'rgba(190, 245, 215, 0.22)');
  conic.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
  ctx.fillStyle = conic;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
  ctx.lineWidth = 1;
  for (let r = 85; r < size / 2 - 12; r += 6) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function drawCurvedRimText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  startAngle: number
) {
  ctx.save();
  ctx.font = '500 15px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const charSpacing = 0.033;
  let angle = startAngle;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    angle += charSpacing;
  }
  ctx.restore();
}

function createFrontDiscTexture(song: Song, onReady: () => void): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = song.accentColor || '#1e2024';
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const imgAspect = img.width / img.height;
    let drawW = size;
    let drawH = size;
    let offsetX = 0;
    let offsetY = 0;
    if (imgAspect > 1) {
      drawW = size * imgAspect;
      offsetX = -(drawW - size) / 2;
    } else {
      drawH = size / imgAspect;
      offsetY = -(drawH - size) / 2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.495, 0, Math.PI * 2);
    ctx.stroke();

    const rimLabel = `${song.index}  ·  ${song.artist.toUpperCase()}  ·  ${song.title.toUpperCase()}  ·  ${song.formattedDuration}`;
    drawCurvedRimText(ctx, rimLabel, cx, cy, size * 0.47, -Math.PI * 0.72);

    texture.needsUpdate = true;
    onReady();
  };
  img.src = song.artworkSrc;

  return texture;
}

function createOrganicInkLoop(
  baseRadius: number,
  tubeRadius: number,
  seed: number,
  wobbleAmp: number
): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const wobble =
      Math.sin(t * 3 + seed) * wobbleAmp +
      Math.cos(t * 5 - seed * 1.7) * (wobbleAmp * 0.55) +
      Math.sin(t * 7 + seed * 0.5) * (wobbleAmp * 0.3);
    const r = baseRadius + wobble;
    points.push(new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(points, true);
  return new THREE.TubeGeometry(curve, 128, tubeRadius, 6, true);
}

function wrapFloatOffset(diff: number, total: number): number {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

export const DiscStage3D: React.FC<DiscStage3DProps> = ({
  songs,
  currentTrackIndex,
  isPlaying,
  onSelectTrack,
  onTogglePlay,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cursorStyle, setCursorStyle] = useState<'default' | 'grab' | 'grabbing' | 'pointer'>('default');

  const stateRef = useRef({
    currentTrackIndex,
    isPlaying,
    onSelectTrack,
    onTogglePlay,
  });

  useEffect(() => {
    stateRef.current = {
      currentTrackIndex,
      isPlaying,
      onSelectTrack,
      onTogglePlay,
    };
  }, [currentTrackIndex, isPlaying, onSelectTrack, onTogglePlay]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    const updateCameraForViewport = (w: number, h: number) => {
      const aspect = w / h;
      camera.aspect = aspect;
      if (aspect < 0.75) {
        camera.position.set(0, -0.1, 11.8);
      } else if (aspect < 1.15) {
        camera.position.set(0, -0.12, 10.2);
      } else {
        camera.position.set(0, -0.14, 9.3);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraForViewport(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.42);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef2f7, 0.22);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const backTex = createBackDataTexture();

    const frontGeo = new THREE.RingGeometry(HUB_OUTER_RADIUS * 0.98, DISC_RADIUS, 96, 1);
    const backGeo = new THREE.RingGeometry(HUB_OUTER_RADIUS * 0.98, DISC_RADIUS, 96, 1);
    const hubGeo = new THREE.RingGeometry(HOLE_RADIUS, HUB_OUTER_RADIUS, 64, 1);
    const clampGeo = new THREE.RingGeometry(HOLE_RADIUS * 1.12, HOLE_RADIUS * 1.38, 64, 1);
    const outerRimGeo = new THREE.CylinderGeometry(DISC_RADIUS, DISC_RADIUS, DISC_THICKNESS, 96, 1, true);
    const innerRimGeo = new THREE.CylinderGeometry(HOLE_RADIUS, HOLE_RADIUS, DISC_THICKNESS, 48, 1, true);
    const hitGeo = new THREE.CircleGeometry(DISC_RADIUS, 48);

    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      metalness: 0.82,
      roughness: 0.18,
      clearcoat: 0.9,
      envMapIntensity: 0.8,
      iridescence: 1.0,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [180, 540],
      side: THREE.FrontSide,
    });

    const hubMat = new THREE.MeshPhysicalMaterial({
      color: 0xd6d8dc,
      transparent: true,
      opacity: 0.52,
      roughness: 0.28,
      metalness: 0.05,
      envMapIntensity: 0.35,
      side: THREE.DoubleSide,
    });

    const clampMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1f2f4,
      transparent: true,
      opacity: 0.78,
      roughness: 0.22,
      metalness: 0.06,
      envMapIntensity: 0.3,
      side: THREE.DoubleSide,
    });

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xbec1c7,
      metalness: 0.55,
      roughness: 0.26,
      envMapIntensity: 0.5,
      side: THREE.DoubleSide,
    });

    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const inkMat = new THREE.MeshBasicMaterial({ color: 0x141518 });
    const inkLoop1Geo = createOrganicInkLoop(DISC_RADIUS * 1.08, 0.012, 1.2, 0.045);
    const inkLoop2Geo = createOrganicInkLoop(DISC_RADIUS * 1.135, 0.0085, 3.8, 0.055);
    const inkRingGroup = new THREE.Group();
    const inkMesh1 = new THREE.Mesh(inkLoop1Geo, inkMat);
    const inkMesh2 = new THREE.Mesh(inkLoop2Geo, inkMat);
    inkMesh2.rotation.z = 0.22;
    inkRingGroup.add(inkMesh1);
    inkRingGroup.add(inkMesh2);
    scene.add(inkRingGroup);

    interface DiscEntry {
      root: THREE.Group;
      spinner: THREE.Group;
      hitMesh: THREE.Mesh;
      frontMat: THREE.MeshPhysicalMaterial;
      frontTex: THREE.CanvasTexture;
      spinAngle: number;
    }

    const discs: DiscEntry[] = songs.map((song, idx) => {
      const root = new THREE.Group();
      const spinner = new THREE.Group();
      root.add(spinner);

      let frontTex!: THREE.CanvasTexture;
      const frontMat = new THREE.MeshPhysicalMaterial({
        roughness: 0.62,
        metalness: 0.02,
        clearcoat: 0.16,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.16,
        side: THREE.FrontSide,
      });

      frontTex = createFrontDiscTexture(song, () => {
        frontMat.map = frontTex;
        frontMat.needsUpdate = true;
      });
      frontMat.map = frontTex;

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.z = DISC_THICKNESS / 2;
      spinner.add(frontMesh);

      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -DISC_THICKNESS / 2;
      spinner.add(backMesh);

      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.z = 0;
      spinner.add(hubMesh);

      const clampMesh = new THREE.Mesh(clampGeo, clampMat);
      clampMesh.position.z = 0.002;
      spinner.add(clampMesh);

      const outerRimMesh = new THREE.Mesh(outerRimGeo, rimMat);
      outerRimMesh.rotation.x = Math.PI / 2;
      spinner.add(outerRimMesh);

      const innerRimMesh = new THREE.Mesh(innerRimGeo, rimMat);
      innerRimMesh.rotation.x = Math.PI / 2;
      spinner.add(innerRimMesh);

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { index: idx };
      root.add(hitMesh);

      scene.add(root);

      return {
        root,
        spinner,
        hitMesh,
        frontMat,
        frontTex,
        spinAngle: 0,
      };
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hoverTilt = { x: 0, y: 0 };
    const dragOffset = {
      x: 0,
      y: 0,
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      targetIndex: -1,
    };
    let hoveredIndex = -1;

    let carouselPos = stateRef.current.currentTrackIndex;
    let carouselTarget = stateRef.current.currentTrackIndex;
    let lastSyncedIndex = stateRef.current.currentTrackIndex;
    let wheelTimer: number | null = null;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickDisc = (): number => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(discs.map((d) => d.hitMesh));
      if (hits.length > 0) {
        return hits[0].object.userData.index as number;
      }
      return -1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      updatePointer(e);
      const hitIdx = pickDisc();
      dragOffset.active = true;
      dragOffset.moved = false;
      dragOffset.startX = e.clientX;
      dragOffset.startY = e.clientY;
      dragOffset.targetIndex = hitIdx;
      if (hitIdx === stateRef.current.currentTrackIndex) {
        setCursorStyle('grabbing');
      }
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e);

      if (dragOffset.active) {
        const dx = e.clientX - dragOffset.startX;
        const dy = e.clientY - dragOffset.startY;
        if (Math.hypot(dx, dy) > 5) {
          dragOffset.moved = true;
        }
        if (dragOffset.targetIndex === stateRef.current.currentTrackIndex && dragOffset.moved) {
          dragOffset.y = Math.max(-1.45, Math.min(1.45, dx * 0.0085));
          dragOffset.x = Math.max(-0.85, Math.min(0.85, dy * 0.0065));
        }
        return;
      }

      hoverTilt.x = -pointer.y * 0.08;
      hoverTilt.y = pointer.x * 0.12;

      const hitIdx = pickDisc();
      hoveredIndex = hitIdx;
      if (hitIdx === stateRef.current.currentTrackIndex) {
        setCursorStyle('grab');
      } else if (hitIdx !== -1) {
        setCursorStyle('pointer');
      } else {
        setCursorStyle('default');
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!dragOffset.active) return;

      const dx = e.clientX - dragOffset.startX;
      if (!dragOffset.moved && dragOffset.targetIndex !== -1) {
        if (dragOffset.targetIndex === stateRef.current.currentTrackIndex) {
          stateRef.current.onTogglePlay();
        } else {
          stateRef.current.onSelectTrack(dragOffset.targetIndex, true);
        }
      } else if (dragOffset.moved && dragOffset.targetIndex !== stateRef.current.currentTrackIndex) {
        if (dx < -45) {
          const next = (stateRef.current.currentTrackIndex + 1) % songs.length;
          stateRef.current.onSelectTrack(next, true);
        } else if (dx > 45) {
          const prev = (stateRef.current.currentTrackIndex - 1 + songs.length) % songs.length;
          stateRef.current.onSelectTrack(prev, true);
        }
      }

      dragOffset.active = false;
      dragOffset.x = 0;
      dragOffset.y = 0;
      if (hoveredIndex === stateRef.current.currentTrackIndex) {
        setCursorStyle('grab');
      } else if (hoveredIndex !== -1) {
        setCursorStyle('pointer');
      } else {
        setCursorStyle('default');
      }
      if (renderer.domElement.hasPointerCapture(e.pointerId)) {
        renderer.domElement.releasePointerCapture(e.pointerId);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      carouselTarget += rawDelta * 0.0028;

      if (wheelTimer !== null) {
        window.clearTimeout(wheelTimer);
      }
      wheelTimer = window.setTimeout(() => {
        const snapped = Math.round(carouselTarget);
        carouselTarget = snapped;
        const normalizedIdx = ((snapped % songs.length) + songs.length) % songs.length;
        if (normalizedIdx !== stateRef.current.currentTrackIndex) {
          lastSyncedIndex = normalizedIdx;
          stateRef.current.onSelectTrack(normalizedIdx, true);
        }
      }, 110);
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateCameraForViewport(w, h);
      renderer.setSize(w, h);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerUp);
    domEl.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const activeIdx = stateRef.current.currentTrackIndex;
      if (activeIdx !== lastSyncedIndex) {
        const currentMod = ((Math.round(carouselTarget) % songs.length) + songs.length) % songs.length;
        const shortest = wrapFloatOffset(activeIdx - currentMod, songs.length);
        carouselTarget = Math.round(carouselTarget) + shortest;
        lastSyncedIndex = activeIdx;
      }

      const carouselEase = 1 - Math.exp(-9.5 * dt);
      carouselPos += (carouselTarget - carouselPos) * carouselEase;

      const playing = stateRef.current.isPlaying;
      const isCompact = (container.clientWidth || window.innerWidth) < 768;

      discs.forEach((disc, idx) => {
        const diff = wrapFloatOffset(idx - carouselPos, songs.length);
        const absDiff = Math.abs(diff);
        const isCenter = idx === activeIdx && absDiff < 0.35;
        const isHovered = hoveredIndex === idx;

        const targetX = diff * (isCompact ? 2.55 : 3.45);
        const targetY = diff < 0 ? diff * 0.42 : diff * 0.32;
        const targetZ = diff < 0 ? -1.4 * Math.min(1, absDiff) : -0.35 * Math.min(1, absDiff) + (1 - Math.min(1, absDiff)) * 0.35;

        const baseScale = isCompact ? 0.88 : 0.96;
        const sideScale = diff < 0 ? 0.72 : 0.92;
        const targetScale = baseScale + (sideScale - baseScale) * Math.min(1, absDiff);

        const restRotX =
          diff * -0.05 +
          (isCenter ? hoverTilt.x + (dragOffset.active ? dragOffset.x : 0) : 0);
        const restRotY =
          diff * -0.28 +
          (isHovered && !isCenter ? (diff > 0 ? 0.12 : -0.12) : 0) +
          (isCenter ? -0.1 + hoverTilt.y + (dragOffset.active ? dragOffset.y : 0) : 0);
        const restRotZ = diff * -0.06;

        disc.root.position.set(targetX, targetY, targetZ);
        disc.root.scale.setScalar(targetScale);

        const rotSpeed = dragOffset.active && isCenter ? 1 - Math.exp(-15 * dt) : 1 - Math.exp(-8 * dt);
        disc.root.rotation.x += (restRotX - disc.root.rotation.x) * rotSpeed;
        disc.root.rotation.y += (restRotY - disc.root.rotation.y) * rotSpeed;
        disc.root.rotation.z += (restRotZ - disc.root.rotation.z) * rotSpeed;

        if (isCenter && playing) {
          disc.spinAngle -= dt * 0.42;
        }
        disc.spinner.rotation.z = disc.spinAngle;
      });

      const activeDisc = discs[activeIdx];
      if (activeDisc) {
        inkRingGroup.position.copy(activeDisc.root.position);
        inkRingGroup.position.z -= 0.06;
        inkRingGroup.scale.copy(activeDisc.root.scale);
        inkRingGroup.rotation.set(
          activeDisc.root.rotation.x * 0.35,
          activeDisc.root.rotation.y * 0.35,
          playing ? inkRingGroup.rotation.z + dt * 0.04 : 0
        );
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      if (wheelTimer !== null) {
        window.clearTimeout(wheelTimer);
      }
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerUp);
      domEl.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);

      discs.forEach((d) => {
        d.frontTex.dispose();
        d.frontMat.dispose();
      });
      backTex.dispose();
      backMat.dispose();
      hubMat.dispose();
      clampMat.dispose();
      rimMat.dispose();
      hitMat.dispose();
      inkMat.dispose();
      inkLoop1Geo.dispose();
      inkLoop2Geo.dispose();
      frontGeo.dispose();
      backGeo.dispose();
      hubGeo.dispose();
      clampGeo.dispose();
      outerRimGeo.dispose();
      innerRimGeo.dispose();
      hitGeo.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    };
  }, [songs]);

  return (
    <div
      ref={containerRef}
      style={{ cursor: cursorStyle }}
      className="relative w-full h-full select-none touch-none"
      aria-label="Interactive 3D record carousel. Drag center disc to inspect in 3D, click to play or pause, or scroll to switch tracks."
    />
  );
};

export default DiscStage3D;
