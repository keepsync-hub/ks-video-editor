// Score procedural determinista + espectro por frame.
// Deliberadamente contenido: música procedural ambiciosa suena a sintetizador de prueba.

const SR = 44100;

function noiseBuffer(ctx, seconds, seed = 1) {
  const len = Math.floor(SR * seconds);
  const buf = ctx.createBuffer(1, len, SR);
  const d = buf.getChannelData(0);
  let s = seed | 0 || 1;
  for (let i = 0; i < len; i++) {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    d[i] = ((s >>> 0) % 20001) / 10000 - 1;
  }
  return buf;
}

/** Golpe grave tipo latido. */
function heartbeat(ctx, at, gain = 0.30) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(84, at);
  o.frequency.exponentialRampToValueAtTime(44, at + 0.11);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.42);
  o.connect(g); g.connect(ctx.__bus);
  o.start(at); o.stop(at + 0.5);
}

/** Whoosh de ruido filtrado: marca cada corte, como en la referencia. */
function whoosh(ctx, at, noise, dur = 0.55, gain = 0.11) {
  const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noise; src.loop = true;
  bp.type = 'bandpass'; bp.Q.value = 1.1;
  bp.frequency.setValueAtTime(380, at);
  bp.frequency.exponentialRampToValueAtTime(4200, at + dur * 0.72);
  bp.frequency.exponentialRampToValueAtTime(900, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gain, at + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(bp); bp.connect(g); g.connect(ctx.__bus);
  src.start(at); src.stop(at + dur + 0.05);
}

/** Campana de acento, pentatónica menor de La. */
const PENTA = [220, 261.63, 293.66, 329.63, 392.0, 440];
function bell(ctx, at, note, gain = 0.075) {
  const f = PENTA[note % PENTA.length];
  [[1, gain], [2.01, gain * 0.34], [3.02, gain * 0.14]].forEach(([mult, gg], i) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = i === 0 ? 'triangle' : 'sine';
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gg, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.5 / mult);
    o.connect(g); g.connect(ctx.__bus);
    o.start(at); o.stop(at + 1.6);
  });
}

/** Riser antes del clímax. */
function riser(ctx, at, dur, noise, gain = 0.09) {
  const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noise; src.loop = true;
  bp.type = 'bandpass'; bp.Q.value = 2.4;
  bp.frequency.setValueAtTime(240, at);
  bp.frequency.exponentialRampToValueAtTime(6200, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(gain, at + dur * 0.85);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 0.25);
  src.connect(bp); bp.connect(g); g.connect(ctx.__bus);
  src.start(at); src.stop(at + dur + 0.3);
}

/** Renderiza el score completo a un AudioBuffer fijo. */
export async function buildScore(project) {
  const dur = project.duration;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * (dur + 1)), SR);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18; comp.ratio.value = 3.2; comp.attack.value = 0.006; comp.release.value = 0.26;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, 0);
  master.gain.linearRampToValueAtTime(0.9, 1.2);
  master.gain.setValueAtTime(0.9, dur - 1.6);
  master.gain.linearRampToValueAtTime(0.0001, dur);
  comp.connect(master); master.connect(ctx.destination);
  ctx.__bus = comp;

  const noise = noiseBuffer(ctx, 3, 20250822);

  // Drone grave con movimiento lento de filtro.
  [55, 55.3].forEach((f, i) => {
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = f;
    lp.type = 'lowpass'; lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(170, 0);
    lp.frequency.linearRampToValueAtTime(470, dur * 0.78);
    lp.frequency.linearRampToValueAtTime(230, dur);
    g.gain.value = 0.052;
    o.connect(lp); lp.connect(g); g.connect(comp);
    o.start(0); o.stop(dur);
  });

  // Pad de tres voces (La menor).
  [110, 130.81, 164.81].forEach((f, i) => {
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    lp.type = 'lowpass'; lp.frequency.value = 950;
    g.gain.value = 0.03;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.055 + i * 0.017; lg.gain.value = 0.012;
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(lp); lp.connect(g); g.connect(comp);
    o.start(0); o.stop(dur); lfo.start(0); lfo.stop(dur);
  });

  // Latido: lento al principio, algo más vivo tras la definición. `project.beat` mueve las
  // dos fronteras — el video de dos minutos las necesita mucho más tarde.
  const beat = project.beat ?? { calm: 13, warm: 45.5 };
  for (let t = 1.0; t < dur - 1.2; ) {
    heartbeat(ctx, t, t < beat.calm ? 0.22 : t < beat.warm ? 0.30 : 0.34);
    t += t < beat.calm ? 2.0 : t < beat.warm ? 1.5 : 1.2;
  }

  project.cuts.forEach((t) => whoosh(ctx, t - 0.18, noise));
  project.accents.forEach((t, i) => bell(ctx, t, i));
  const rs = project.riser ?? { at: 42.6, dur: 2.9, gain: 0.10 };
  riser(ctx, rs.at, rs.dur, noise, rs.gain);

  return await ctx.startRendering();
}

