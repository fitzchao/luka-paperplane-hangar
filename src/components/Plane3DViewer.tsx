import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Wind, Sparkles } from 'lucide-react';
import type { PlaneArchetype } from '../types/plane';
import { PAPER_COLORS, getPaperColor } from '../data/colors';
import { buildPaperPlaneGroup } from '../lib/plane3d';

interface Plane3DViewerProps {
  archetype: PlaneArchetype;
  colorId: string;
  onColorChange?: (colorId: string) => void;
  compact?: boolean;
  interactive?: boolean;
  showControls?: boolean;
  className?: string;
}

export const Plane3DViewer: React.FC<Plane3DViewerProps> = ({
  archetype,
  colorId,
  onColorChange,
  compact = false,
  interactive = true,
  showControls = true,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [gliding, setGliding] = useState(true);
  const glidingRef = useRef(gliding);
  glidingRef.current = gliding;

  const rotRef = useRef({ yaw: -0.62, pitch: 0.26, targetYaw: -0.62, targetPitch: 0.26 });
  const draggingRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const colorOption = getPaperColor(colorId);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 220;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, compact ? 1.35 : 1.55, compact ? 4.4 : 4.2);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd9ccb8, 1.2);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff9ed, 1.15);
    keyLight.position.set(3.5, 5.5, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8ec8ff, 0.6);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 32),
      new THREE.ShadowMaterial({ opacity: 0.15 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.92;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const pivot = new THREE.Group();
    const planeGroup = buildPaperPlaneGroup(
      archetype,
      colorOption.topHex,
      colorOption.bottomHex,
      colorOption.accentHex
    );
    pivot.add(planeGroup);
    scene.add(pivot);

    // Floating wind streaks when gliding
    const windGroup = new THREE.Group();
    const streakMat = new THREE.LineBasicMaterial({
      color: 0x5aa9f0,
      transparent: true,
      opacity: 0.35,
    });
    const streaks: THREE.Line[] = [];
    for (let i = 0; i < (compact ? 4 : 7); i++) {
      const pts = [new THREE.Vector3(0, 0, -0.35), new THREE.Vector3(0, 0, 0.35)];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), streakMat);
      line.position.set(
        (Math.random() - 0.5) * 4.2,
        (Math.random() - 0.5) * 1.4,
        (Math.random() - 0.5) * 4.5
      );
      windGroup.add(line);
      streaks.push(line);
    }
    scene.add(windGroup);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!draggingRef.current.active && glidingRef.current) {
        rotRef.current.targetYaw += compact ? 0.006 : 0.0045;
      }

      rotRef.current.yaw += (rotRef.current.targetYaw - rotRef.current.yaw) * 0.12;
      rotRef.current.pitch += (rotRef.current.targetPitch - rotRef.current.pitch) * 0.12;

      pivot.rotation.y = rotRef.current.yaw;
      pivot.rotation.x = rotRef.current.pitch;

      if (glidingRef.current) {
        planeGroup.position.y = Math.sin(t * 2.1) * 0.11;
        planeGroup.rotation.z = Math.sin(t * 1.45) * 0.1;
        planeGroup.rotation.x = Math.cos(t * 1.1) * 0.05;
        windGroup.visible = true;
        for (const s of streaks) {
          s.position.z += 0.045;
          if (s.position.z > 2.6) {
            s.position.z = -2.6;
            s.position.x = (Math.random() - 0.5) * 4.2;
            s.position.y = (Math.random() - 0.5) * 1.4;
          }
        }
      } else {
        planeGroup.position.y *= 0.9;
        planeGroup.rotation.z *= 0.9;
        planeGroup.rotation.x *= 0.9;
        windGroup.visible = false;
      }

      renderer.render(scene, camera);
    };

    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [archetype, colorOption.topHex, colorOption.bottomHex, colorOption.accentHex, compact]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    draggingRef.current = { active: true, x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!interactive || !draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.x;
    const dy = e.clientY - draggingRef.current.y;
    draggingRef.current.x = e.clientX;
    draggingRef.current.y = e.clientY;
    rotRef.current.targetYaw += dx * 0.012;
    rotRef.current.targetPitch = Math.max(-0.9, Math.min(1.05, rotRef.current.targetPitch + dy * 0.01));
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
  };

  const resetView = () => {
    rotRef.current.targetYaw = -0.62;
    rotRef.current.targetPitch = 0.26;
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-studio-mat border-2 border-paper-300/80 ${className}`}
    >
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`w-full h-full ${interactive ? 'cursor-grab active:cursor-grabbing touch-none' : ''}`}
      />

      {interactive && !compact && (
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-paper-50/90 px-3 py-1 text-xs font-bold text-ink-700 border border-paper-300 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-sunny-500" />
          <span>拖动 360° 观察立体折法</span>
        </div>
      )}

      {showControls && !compact && (
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGliding((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
              gliding
                ? 'bg-skycraft-500 text-white border-skycraft-600 shadow-sm'
                : 'bg-paper-50/90 text-ink-700 border-paper-300'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>{gliding ? '滑翔中' : '静止查看'}</span>
          </button>
          <button
            type="button"
            onClick={resetView}
            title="重置视角"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-paper-50/90 text-ink-700 border border-paper-300 hover:bg-paper-200 transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}

      {showControls && onColorChange && !compact && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-paper-50/95 px-3 py-1.5 border border-paper-300 shadow-craft">
          <span className="text-[11px] font-bold text-ink-500 hidden sm:inline">换彩纸</span>
          {PAPER_COLORS.map((c) => {
            const active = c.id === colorOption.id;
            return (
              <button
                key={c.id}
                type="button"
                title={c.name}
                onClick={() => onColorChange(c.id)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  active ? 'scale-125 border-ink-900 shadow-sm' : 'border-paper-400 hover:scale-110'
                }`}
                style={{ backgroundColor: c.topHex }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
