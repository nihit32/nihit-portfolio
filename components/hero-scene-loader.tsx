"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/home.module.scss";

const ParticleCanvas = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => null,
});

export function HeroSceneLoader() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [sceneEnabled, setSceneEnabled] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const compact = window.matchMedia("(max-width: 820px)");
    const lowPower = device.connection?.saveData || (device.deviceMemory !== undefined && device.deviceMemory <= 4);
    const shouldUseWebGL = () => !preference.matches && !compact.matches && !lowPower;

    if (!sceneRef.current) return;

    let visible = false;
    let timer = 0;
    const scheduleScene = () => {
      window.clearTimeout(timer);
      if (!visible || document.hidden || !shouldUseWebGL()) return;
      timer = window.setTimeout(() => {
        if (visible && !document.hidden && shouldUseWebGL()) setSceneEnabled(true);
      }, 850);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) setSceneEnabled(false);
      else scheduleScene();
    }, { threshold: 0.05 });
    const updateMotion = () => {
      if (!shouldUseWebGL()) setSceneEnabled(false);
      else scheduleScene();
    };

    observer.observe(sceneRef.current);
    preference.addEventListener("change", updateMotion);
    compact.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", scheduleScene);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      preference.removeEventListener("change", updateMotion);
      compact.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", scheduleScene);
    };
  }, []);

  return (
    <div ref={sceneRef} className={styles.particleScene} aria-hidden="true">
      <div className={styles.particleFallback} />
      {sceneEnabled && <ParticleCanvas />}
    </div>
  );
}
