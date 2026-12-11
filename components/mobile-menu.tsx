"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "@/app/home.module.scss";

type MenuLink = { label: string; href: string };

export function MobileMenu({
  isOpen,
  onNavigate,
  links,
}: {
  isOpen: boolean;
  onNavigate: () => void;
  links: MenuLink[];
}) {
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-navigation"
          className={styles.mobileMenu}
          initial={reducedMotion ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
        >
          {links.map((link, index) => (
            <a href={link.href} onClick={onNavigate} key={link.href}>
              <span className={styles.navNumber}>0{index + 1}</span>
              <span>{link.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
