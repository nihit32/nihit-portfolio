type AudioSupport = Window & { webkitAudioContext?: typeof AudioContext };

function getAudioContext() {
  const AudioContextConstructor = window.AudioContext ?? (window as AudioSupport).webkitAudioContext;
  return AudioContextConstructor ? new AudioContextConstructor() : null;
}

export function createProgressAudio() {
  const context = getAudioContext();
  if (!context) return null;

  const master = context.createGain();
  master.gain.value = 0.3;
  master.connect(context.destination);

  return {
    resume: () => context.resume(),
    suspend: () => context.suspend(),
    isRunning: () => context.state === "running",
    playTick: (progress: number) => {
      if (context.state !== "running") return;
      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 460 + Math.min(progress, 100) * 2.7;
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.11, now + 0.004);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      oscillator.connect(envelope);
      envelope.connect(master);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
    },
    dispose: () => {
      master.disconnect();
      void context.close();
    },
  };
}

type AmbientAudio = {
  resume: () => Promise<void>;
  suspend: () => Promise<void>;
  setEnabled: (enabled: boolean) => void;
  playHover: (baseFrequency?: number) => void;
  dispose: () => void;
};

export function createAmbientAudio(): AmbientAudio | null {
  const context = getAudioContext();
  if (!context) return null;

  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const ambience = context.createGain();
  ambience.gain.value = 0.5;
  ambience.connect(master);

  const lowPass = context.createBiquadFilter();
  lowPass.type = "lowpass";
  lowPass.frequency.value = 720;
  lowPass.Q.value = 0.5;
  lowPass.connect(ambience);

  // A warm, slowly shifting synth bed. No white noise, melody loop, or sharp
  // tones, so it can sit underneath the page without competing with it.
  const notes = [174.61, 220, 261.63, 349.23];
  const oscillators = notes.map((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = index === 3 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = index === 1 ? 2 : -1;
    gain.gain.value = [0.09, 0.06, 0.04, 0.018][index];
    oscillator.connect(gain);
    gain.connect(lowPass);
    oscillator.start();
    return oscillator;
  });

  const lfo = context.createOscillator();
  const lfoDepth = context.createGain();
  lfo.frequency.value = 0.055;
  lfoDepth.gain.value = 190;
  lfo.connect(lfoDepth);
  lfoDepth.connect(lowPass.frequency);
  lfo.start();

  const playHover = (baseFrequency = 400) => {
    if (context.state !== "running") return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = baseFrequency;
    envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.009, now + 0.008);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(now);
    oscillator.stop(now + 0.08);
  };

  return {
    resume: () => context.resume(),
    suspend: () => context.suspend(),
    setEnabled: (enabled) => {
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(enabled ? 0.55 : 0, now, enabled ? 1.1 : 0.12);
    },
    playHover,
    dispose: () => {
      oscillators.forEach((oscillator) => oscillator.stop());
      lfo.stop();
      master.disconnect();
      void context.close();
    },
  };
}
