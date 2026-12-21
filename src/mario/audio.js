export function createAudio() {
  let context,
    timer,
    enabled = false,
    step = 0;
  const melody = [
    523, 0, 659, 784, 659, 587, 523, 392, 440, 523, 659, 0, 587, 440, 392, 0,
  ];
  function tone(
    frequency,
    duration = 0.13,
    offset = 0,
    type = "square",
    volume = 0.025,
  ) {
    if (!enabled || !context || context.state !== "running") return;
    const oscillator = context.createOscillator(),
      gain = context.createGain(),
      time = context.currentTime + offset;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  }
  return {
    async setEnabled(value) {
      enabled = value;
      clearInterval(timer);
      if (!value) {
        if (context?.state === "running") await context.suspend();
        return false;
      }
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        enabled = false;
        return false;
      }
      try {
        context ??= new AudioContext();
        await context.resume();
        if (!enabled) return false;
        timer = setInterval(() => {
          if (document.hidden) return;
          const note = melody[step % melody.length];
          if (note) tone(note, 0.13, 0, "square", 0.012);
          if (step % 2 === 0)
            tone(
              [131, 165, 175, 196][Math.floor(step / 4) % 4],
              0.22,
              0,
              "triangle",
              0.035,
            );
          step++;
        }, 190);
        return true;
      } catch {
        enabled = false;
        return false;
      }
    },
    effect(kind) {
      const notes = {
        coin: [988, 1319],
        shoot: [720, 360],
        stomp: [150, 300, 450],
        defeat: [659, 880],
        portal: [392, 523, 784],
        pipe: [392, 294, 196, 147],
        jump: [260, 390, 520],
        break: [180, 100, 65],
        bump: [140, 100],
        death: [392, 330, 262, 196, 130],
        respawn: [392, 523, 659],
        finish: [523, 659, 784, 1047],
      }[kind] ?? [523, 659, 784];
      notes.forEach((note, i) => tone(note, 0.16, i * 0.065));
    },
    destroy() {
      enabled = false;
      clearInterval(timer);
      context?.close();
    },
  };
}