/**
 * Energía por banda y por frame. Filtra el score ya renderizado en tres bandas
 * y mide RMS por ventana de frame → el visualizador es reproducible bit a bit.
 */
export async function analyzeSpectrum(buffer, fps, duration) {
  const bands = [
    { name: 'low',  type: 'lowpass',  freq: 220,  q: 0.7 },
    { name: 'mid',  type: 'bandpass', freq: 900,  q: 0.9 },
    { name: 'high', type: 'highpass', freq: 2600, q: 0.7 },
  ];
  const frames = Math.round(duration * fps);
  const out = { low: new Float32Array(frames), mid: new Float32Array(frames), high: new Float32Array(frames) };

  for (const b of bands) {
    const oc = new OfflineAudioContext(1, buffer.length, buffer.sampleRate);
    const src = oc.createBufferSource(); src.buffer = buffer;
    const f = oc.createBiquadFilter(); f.type = b.type; f.frequency.value = b.freq; f.Q.value = b.q;
    src.connect(f); f.connect(oc.destination); src.start(0);
    const filtered = await oc.startRendering();
    const d = filtered.getChannelData(0);
    const win = Math.floor(buffer.sampleRate / fps);
    let peak = 1e-6;
    for (let i = 0; i < frames; i++) {
      let sum = 0;
      const s0 = i * win, s1 = Math.min(s0 + win, d.length);
      for (let j = s0; j < s1; j++) sum += d[j] * d[j];
      const rms = Math.sqrt(sum / Math.max(1, s1 - s0));
      out[b.name][i] = rms;
      if (rms > peak) peak = rms;
    }
    // Normaliza y suaviza para que la cinta no tiemble.
    let prev = 0;
    for (let i = 0; i < frames; i++) {
      const v = Math.min(1, out[b.name][i] / peak);
      prev = prev * 0.72 + v * 0.28;
      out[b.name][i] = prev;
    }
  }
  return out;
}

/** Lee el espectro en un frame concreto (con recorte de rango). */
export function specAt(spectrum, frameIndex) {
  if (!spectrum) return { low: 0.35, mid: 0.25, high: 0.15 };
  const n = spectrum.low.length;
  const i = Math.max(0, Math.min(n - 1, frameIndex | 0));
  return { low: spectrum.low[i], mid: spectrum.mid[i], high: spectrum.high[i] };
}

/** AudioBuffer → WAV PCM 16 bits, para pasárselo a ffmpeg. */
export function bufferToWav(buffer) {
  const nCh = buffer.numberOfChannels, len = buffer.length;
  const out = new ArrayBuffer(44 + len * nCh * 2);
  const view = new DataView(out);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); view.setUint32(4, 36 + len * nCh * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, nCh, true); view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * nCh * 2, true); view.setUint16(32, nCh * 2, true);
  view.setUint16(34, 16, true); str(36, 'data'); view.setUint32(40, len * nCh * 2, true);
  const chans = [];
  for (let c = 0; c < nCh; c++) chans.push(buffer.getChannelData(c));
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < nCh; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      off += 2;
    }
  }
  return out;
}
