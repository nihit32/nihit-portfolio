"use client";

import { useEffect, useRef } from "react";
import styles from "@/app/home.module.scss";

export function AnimatedHeadline() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (
      !heading ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(max-width: 820px)").matches
    ) return;

    let cancelled = false;
    let timer = 0;
    let revert: (() => void) | undefined;

    timer = window.setTimeout(() => {
      void import("animejs").then(({ animate, stagger }) => {
        if (cancelled) return;

        const animation = animate(heading.querySelectorAll<HTMLElement>("[data-headline-word]"), {
          y: { from: "1.08em", to: "0em" },
          delay: stagger(65),
          duration: 900,
          ease: "out(3)",
        });
        revert = () => animation.revert();
      }).catch(() => undefined);
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      revert?.();
    };
  }, []);

  return (
    <h1
      ref={headingRef}
      id="hero-title"
      className={styles.heroTitle}
      aria-label="Nihit Nigam"
    >
      <span aria-hidden="true">
        <span className={styles.wordClip}>
          <span data-headline-word>Nihit</span>
        </span>{" "}
        <span className={styles.wordClip}>
          <span data-headline-word>Nigam</span>
        </span>
      </span>
    </h1>
  );
}
