"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import styles from "@/app/home.module.scss";

const MobileMenu = dynamic(() => import("./mobile-menu").then((module) => module.MobileMenu), {
  ssr: false,
  loading: () => null,
});

const links = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;
    let frame = 0;

    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        if (currentY < 32) setHidden(false);
        else if (currentY > previousY + 5) {
          setHidden(true);
          setMenuOpen(false);
        } else if (currentY < previousY - 5) setHidden(false);
        previousY = currentY;
        frame = 0;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
      <header className={`${styles.header} ${hidden ? styles.headerHidden : ""}`}>
      <nav className={styles.nav} aria-label="Main navigation">
        <a className={styles.navHome} href="#top" onClick={closeMenu} aria-label="Back to top">
          <span>PERSONAL PORTFOLIO</span>
          <span className={styles.navDot} aria-hidden="true" />
        </a>

        <div className={styles.desktopLinks}>
          {links.map((link, index) => (
            <a href={link.href} key={link.href}>
              <span className={styles.navNumber}>0{index + 1}</span>
              {link.label}
            </a>
          ))}
        </div>

        <button
          type="button"
          className={styles.menuButton}
          onClick={() => {
            setMenuLoaded(true);
            setMenuOpen((open) => !open);
          }}
          aria-expanded={menuOpen}
          aria-controls={menuLoaded ? "mobile-navigation" : undefined}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {menuLoaded && <MobileMenu isOpen={menuOpen} onNavigate={closeMenu} links={links} />}
    </header>
  );
}
