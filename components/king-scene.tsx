"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "@/app/home.module.scss";

type KingSceneProps = {
  fallbackSrc: string;
  className?: string;
};

export function KingScene({ fallbackSrc, className }: KingSceneProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const shell = shellRef.current;
    const canvas = canvasRef.current;
    if (!shell || !canvas || !("IntersectionObserver" in window)) return;

    let alive = true;
    let visible = false;
    let initialized = false;
    let frame = 0;
    let lastFrame = 0;
    let renderer: import("three").WebGLRenderer | undefined;
    let scene: import("three").Scene | undefined;
    let camera: import("three").PerspectiveCamera | undefined;
    let king: import("three").Group | undefined;
    let portraitTexture: import("three").Texture | undefined;
    let resizeObserver: ResizeObserver | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 700px)");
    const maxFps = () => mobile.matches ? 24 : 30;

    const setSize = () => {
      if (!renderer || !camera || !shell) return;
      const width = Math.max(shell.clientWidth, 1);
      const height = Math.max(shell.clientHeight, 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile.matches ? 1 : 1.2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reducedMotion.matches) renderer.render(scene!, camera);
    };

    const stop = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      shell.dataset.ready = "false";
      renderer?.dispose();
      renderer = undefined;
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const draw = (time: number) => {
      if (!alive || !renderer || !scene || !camera || !king || !visible || document.hidden) {
        frame = 0;
        return;
      }
      if (time - lastFrame >= 1000 / maxFps()) {
        lastFrame = time;
        if (!reducedMotion.matches) {
          const seconds = time * 0.001;
          king.rotation.y = seconds * 0.42;
          king.rotation.x = Math.sin(seconds * 0.38) * 0.035;
          king.position.y = Math.sin(seconds * 0.62) * 0.035;
        }
        renderer.render(scene, camera);
      }
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(draw);
      else frame = 0;
    };

    const start = () => {
      if (!alive || !visible || document.hidden || frame || !renderer || !scene || !camera || !king) return;
      frame = window.requestAnimationFrame(draw);
    };

    const buildScene = async () => {
      if (initialized || !alive) return;
      initialized = true;

      try {
        const THREE = await import("three");
        if (!alive) return;
        // A few drivers return null from WebGL precision queries. Leave the
        // optimized image fallback visible if the browser cannot safely render.
        const context = canvas.getContext("webgl2", {
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
        if (!context || context.isContextLost() || !context.getContextAttributes()) return;
        if ([
          context.getShaderPrecisionFormat(context.VERTEX_SHADER, context.MEDIUM_FLOAT),
          context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.MEDIUM_FLOAT),
        ].some((format) => format === null)) return;

        renderer = new THREE.WebGLRenderer({
          canvas,
          context,
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
          precision: "mediump",
        });
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.NoToneMapping;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
        camera.position.set(0, 0.16, 5.6);
        camera.lookAt(0, 0.02, 0);

        king = new THREE.Group();

        portraitTexture = await new THREE.TextureLoader().loadAsync(fallbackSrc);
        if (!alive) {
          portraitTexture.dispose();
          portraitTexture = undefined;
          return;
        }
        portraitTexture.colorSpace = THREE.SRGBColorSpace;
        const kingImage = new THREE.Mesh(
          new THREE.PlaneGeometry(2.12, 2.54),
          new THREE.MeshBasicMaterial({
            map: portraitTexture,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        kingImage.rotation.x = 0.035;
        king.add(kingImage);
        scene.add(king);

        setSize();
        shell.dataset.ready = "true";
        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(setSize);
          resizeObserver.observe(shell);
        } else {
          window.addEventListener("resize", setSize, { passive: true });
        }
        start();
      } catch {
        // Keep the transparent PNG fallback if WebGL or Three.js is unavailable.
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        void buildScene();
        start();
      } else {
        stop();
      }
    }, { rootMargin: "240px 0px", threshold: 0.01 });
    observer.observe(shell);

    const onVisibility = () => document.hidden ? stop() : start();
    const onMotionPreference = () => {
      if (reducedMotion.matches) {
        stop();
        if (renderer && scene && camera) renderer.render(scene, camera);
      } else {
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionPreference);

    return () => {
      alive = false;
      stop();
      observer.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", setSize);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionPreference);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (scene) {
        scene.traverse((object) => {
          const mesh = object as import("three").Mesh;
          if (!mesh.isMesh) return;
          mesh.geometry.dispose();
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => material.dispose());
        });
      }
      portraitTexture?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
    };
  }, [fallbackSrc]);

  return (
    <div ref={shellRef} className={`${styles.kingScene} ${className ?? ""}`} aria-hidden="true">
      <Image
        src={fallbackSrc}
        alt=""
        width={1145}
        height={1374}
        sizes="(max-width: 620px) 75vw, (max-width: 820px) 34vw, 360px"
        unoptimized
        className={styles.kingFallback}
      />
      <canvas ref={canvasRef} className={styles.kingCanvas} />
    </div>
  );
}
