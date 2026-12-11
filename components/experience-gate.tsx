"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createAmbientAudio, createProgressAudio } from "./experience-audio";
import styles from "./experience-gate.module.scss";

type ExperienceGateProps = { children: ReactNode };

const GLYPHS = "01{}[]<>/\\|*+=:;!?^~#%$";

function randomSignal(length: number) {
  return Array.from({ length }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join("");
}

export function ExperienceGate({ children }: ExperienceGateProps) {
  const percentRef = useRef<HTMLSpanElement>(null);
  const signalRef = useRef<HTMLSpanElement>(null);
  const progressFillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<ReturnType<typeof createAmbientAudio>>(null);
  const progressAudioRef = useRef<ReturnType<typeof createProgressAudio>>(null);
  const audioEnabledRef = useRef(true);
  const progressFrameRef = useRef(0);
  const hoverAtRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(true);
  const audioUnlockedRef = useRef(false);

  useEffect(() => {
    // Start the loading sound automatically where the browser permits it.
    // Browsers that require a gesture keep the same AudioContext ready for the
    // first click/tap, and the boot sound control remains available as fallback.
    const audio = createProgressAudio();
    progressAudioRef.current = audio;
    if (!audio) {
      setAudioAvailable(false);
      return;
    }
    void audio.resume().then(() => {
      if (audio.isRunning() && audioEnabledRef.current) {
        audioUnlockedRef.current = true;
        setAudioUnlocked(true);
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const start = performance.now();
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1500 : 3800;
    let signalTimer = 0;
    let frame = 0;
    let lastRounded = -1;

    const update = (now: number) => {
      const value = Math.min(100, ((now - start) / duration) * 100);
      const rounded = Math.floor(value);
      if (rounded !== lastRounded) {
        lastRounded = rounded;
        if (percentRef.current) percentRef.current.textContent = String(rounded).padStart(3, "0");
        if (rounded > 0 && rounded % 5 === 0 && audioEnabledRef.current) {
          progressAudioRef.current?.playTick(rounded);
        }
      }
      if (progressFillRef.current) progressFillRef.current.style.transform = `scaleX(${value / 100})`;
      if (value < 100) frame = window.requestAnimationFrame(update);
      else setReady(true);
    };

    frame = window.requestAnimationFrame(update);
    signalTimer = window.setInterval(() => {
      if (signalRef.current) signalRef.current.textContent = randomSignal(34);
    }, 85);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(signalTimer);
    };
  }, []);

  useEffect(() => () => {
    audioRef.current?.dispose();
    progressAudioRef.current?.dispose();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!entered || !audio) return;
    const onVisibilityChange = () => {
      if (document.hidden) void audio.suspend().catch(() => undefined);
      else if (audioEnabled) void audio.resume().catch(() => setAudioAvailable(false));
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [audioEnabled, entered]);

  useEffect(() => {
    if (!entered) return;
    const fill = progressRef.current?.querySelector<HTMLElement>("[data-scroll-progress-fill]");
    const progress = progressRef.current;
    if (!fill || !progress) return;

    const update = () => {
      window.cancelAnimationFrame(progressFrameRef.current);
      progressFrameRef.current = window.requestAnimationFrame(() => {
        const root = document.documentElement;
        const maxScroll = Math.max(root.scrollHeight - window.innerHeight, 0);
        const value = maxScroll ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
        fill.style.transform = `scaleX(${value})`;
        progress.setAttribute("aria-valuenow", String(Math.round(value * 100)));
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.cancelAnimationFrame(progressFrameRef.current);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [entered]);

  useEffect(() => {
    if (!entered || !audioEnabled || !audioRef.current) return;
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest<HTMLElement>("a, button, img, canvas, [data-audio-hover]");
      if (!interactive || interactive.dataset.audioHover === "off") return;
      if (event.relatedTarget instanceof Node && interactive.contains(event.relatedTarget)) return;
      const now = performance.now();
      if (now - hoverAtRef.current < 105) return;
      hoverAtRef.current = now;
      const frequency = interactive.matches("button") ? 470 : interactive.matches("img, canvas") ? 340 : 400;
      audioRef.current?.playHover(frequency);
    };
    document.addEventListener("pointerover", onPointerOver, { passive: true });
    return () => document.removeEventListener("pointerover", onPointerOver);
  }, [entered, audioEnabled]);

  const unlockProgressAudio = useCallback(() => {
    if (!audioEnabledRef.current || audioUnlockedRef.current) return;
    const audio = progressAudioRef.current ?? createProgressAudio();
    progressAudioRef.current = audio;
    if (!audio) {
      setAudioAvailable(false);
      return;
    }
    void audio.resume().then(() => {
      if (!audio.isRunning()) return;
      audioUnlockedRef.current = true;
      setAudioUnlocked(true);
    }).catch(() => undefined);
  }, []);

  const toggleAudio = useCallback(() => {
    if (!audioAvailable) return;
    const next = !audioEnabled;
    audioEnabledRef.current = next;
    setAudioEnabled(next);

    const progressAudio = progressAudioRef.current;
    if (!entered && next && !progressAudio) unlockProgressAudio();
    else if (progressAudio) {
      const action = next ? progressAudio.resume() : progressAudio.suspend();
      void action.catch(() => setAudioAvailable(false));
    }

    const audio = audioRef.current;
    audio?.setEnabled(next);
    if (audio) {
      const action = next ? audio.resume() : audio.suspend();
      void action.catch(() => setAudioAvailable(false));
    }
  }, [audioAvailable, audioEnabled, entered, unlockProgressAudio]);

  const handleBootSound = useCallback(() => {
    if (!audioUnlockedRef.current) {
      audioEnabledRef.current = true;
      setAudioEnabled(true);
      unlockProgressAudio();
      return;
    }
    toggleAudio();
  }, [toggleAudio, unlockProgressAudio]);

  const enterPortfolio = useCallback(() => {
    if (!ready || entered) return;
    progressAudioRef.current?.dispose();
    progressAudioRef.current = null;
    const audio = createAmbientAudio();
    audioRef.current = audio;
    if (!audio) setAudioAvailable(false);
    else if (audioEnabled) {
      void audio.resume().then(() => audio.setEnabled(audioEnabled)).catch(() => setAudioAvailable(false));
    } else audio.setEnabled(false);
    setEntered(true);
    setClosing(true);
    window.setTimeout(() => setClosing(false), 900);
    window.setTimeout(() => {
      const heading = document.querySelector<HTMLElement>("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }, 720);
  }, [audioEnabled, entered, ready]);

  return (
    <>
      <div className={`${styles.portfolioContent} ${entered ? styles.portfolioVisible : ""}`} hidden={!entered}>
        {children}
      </div>

      {entered && (
        <>
          <div
            ref={progressRef}
            className={styles.scrollProgress}
            role="progressbar"
            aria-label="Page reading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={0}
          >
            <span data-scroll-progress-fill />
          </div>
          <button
            className={styles.soundToggle}
            type="button"
            aria-pressed={audioEnabled && audioAvailable}
            aria-label={audioEnabled ? "Mute ambient sound" : "Enable ambient sound"}
            onClick={toggleAudio}
          >
            <span className={styles.soundIndicator} aria-hidden="true" />
            SOUND {audioEnabled && audioAvailable ? "ON" : "OFF"}
          </button>
        </>
      )}

      {(!entered || closing) && (
        <section
          className={`${styles.bootScreen} ${closing ? styles.bootClosing : ""}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="boot-title"
          aria-describedby="boot-description"
          onPointerDown={unlockProgressAudio}
        >
          <div className={styles.bootGrid} aria-hidden="true" />
          <div className={styles.bootGlow} aria-hidden="true" />
          <div className={styles.bootPanel}>
            <div className={styles.bootTopline}>
              <span><i aria-hidden="true" /> NIHIT NIGAM / PORTFOLIO</span>
              <span>INTERACTIVE EXPERIENCE</span>
            </div>

            <div className={styles.bootTerminal} aria-hidden="true">
              <p><span className={styles.prompt}>NN<span>›</span></span> initialize portfolio experience</p>
              <p><span className={styles.prompt}>NN<span>›</span></span> sync visual systems <b>OK</b></p>
              <p><span className={styles.prompt}>NN<span>›</span></span> prepare signal layer <b>OK</b></p>
              <p className={styles.terminalNoise}><span className={styles.prompt}>NN<span>›</span></span> <span ref={signalRef}>SYNCING_SIGNAL_0001 // 0xNN-READY</span></p>
            </div>

            <div className={styles.bootStatus}>
              <div className={styles.bootStatusText}>
                <span>PORTFOLIO SYSTEM</span>
                <span>{ready ? "READY TO ENTER" : "INITIALIZING"}</span>
              </div>
              <div className={styles.bootPercent}>
                <span ref={percentRef}>000</span><i>%</i>
              </div>
              <div className={styles.bootProgressTrack} aria-hidden="true">
                <span ref={progressFillRef} />
              </div>
              <p className={styles.bootCaption}>
                {ready ? "ALL SIGNALS CLEAR — YOUR EXPERIENCE IS READY" : "PREPARING THE EXPERIENCE — PLEASE WAIT"}
              </p>
              <p className={styles.headphoneNote}>Use headphones for a fuller sound experience.</p>
            </div>

            <div className={styles.welcomeArea}>
              <p className={styles.bootEyebrow}>{ready ? "CONNECTION ESTABLISHED" : "A MOMENT BEFORE WE BEGIN"}</p>
              <h1 id="boot-title">{ready ? <>Welcome to my<br /><em>portfolio.</em></> : <>A portfolio shaped<br /><em>by curiosity.</em></>}</h1>
              <p id="boot-description">Explore the work, ideas, and tools behind my practice.</p>
              <button
                className={styles.enterButton}
                type="button"
                disabled={!ready}
                onClick={enterPortfolio}
                aria-hidden={!ready}
                tabIndex={ready ? 0 : -1}
              >
                Enter portfolio <span aria-hidden="true">↗</span>
              </button>
            </div>

            <div className={styles.bootFooter}>
              <span>DESIGNED TO BE EXPLORED</span>
              <button
                className={styles.bootSound}
                type="button"
                onClick={handleBootSound}
                onPointerDown={(event) => event.stopPropagation()}
                aria-pressed={audioEnabled && audioUnlocked && audioAvailable}
                aria-label={
                  !audioAvailable
                    ? "Audio unavailable"
                    : !audioUnlocked
                      ? "Try audio if automatic playback is blocked"
                      : audioEnabled
                        ? "Mute loading and ambient sound"
                        : "Enable loading and ambient sound"
                }
                disabled={!audioAvailable}
              >
                <span className={styles.soundIndicator} aria-hidden="true" />
                {!audioAvailable ? "AUDIO UNAVAILABLE" : !audioUnlocked ? "AUTO SOUND · TAP IF MUTED" : audioEnabled ? "SOUND ON" : "SOUND OFF"}
              </button>
            </div>
          </div>
          <span className={styles.bootCorner} aria-hidden="true">NN — 001</span>
        </section>
      )}
    </>
  );
}
