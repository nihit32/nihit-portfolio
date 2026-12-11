"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function SiteMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = root.current;
    if (!element) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealItems = Array.from(element.querySelectorAll<HTMLElement>("[data-scroll-reveal]"));
    let disposed = false;
    let timer = 0;
    let revealObserver: IntersectionObserver | undefined;
    let motionContext: { revert: () => void } | undefined;
    let lenis: import("lenis").default | undefined;
    let gsapTicker: typeof import("gsap").default | undefined;
    let updateFrame: ((time: number) => void) | undefined;
    let updateScroll: (() => void) | undefined;

    const stopMotion = () => {
      motionContext?.revert();
      motionContext = undefined;
      if (gsapTicker && updateFrame) gsapTicker.ticker.remove(updateFrame);
      if (lenis && updateScroll) lenis.off("scroll", updateScroll);
      lenis?.destroy();
      lenis = undefined;
      gsapTicker = undefined;
      updateFrame = undefined;
      updateScroll = undefined;
    };

    const clearReveals = () => {
      revealObserver?.disconnect();
      revealObserver = undefined;
      element.removeAttribute("data-motion-ready");
      revealItems.forEach((item) => item.removeAttribute("data-revealed"));
    };

    const startReveals = () => {
      if (preference.matches || !("IntersectionObserver" in window)) return;
      element.setAttribute("data-motion-ready", "true");
      revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).setAttribute("data-revealed", "true");
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      revealItems.forEach((item) => revealObserver?.observe(item));
    };

    const startMotion = async () => {
      if (preference.matches || disposed || motionContext || window.matchMedia("(max-width: 820px)").matches) return;

      const [gsapModule, scrollTriggerModule] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (preference.matches || disposed || motionContext) return;

      const gsap = gsapModule.default;
      const { ScrollTrigger } = scrollTriggerModule;
      gsap.registerPlugin(ScrollTrigger);

      const useSmoothScroll = window.matchMedia("(min-width: 1100px) and (pointer: fine)").matches;
      if (useSmoothScroll) {
        const lenisModule = await import("lenis");
        if (preference.matches || disposed) return;
        lenis = new lenisModule.default({
          autoRaf: false,
          anchors: true,
          smoothWheel: true,
          syncTouch: false,
          respectReducedMotion: true,
        });
        updateScroll = () => ScrollTrigger.update();
        updateFrame = (time: number) => lenis?.raf(time * 1000);
        lenis.on("scroll", updateScroll);
        gsap.ticker.add(updateFrame);
      }

      motionContext = gsap.context(() => {
        gsap.fromTo("[data-process-step]", { y: 18, opacity: 0.55 }, {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: "[data-process-grid]", start: "top 84%", once: true },
        });
        gsap.to("[data-about-signal]", {
          rotate: 360,
          duration: 72,
          repeat: -1,
          ease: "none",
          transformOrigin: "center",
        });
      }, element);
    };

    const scheduleMotion = () => {
      window.clearTimeout(timer);
      if (!preference.matches) timer = window.setTimeout(() => void startMotion().catch(() => undefined), 1400);
    };

    const syncPreference = () => {
      window.clearTimeout(timer);
      if (preference.matches) {
        clearReveals();
        stopMotion();
        return;
      }
      startReveals();
      scheduleMotion();
    };

    preference.addEventListener("change", syncPreference);
    syncPreference();

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      preference.removeEventListener("change", syncPreference);
      clearReveals();
      stopMotion();
    };
  }, []);

  return (
    <div ref={root} className="animationRoot">
      {children}
    </div>
  );
}
