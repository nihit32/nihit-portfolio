"use client";

import * as THREE from "three";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import styles from "@/app/home.module.scss";

const vertexShader = `
  attribute vec3 aScatter;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float gather = smoothstep(0.12, 1.65, uTime);
    vec3 point = mix(aScatter, position, gather);
    float wave = sin(position.x * 2.15 + uTime * 0.2) * cos(position.y * 2.3 - uTime * 0.16);
    point.z += wave * 0.12;
    point.x += sin(position.y * 1.55 + uTime * 0.11) * 0.08;
    point.y += cos(position.x * 1.4 - uTime * 0.09) * 0.055;

    vec4 modelPosition = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * modelPosition;
    float depthScale = 1.0 / max(1.0, -modelPosition.z);
    gl_PointSize = (1.35 + 1.25 * (1.0 - clamp(length(position.xy) / 2.3, 0.0, 1.0))) * depthScale;
    float violetMix = clamp((position.y + 1.0) * 0.39 + position.x * 0.09, 0.0, 1.0);
    vColor = mix(vec3(0.27, 0.72, 0.94), vec3(0.65, 0.48, 0.95), violetMix);
    vAlpha = 0.42 + 0.36 * (0.5 + 0.5 * sin(position.x * 3.1 + position.y * 2.2 + uTime * 0.5));
  }
`;

const fragmentShader = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float distanceFromCenter = length(gl_PointCoord - vec2(0.5));
    float point = 1.0 - smoothstep(0.22, 0.5, distanceFromCenter);
    gl_FragColor = vec4(vColor, point * vAlpha);
    if (gl_FragColor.a < 0.018) discard;
  }
`;

function random(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      // Three.js currently assumes these precision queries always return a
      // WebGLShaderPrecisionFormat. Some browser/GPU combinations return null,
      // which would otherwise throw inside WebGLRenderer's constructor.
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!context || context.isContextLost() || !context.getContextAttributes()) return;

      const precisionFormats = [
        context.getShaderPrecisionFormat(context.VERTEX_SHADER, context.MEDIUM_FLOAT),
        context.getShaderPrecisionFormat(context.FRAGMENT_SHADER, context.MEDIUM_FLOAT),
      ];
      if (precisionFormats.some((format) => format === null)) return;

      renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
        precision: "mediump",
      });
    } catch {
      // Keep the CSS point-cloud fallback visible if WebGL setup fails.
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.z = 4.4;

    const compact = window.matchMedia("(max-width: 700px)").matches;
    const columns = compact ? 34 : 49;
    const rows = compact ? 28 : 38;
    const count = columns * rows;
    const positions = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    let index = 0;

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = (column / (columns - 1) - 0.5) * 3.05;
        const y = (row / (rows - 1) - 0.5) * 2.38;
        const edge = Math.min(1, Math.hypot(x / 1.7, y / 1.35));
        positions[index * 3] = x + Math.sin(y * 1.8) * 0.035;
        positions[index * 3 + 1] = y + Math.sin(x * 2.0) * 0.05;
        positions[index * 3 + 2] = Math.sin(x * 1.5) * Math.cos(y * 2.1) * 0.09;
        scatter[index * 3] = (random(index + 1) - 0.5) * 4.5;
        scatter[index * 3 + 1] = (random(index + 13) - 0.5) * 3.6;
        scatter[index * 3 + 2] = (random(index + 29) - 0.5) * 0.6 + edge * 0.1;
        index += 1;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    const resize = () => {
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.1));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      particles.scale.set(Math.min(1, width / 440), 1, 1);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let visible = false;
    let startTime: number | undefined;
    let lastFrame = 0;
    const draw = (time: number) => {
      if (time - lastFrame < 1 / 30) return;
      lastFrame = time;
      if (startTime === undefined) startTime = time;
      material.uniforms.uTime.value = time - startTime;
      renderer.render(scene, camera);
    };
    const syncTicker = () => {
      if (visible && !document.hidden) gsap.ticker.add(draw);
      else gsap.ticker.remove(draw);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncTicker();
    });
    observer.observe(container);
    document.addEventListener("visibilitychange", syncTicker);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", syncTicker);
      gsap.ticker.remove(draw);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.particleCanvasWrap}>
      <canvas ref={canvasRef} className={styles.particleCanvas} />
    </div>
  );
}
