"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "@/app/home.module.scss";

type PortraitMotionProps = {
  children: ReactNode;
  className: string;
  src: string;
};

type Particle = {
  x: number;
  y: number;
  color: string;
  radius: number;
  angle: number;
  distance: number;
  speed: number;
  depth: number;
  phase: number;
};

const hash = (value: number) => {
  const wave = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return wave - Math.floor(wave);
};

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const amount = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return amount * amount * (3 - 2 * amount);
};

export function PortraitMotion({ children, className, src }: PortraitMotionProps) {
  const frameRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enabledRef = useRef(false);
  const requestPaintRef = useRef<() => void>(() => undefined);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!frame || !canvas || !context) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 700px)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let visible = false;
    let frameRequest = 0;
    let lastPaint = 0;
    let width = 0;
    let height = 0;
    let canvasPadding = 0;
    let columns = 0;
    let rows = 0;
    let pixels: Uint8ClampedArray | undefined;
    let particles: Particle[] = [];
    let targetSeparation = 0;
    let currentSeparation = 0;

    const sourceImage = new window.Image();
    sourceImage.decoding = "async";
    sourceImage.src = src;

    const draw = (time: number) => {
      frameRequest = 0;
      if (!visible || document.hidden || !enabledRef.current || !pixels || !width || !height) return;

      const interval = compact.matches ? 1000 / 18 : 1000 / 30;
      if (!motionPreference.matches && time - lastPaint < interval) {
        frameRequest = window.requestAnimationFrame(draw);
        return;
      }
      lastPaint = time;
      context.clearRect(0, 0, width + canvasPadding * 2, height + canvasPadding * 2);

      // Spring-like easing gives scroll position a little inertia while remaining reversible.
      const easing = compact.matches ? 0.2 : 0.145;
      currentSeparation += (targetSeparation - currentSeparation) * easing;
      if (Math.abs(targetSeparation - currentSeparation) < 0.001) currentSeparation = targetSeparation;
      const separation = currentSeparation;
      const motionTime = time * 0.001;
      frame.style.setProperty("--portrait-separation", separation.toFixed(3));
      frame.style.setProperty("--portrait-opacity", (1 - separation * 0.3).toFixed(3));

      context.globalAlpha = 1 - separation * 0.36;
      for (const particle of particles) {
        const travel = separation * particle.distance * particle.speed;
        const wave = Math.sin(motionTime * (0.7 + particle.depth * 0.5) + particle.phase) * separation * 2.8;
        const x = canvasPadding + particle.x + Math.cos(particle.angle) * travel + wave * particle.depth;
        const y = canvasPadding + particle.y + Math.sin(particle.angle) * travel + Math.cos(particle.phase + motionTime) * wave;
        const radius = particle.radius * (1 + separation * particle.depth * 0.2);
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      const stillSettling = Math.abs(targetSeparation - currentSeparation) > 0.001;
      if (!motionPreference.matches && (stillSettling || separation > 0.001)) {
        frameRequest = window.requestAnimationFrame(draw);
      }
    };

    const resize = () => {
      const rect = frame.getBoundingClientRect();
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      if (!width || !height) return;

      const compactMode = compact.matches;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
      canvasPadding = compactMode ? 146 : 254;
      canvas.width = Math.round((width + canvasPadding * 2) * pixelRatio);
      canvas.height = Math.round((height + canvasPadding * 2) * pixelRatio);
      canvas.style.left = `${-canvasPadding}px`;
      canvas.style.top = `${-canvasPadding}px`;
      canvas.style.width = `${width + canvasPadding * 2}px`;
      canvas.style.height = `${height + canvasPadding * 2}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      columns = compactMode ? 56 : 92;
      rows = Math.ceil(columns * height / width);
      const sampleCanvas = document.createElement("canvas");
      sampleCanvas.width = columns;
      sampleCanvas.height = rows;
      const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!sampleContext || !sourceImage.complete || !sourceImage.naturalWidth) return;

      const targetAspect = width / height;
      let cropX = 0;
      let cropY = 0;
      let cropWidth = sourceImage.naturalWidth;
      let cropHeight = sourceImage.naturalHeight;
      if (cropWidth / cropHeight > targetAspect) {
        cropWidth = cropHeight * targetAspect;
        cropX = (sourceImage.naturalWidth - cropWidth) / 2;
      } else {
        cropHeight = cropWidth / targetAspect;
        cropY = (sourceImage.naturalHeight - cropHeight) / 2;
      }

      sampleContext.drawImage(sourceImage, cropX, cropY, cropWidth, cropHeight, 0, 0, columns, rows);
      pixels = sampleContext.getImageData(0, 0, columns, rows).data;
      const luminanceAt = (column: number, row: number) => {
        if (column < 0 || row < 0 || column >= columns || row >= rows) return 0;
        const index = (row * columns + column) * 4;
        if (pixels![index + 3] < 24) return 0;
        return (pixels![index] * 0.2126 + pixels![index + 1] * 0.7152 + pixels![index + 2] * 0.0722) / 255;
      };

      const cellWidth = width / columns;
      const cellHeight = height / rows;
      const maxTravel = compactMode ? 94 : 168;
      particles = [];
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const index = (row * columns + column) * 4;
          const red = pixels[index];
          const green = pixels[index + 1];
          const blue = pixels[index + 2];
          const alpha = pixels[index + 3] / 255;
          if (alpha < 0.08) continue;

          const luminance = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
          const x = (column + 0.5) * cellWidth;
          const y = (row + 0.5) * cellHeight;
          const seed = row * columns + column + 1;
          const variation = hash(seed);
          const radius = Math.min(cellWidth, cellHeight) * (0.19 + variation * 0.13 + luminance * 0.08);

          const leftAlpha = column > 0 ? pixels[index - 4 + 3] / 255 : 0;
          const rightAlpha = column < columns - 1 ? pixels[index + 4 + 3] / 255 : 0;
          const topAlpha = row > 0 ? pixels[index - columns * 4 + 3] / 255 : 0;
          const bottomAlpha = row < rows - 1 ? pixels[index + columns * 4 + 3] / 255 : 0;
          const silhouetteEdge = alpha > 0.2 && Math.min(leftAlpha, rightAlpha, topAlpha, bottomAlpha) < 0.08;
          const contrast = Math.max(
            Math.abs(luminance - luminanceAt(column - 1, row)),
            Math.abs(luminance - luminanceAt(column + 1, row)),
            Math.abs(luminance - luminanceAt(column, row - 1)),
            Math.abs(luminance - luminanceAt(column, row + 1)),
          );

          const sampledTone = luminance * 255;
          const contrastingTone = 128 + (0.5 - luminance) * 150;
          const gray = Math.round(sampledTone * 0.55 + contrastingTone * 0.45);
          const colorMix = silhouetteEdge ? 0.34 : smoothstep(0.48, 0.9, contrast) * 0.12;
          const highlight = smoothstep(0.74, 0.98, luminance) * 0.16;
          const warmth = Math.min(0.38, colorMix + highlight);
          const particleRed = Math.round(gray * (1 - warmth) + 255 * warmth);
          const particleGreen = Math.round(gray * (1 - warmth) + 133 * warmth);
          const particleBlue = Math.round(gray * (1 - warmth) + 75 * warmth);
          const opacity = Math.min(0.92, alpha * (0.34 + luminance * 0.5));
          const centerX = width / 2;
          const centerY = height / 2;
          const radialAngle = Math.atan2(y - centerY, x - centerX);
          const directionX = Math.cos(radialAngle) * 0.52 + (variation - 0.5) * 0.18;
          const directionY = Math.sin(radialAngle) * 0.28 + 0.78 + (hash(seed * 4.71) - 0.5) * 0.14;
          const angle = Math.atan2(directionY, directionX);
          const phase = hash(seed * 1.91) * Math.PI * 2;
          const depth = 0.45 + hash(seed * 2.73) * 0.9;
          const speed = 0.62 + hash(seed * 3.61) * 0.82;
          const distance = maxTravel * (0.2 + variation * 0.8);

          particles.push({
            x,
            y,
            color: `rgba(${particleRed}, ${particleGreen}, ${particleBlue}, ${opacity.toFixed(3)})`,
            radius,
            angle,
            distance,
            speed,
            depth,
            phase,
          });
        }
      }
      canvas.dataset.particleCount = String(particles.length);
      const bounds = particles.reduce(
        (result, particle) => ({
          minX: Math.min(result.minX, particle.x),
          minY: Math.min(result.minY, particle.y),
          maxX: Math.max(result.maxX, particle.x),
          maxY: Math.max(result.maxY, particle.y),
        }),
        { minX: width, minY: height, maxX: 0, maxY: 0 },
      );
      canvas.dataset.particleBounds = [bounds.minX, bounds.minY, bounds.maxX, bounds.maxY]
        .map((value) => Math.round(value))
        .join(",");
      if (enabledRef.current) requestPaint();
    };

    const requestPaint = () => {
      if (!frameRequest && visible && !document.hidden && enabledRef.current) {
        frameRequest = window.requestAnimationFrame(draw);
      }
    };
    requestPaintRef.current = requestPaint;

    const updateVisibility = (entries: IntersectionObserverEntry[]) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (!visible && frameRequest) {
        window.cancelAnimationFrame(frameRequest);
        frameRequest = 0;
      } else requestPaint();
    };

    const updateMotionPreference = () => {
      setReducedMotion(motionPreference.matches);
      const shouldAnimate = !motionPreference.matches && !saveData;
      setMotionEnabled(shouldAnimate);
      enabledRef.current = shouldAnimate;
      context.clearRect(0, 0, canvas.width, canvas.height);
      currentSeparation = 0;
      requestPaint();
    };

    const updateScrollSeparation = () => {
      const scrollRange = Math.max(460, window.innerHeight * 0.66);
      targetSeparation = Math.max(0, Math.min(1, window.scrollY / scrollRange));
      requestPaint();
    };

    const handleVisibility = () => {
      if (document.hidden && frameRequest) {
        window.cancelAnimationFrame(frameRequest);
        frameRequest = 0;
      } else requestPaint();
    };

    const handleCompactChange = () => {
      resize();
      updateMotionPreference();
    };

    const observer = new IntersectionObserver(updateVisibility, { threshold: 0.01 });
    const resizeObserver = new ResizeObserver(resize);
    observer.observe(frame);
    resizeObserver.observe(frame);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("scroll", updateScrollSeparation, { passive: true });
    motionPreference.addEventListener("change", updateMotionPreference);
    compact.addEventListener("change", handleCompactChange);

    sourceImage.addEventListener("load", resize);
    resize();
    if (sourceImage.complete && sourceImage.naturalWidth) resize();
    updateScrollSeparation();
    updateMotionPreference();

    return () => {
      if (frameRequest) window.cancelAnimationFrame(frameRequest);
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("scroll", updateScrollSeparation);
      motionPreference.removeEventListener("change", updateMotionPreference);
      compact.removeEventListener("change", handleCompactChange);
      requestPaintRef.current = () => undefined;
      sourceImage.removeEventListener("load", resize);
      frame.style.removeProperty("--portrait-separation");
      frame.style.removeProperty("--portrait-opacity");
      particles = [];
      pixels = undefined;
    };
  }, [src]);

  const toggleMotion = () => {
    if (reducedMotion) return;
    const nextValue = !enabledRef.current;
    enabledRef.current = nextValue;
    setMotionEnabled(nextValue);
    if (!nextValue) {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    } else requestPaintRef.current();
  };

  return (
    <figure
      ref={frameRef}
      className={`${styles.portraitMotion} ${className}`}
      data-motion-on={motionEnabled ? "true" : "false"}
      data-motion-reduced={reducedMotion ? "true" : "false"}
    >
      {children}
      <canvas ref={canvasRef} className={styles.portraitParticles} aria-hidden="true" />
      <button
        type="button"
        className={styles.motionToggle}
        aria-pressed={motionEnabled}
        onClick={toggleMotion}
      >
        <span aria-hidden="true">{motionEnabled ? "Ⅱ" : "▷"}</span>
        {motionEnabled ? (reducedMotion ? "STATIC VIEW" : "MOTION ON") : "MOTION OFF"}
      </button>
    </figure>
  );
}
