/**
 * WebAudio Sound Engine:
 * - Plays pre-rendered Neural TTS voice MP3s with live AnalyserNode amplitude (for 3D lip-sync!)
 * - Synthesizes ultra-juicy procedural toy-box sound effects (boings, xylophone climbs,
 *   slide whistles, bonks, comedy protests, harp heal fanfares, sparkle pops)
 * - Gentle toggleable background marimba toy-box lullaby
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.voiceGain = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.analyser = null;
    this.freqData = null;

    this.buffers = new Map();
    this.loadingPromises = new Map();
    this.currentVoiceSource = null;
    this.currentVoiceDoneCallback = null;
    this.isSpeaking = false;

    this.musicEnabled = true;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.95;
      this.masterGain.connect(this.ctx.destination);

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = 1.05;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.55;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.voiceGain.connect(this.analyser);
      this.analyser.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.62;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.13 : 0.0;
      this.musicGain.connect(this.masterGain);

      this.startBackgroundMusic();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.13 : 0.0, this.ctx.currentTime, 0.12);
    }
  }

  /**
   * Returns 0..1 live voice mouth-open amplitude for 3D character lip-sync!
   */
  getVoiceAmplitude() {
    if (!this.isSpeaking || !this.analyser || !this.freqData) return 0;
    this.analyser.getByteTimeDomainData(this.freqData);
    let sum = 0;
    for (let i = 0; i < this.freqData.length; i++) {
      const v = (this.freqData[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / this.freqData.length);
    return Math.min(1, rms * 5.2);
  }

  async loadClip(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    if (this.loadingPromises.has(key)) return this.loadingPromises.get(key);

    const p = (async () => {
      try {
        const res = await fetch(`./audio/${key}.mp3`);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        if (!this.ctx) this.unlock();
        const buf = await this.ctx.decodeAudioData(arr);
        this.buffers.set(key, buf);
        return buf;
      } catch (err) {
        console.warn('Audio load skip:', key, err);
        return null;
      } finally {
        this.loadingPromises.delete(key);
      }
    })();

    this.loadingPromises.set(key, p);
    return p;
  }

  preloadCharacter(charId) {
    const keys = [
      `${charId}_intro`,
      `${charId}_ouch`,
      `${charId}_protest1`,
      `${charId}_protest2`,
      `${charId}_protest3`,
      `${charId}_remind`,
      `${charId}_heal`,
    ];
    keys.forEach((k) => this.loadClip(k));
  }

  preloadNarrator() {
    ['narrator_welcome', 'narrator_next', 'narrator_great', 'narrator_all_done'].forEach((k) =>
      this.loadClip(k)
    );
  }

  stopVoice() {
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.onended = null;
        this.currentVoiceSource.stop();
      } catch {}
      this.currentVoiceSource = null;
    }
    this.isSpeaking = false;
    this.currentVoiceDoneCallback = null;
    if (this.musicGain && this.ctx && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(0.13, this.ctx.currentTime, 0.2);
    }
  }

  async playVoice(key, onEnded = null) {
    this.unlock();
    this.stopVoice();

    const buf = await this.loadClip(key);
    if (!buf || !this.ctx) {
      if (onEnded) onEnded();
      return;
    }

    // Duck background music softly while a character speaks
    if (this.musicGain && this.musicEnabled) {
      this.musicGain.gain.setTargetAtTime(0.05, this.ctx.currentTime, 0.08);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.voiceGain);
    this.currentVoiceSource = src;
    this.isSpeaking = true;
    this.currentVoiceDoneCallback = onEnded;

    src.onended = () => {
      if (this.currentVoiceSource === src) {
        this.currentVoiceSource = null;
        this.isSpeaking = false;
        if (this.musicGain && this.ctx && this.musicEnabled) {
          this.musicGain.gain.setTargetAtTime(0.13, this.ctx.currentTime, 0.25);
        }
        if (onEnded) onEnded();
      }
    };
    src.start();
  }

  /* =========================================================
     GENTLE TOY-BOX MARIMBA BACKGROUND MELODY
     ========================================================= */
  startBackgroundMusic() {
    if (this.musicTimer) return;
    // Soft C-major / pentatonic lullaby marimba groove (never frantic!)
    const notes = [
      523.25, 0, 659.25, 0, 783.99, 659.25, 587.33, 0,
      440.0, 0, 523.25, 0, 659.25, 523.25, 392.0, 0,
      523.25, 0, 783.99, 0, 880.0, 783.99, 659.25, 0,
      587.33, 0, 659.25, 587.33, 523.25, 0, 0, 0,
    ];
    const bass = [261.63, 0, 0, 0, 196.0, 0, 0, 0, 220.0, 0, 0, 0, 196.0, 0, 0, 0];

    this.musicTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.musicEnabled) return;
      const t = this.ctx.currentTime;
      const n = notes[this.musicStep % notes.length];
      const b = bass[this.musicStep % bass.length];
      if (n > 0) this._marimbaNote(n, t, 0.28, 0.55, this.musicGain);
      if (b > 0) this._marimbaNote(b, t, 0.45, 0.4, this.musicGain);
      this.musicStep++;
    }, 340);
  }

  _marimbaNote(freq, startTime, dur, vol, dest) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.exponentialRampToValueAtTime(vol, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  /* =========================================================
     JUICY PROCEDURAL TOY-BOX SFX
     ========================================================= */
  playBoing(bounceIndex = 0) {
    this.unlock();
    const t = this.ctx.currentTime;
    const base = 155 + bounceIndex * 38;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base * 0.72, t);
    osc.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.14);
    osc.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.38);

    lfo.frequency.value = 18;
    lfoGain.gain.value = 16;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.55, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.44);
    lfo.stop(t + 0.44);
  }

  playClimbStep(step = 0) {
    this.unlock();
    const scale = [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 783.99];
    const freq = scale[step % scale.length];
    const t = this.ctx.currentTime;
    this._marimbaNote(freq, t, 0.22, 0.75, this.sfxGain);
    this._marimbaNote(freq * 2, t, 0.1, 0.25, this.sfxGain);
  }

  playTumble() {
    this.unlock();
    const t = this.ctx.currentTime;
    // Cartoon slide whistle up-then-down!
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(980, t + 0.16);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.68);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.75);
  }

  playBonk() {
    this.unlock();
    const t = this.ctx.currentTime;
    // Soft hollow comic bonk
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.18);
    g.gain.setValueAtTime(0.65, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.24);

    // Silly rubber-ducky squeak + dizzy star twinkles
    const sq = this.ctx.createOscillator();
    const sqG = this.ctx.createGain();
    sq.type = 'triangle';
    sq.frequency.setValueAtTime(780, t + 0.06);
    sq.frequency.exponentialRampToValueAtTime(1250, t + 0.14);
    sq.frequency.exponentialRampToValueAtTime(620, t + 0.24);
    sqG.gain.setValueAtTime(0.001, t + 0.06);
    sqG.gain.linearRampToValueAtTime(0.28, t + 0.08);
    sqG.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    sq.connect(sqG);
    sqG.connect(this.sfxGain);
    sq.start(t + 0.06);
    sq.stop(t + 0.28);

    // Orbiting stars twinkle
    [1046.5, 1318.5, 1567.98].forEach((f, i) => {
      this._marimbaNote(f, t + 0.16 + i * 0.09, 0.22, 0.24, this.sfxGain);
    });
  }

  playHoverNote(index = 0) {
    this.unlock();
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];
    const t = this.ctx.currentTime;
    this._marimbaNote(pentatonic[index % pentatonic.length], t, 0.18, 0.35, this.sfxGain);
  }

  playLaunch() {
    this.unlock();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  playWrongReject(protestStyle = 'flail_jump') {
    this.unlock();
    const t = this.ctx.currentTime;

    // Goofy cartoon spring-bounce rejection (funny, NOT a harsh error buzzer!)
    const boing = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boing.type = 'sawtooth';
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    boing.frequency.setValueAtTime(420, t);
    boing.frequency.linearRampToValueAtTime(240, t + 0.15);
    boing.frequency.linearRampToValueAtTime(310, t + 0.25);
    boing.frequency.linearRampToValueAtTime(165, t + 0.45);
    bg.gain.setValueAtTime(0.28, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

    boing.connect(filter);
    filter.connect(bg);
    bg.connect(this.sfxGain);
    boing.start(t);
    boing.stop(t + 0.5);

    // Character-specific comic flourish!
    if (protestStyle === 'electric_puff') {
      // Cute rapid electric zaps
      [0, 0.07, 0.14].forEach((offset) => {
        const z = this.ctx.createOscillator();
        const zg = this.ctx.createGain();
        z.type = 'square';
        z.frequency.setValueAtTime(1400, t + offset);
        z.frequency.exponentialRampToValueAtTime(520, t + offset + 0.055);
        zg.gain.setValueAtTime(0.16, t + offset);
        zg.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.06);
        z.connect(zg);
        zg.connect(this.sfxGain);
        z.start(t + offset);
        z.stop(t + offset + 0.07);
      });
    } else if (protestStyle === 'royal_snowstorm') {
      // Sparkling frosty chime cascade
      [1760, 1568, 1397, 1175].forEach((f, i) => {
        this._marimbaNote(f, t + i * 0.05, 0.25, 0.28, this.sfxGain);
      });
    } else if (protestStyle === 'red_alert_wings') {
      // Playful Star Command beep-beep!
      [0, 0.14].forEach((offset) => {
        const a = this.ctx.createOscillator();
        const ag = this.ctx.createGain();
        a.type = 'triangle';
        a.frequency.setValueAtTime(880, t + offset);
        a.frequency.linearRampToValueAtTime(1180, t + offset + 0.1);
        ag.gain.setValueAtTime(0.24, t + offset);
        ag.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.11);
        a.connect(ag);
        ag.connect(this.sfxGain);
        a.start(t + offset);
        a.stop(t + offset + 0.12);
      });
    }
  }

  playHealFanfare() {
    this.unlock();
    const t = this.ctx.currentTime;

    // 1. Juicy tactile bandaid SLAP-POP!
    const pop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(220, t);
    pop.frequency.exponentialRampToValueAtTime(640, t + 0.08);
    pg.gain.setValueAtTime(0.6, t);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    pop.connect(pg);
    pg.connect(this.sfxGain);
    pop.start(t);
    pop.stop(t + 0.12);

    // 2. Sparkling ascending harp/marimba celebration arpeggio!
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    chord.forEach((f, i) => {
      this._marimbaNote(f, t + 0.07 + i * 0.055, 0.45, 0.42, this.sfxGain);
    });
  }

  playSparklePop(xNorm = 0.5) {
    this.unlock();
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    const idx = Math.floor(Math.max(0, Math.min(0.99, xNorm)) * scale.length);
    const t = this.ctx.currentTime;
    this._marimbaNote(scale[idx], t, 0.24, 0.36, this.sfxGain);
  }

  playGiggleSquish() {
    this.unlock();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.18);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }
}
