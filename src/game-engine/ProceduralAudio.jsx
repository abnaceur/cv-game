import { useEffect, useRef } from "react";

const STAGE_PATTERNS = [
  [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 392],
  [146.83, 220, 293.66, 329.63, 293.66, 440, 392, 293.66],
  [220, 277.18, 329.63, 440, 554.37, 440, 329.63, 277.18],
  [196, 246.94, 293.66, 392, 293.66, 369.99, 329.63, 246.94],
  [174.61, 220, 261.63, 349.23, 261.63, 220, 196, 261.63],
  [261.63, 392, 523.25, 659.25, 523.25, 783.99, 659.25, 523.25],
];

export default function ProceduralAudio() {
  const stateRef = useRef({ stage: 0, sound: false, reducedMotion: false });

  useEffect(() => {
    let context; let timer; let step = 0; let lastCollected = 0;
    const stop = () => { clearInterval(timer); timer = undefined; if (context) { context.close(); context = undefined; } };
    const tone = (frequency, duration = .12, volume = .014, wave = "square") => {
      if (!context || context.state !== "running") return;
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.type = wave; oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      gain.gain.setValueAtTime(volume, context.currentTime); gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + duration);
      oscillator.connect(gain).connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + duration);
    };
    const start = async () => {
      if (context || !stateRef.current.sound) return;
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext(); await context.resume();
      timer = setInterval(() => {
        const pattern = STAGE_PATTERNS[stateRef.current.stage] ?? STAGE_PATTERNS[0];
        tone(pattern[step % pattern.length], .1, .012, step % 2 ? "triangle" : "square");
        if (step % 4 === 0) tone(pattern[step % pattern.length] / 2, .18, .009, "sine");
        step += 1;
      }, stateRef.current.reducedMotion ? 360 : 240);
    };
    const onConfig = ({ detail }) => { Object.assign(stateRef.current, detail); if (detail.sound) start(); else stop(); };
    const onState = ({ detail }) => { if (detail.collectibles > lastCollected) { lastCollected = detail.collectibles; tone(880, .09, .025, "sine"); setTimeout(() => tone(1174.66, .12, .018, "triangle"), 55); } };
    const onComplete = () => { [523.25, 659.25, 783.99].forEach((note, index) => setTimeout(() => tone(note, .18, .025, "triangle"), index * 90)); };
    window.addEventListener("journey-engine-config", onConfig); window.addEventListener("journey-engine-state", onState); window.addEventListener("journey-engine-complete", onComplete);
    return () => { window.removeEventListener("journey-engine-config", onConfig); window.removeEventListener("journey-engine-state", onState); window.removeEventListener("journey-engine-complete", onComplete); stop(); };
  }, []);
  return null;
}
