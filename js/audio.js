/**
 * ============================================================================
 * 3. SYNTHESIZED CITY-POP / FUNK BGM + COMEDY SFX + SHUFFLE-BAG TTS
 * ============================================================================
 * 音樂風格：浮誇「淡水網紅實戰課」霓虹 Funk Synth-Bass 節奏，一進封面就持續播放、
 * 切場景不中斷。全程由 Web Audio 即時合成，無需任何外部 mp3 檔，離線也能玩。
 */
class BootcampAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.bgmGain = null;
        this.sfxGain = null;
        this.isPlayingBGM = false;
        this.bgmStep = 0;
        this.bgmTimer = null;
        this.muted = false;

        this.rainGain = null;
        this.auraOsc = null;
        this.auraLfo = null;
        this.auraGain = null;

        this.lineBags = {};
        this.cachedVoices = [];
        if ('speechSynthesis' in window) {
            this.cachedVoices = window.speechSynthesis.getVoices() || [];
            if (typeof window.speechSynthesis.addEventListener === 'function') {
                window.speechSynthesis.addEventListener('voiceschanged', () => {
                    this.cachedVoices = window.speechSynthesis.getVoices() || [];
                });
            }
        }
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.muted ? 0 : 1;
            this.masterGain.connect(this.ctx.destination);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.value = 0.34;
            this.bgmGain.connect(this.masterGain);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.9;
            this.sfxGain.connect(this.masterGain);

            if ('speechSynthesis' in window) window.speechSynthesis.getVoices();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }

    setMuted(muted) {
        this.muted = !!muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
        }
        if (this.muted && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
        return this.muted;
    }

    toggleMute() {
        return this.setMuted(!this.muted);
    }

    drawLine(group, pool) {
        if (!pool || !pool.length) return '';
        const state = this.lineBags[group] || (this.lineBags[group] = { bag: [], last: null });
        while (state.bag.length) {
            const item = state.bag.pop();
            if (pool.includes(item)) return (state.last = item);
        }
        const bag = pool.slice();
        for (let i = bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bag[i], bag[j]] = [bag[j], bag[i]];
        }
        if (bag.length > 1 && bag[bag.length - 1] === state.last) {
            [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
        }
        state.bag = bag;
        return (state.last = state.bag.pop());
    }

    startRainAmbience() {
        if (!this.ctx || this.rainGain) return;
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const out = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) out[i] = (Math.random() * 2 - 1) * 0.25;
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
        this.rainGain = this.ctx.createGain();
        this.rainGain.gain.value = 0.045;
        whiteNoise.connect(filter);
        filter.connect(this.rainGain);
        this.rainGain.connect(this.bgmGain);
        whiteNoise.start(0);
    }

    startContinuousBGM() {
        this.init();
        if (!this.ctx || this.isPlayingBGM) return;
        this.isPlayingBGM = true;

        // 明亮商圈輕快搖滾 Bass Riff（去掉暗巷雨聲底噪）
        const riffNotes = [
            { freq: 82.41, dur: 0.22, accent: true },
            { freq: 82.41, dur: 0.18, accent: false },
            { freq: 98.00, dur: 0.24, accent: true },
            { freq: 110.00, dur: 0.24, accent: true },
            { freq: 116.54, dur: 0.20, accent: true },
            { freq: 110.00, dur: 0.22, accent: false },
            { freq: 98.00, dur: 0.24, accent: true },
            { freq: 82.41, dur: 0.32, accent: true },
            { freq: 82.41, dur: 0.18, accent: false },
            { freq: 110.00, dur: 0.24, accent: true },
            { freq: 123.47, dur: 0.25, accent: true },
            { freq: 116.54, dur: 0.20, accent: true },
            { freq: 110.00, dur: 0.22, accent: false },
            { freq: 98.00, dur: 0.22, accent: true },
            { freq: 73.42, dur: 0.25, accent: true },
            { freq: 82.41, dur: 0.35, accent: true }
        ];

        const stepMs = 240;
        this.bgmTimer = setInterval(() => {
            if (!this.ctx || this.ctx.state !== 'running') return;
            const now = this.ctx.currentTime;
            const s = this.bgmStep % riffNotes.length;
            const note = riffNotes[s];

            // Kick on 0, 4, 8, 12
            if (s % 4 === 0) {
                const kick = this.ctx.createOscillator();
                const kg = this.ctx.createGain();
                kick.type = 'sine';
                kick.frequency.setValueAtTime(128, now);
                kick.frequency.exponentialRampToValueAtTime(38, now + 0.14);
                kg.gain.setValueAtTime(0.42, now);
                kg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
                kick.connect(kg);
                kg.connect(this.bgmGain);
                kick.start(now);
                kick.stop(now + 0.17);
            }

            // Snare on 4, 12
            if (s === 4 || s === 12) {
                const sn = this.ctx.createBufferSource();
                sn.buffer = this.getNoiseBuffer(0.09);
                const bp = this.ctx.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.value = 1800;
                const sg = this.ctx.createGain();
                sg.gain.setValueAtTime(0.18, now);
                sg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
                sn.connect(bp);
                bp.connect(sg);
                sg.connect(this.bgmGain);
                sn.start(now);
            }

            // Gritty bass/guitar riff
            const osc = this.ctx.createOscillator();
            const flt = this.ctx.createBiquadFilter();
            const bg = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(note.freq, now);
            flt.type = 'lowpass';
            flt.frequency.setValueAtTime(note.accent ? 680 : 420, now);
            flt.frequency.exponentialRampToValueAtTime(190, now + note.dur);
            bg.gain.setValueAtTime(note.accent ? 0.24 : 0.15, now);
            bg.gain.exponentialRampToValueAtTime(0.001, now + note.dur + 0.02);
            osc.connect(flt);
            flt.connect(bg);
            bg.connect(this.bgmGain);
            osc.start(now);
            osc.stop(now + note.dur + 0.04);

            // Power fifth harmony
            if (note.accent) {
                const fifth = this.ctx.createOscillator();
                const fg = this.ctx.createGain();
                fifth.type = 'triangle';
                fifth.frequency.setValueAtTime(note.freq * 1.5, now);
                fg.gain.setValueAtTime(0.09, now);
                fg.gain.exponentialRampToValueAtTime(0.001, now + note.dur);
                fifth.connect(fg);
                fg.connect(this.bgmGain);
                fifth.start(now);
                fifth.stop(now + note.dur + 0.02);
            }

            this.bgmStep++;
        }, stepMs);
    }

    getNoiseBuffer(seconds) {
        if (!this._noiseCache) this._noiseCache = {};
        const key = String(seconds);
        if (this._noiseCache[key]) return this._noiseCache[key];
        const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        this._noiseCache[key] = buf;
        return buf;
    }

    // 壓住講話時的「自信光波」升頻音效
    setTalkSound(active, tensionRatio = 0) {
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        if (active) {
            if (!this.auraOsc) {
                this.auraOsc = this.ctx.createOscillator();
                this.auraLfo = this.ctx.createOscillator();
                const lfoGain = this.ctx.createGain();
                this.auraGain = this.ctx.createGain();

                this.auraOsc.type = 'triangle';
                this.auraOsc.frequency.value = 180;
                this.auraLfo.type = 'sine';
                this.auraLfo.frequency.value = 8;
                lfoGain.gain.value = 14;
                this.auraGain.gain.value = 0.001;

                this.auraLfo.connect(lfoGain);
                lfoGain.connect(this.auraOsc.frequency);
                this.auraOsc.connect(this.auraGain);
                this.auraGain.connect(this.sfxGain);

                this.auraOsc.start(now);
                this.auraLfo.start(now);
            }
            const freq = 185 + tensionRatio * 340;
            this.auraOsc.frequency.setTargetAtTime(freq, now, 0.04);
            this.auraLfo.frequency.setTargetAtTime(6 + tensionRatio * 18, now, 0.04);
            this.auraGain.gain.setTargetAtTime(0.05 + tensionRatio * 0.075, now, 0.04);
        } else if (this.auraGain) {
            this.auraGain.gain.setTargetAtTime(0.0001, now, 0.05);
            try {
                const o = this.auraOsc;
                const l = this.auraLfo;
                const g = this.auraGain;
                this.auraOsc = this.auraLfo = this.auraGain = null;
                setTimeout(() => {
                    try { o.stop(); l.stop(); g.disconnect(); } catch (e) { }
                }, 120);
            } catch (e) { }
        }
    }

    // 古龍水「嘶！」或選單點擊閃亮音
    playSprayClick() {
        this.init();
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(0.11);
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(3200, now);
        bp.Q.value = 2.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        src.connect(bp);
        bp.connect(g);
        g.connect(this.sfxGain);
        src.start(now);

        // Bright sparkle ding
        const d = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        d.type = 'sine';
        d.frequency.setValueAtTime(1046.5, now);
        d.frequency.exponentialRampToValueAtTime(1567.98, now + 0.08);
        dg.gain.setValueAtTime(0.1, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        d.connect(dg);
        dg.connect(this.sfxGain);
        d.start(now);
        d.stop(now + 0.19);
    }

    // 劇情特寫轉折：「WHOA! 怎麼是這群怪人！」
    playRevealSting() {
        this.init();
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        // Dramatic brass-ish power chord + slide whistle pop
        [174.61, 207.65, 261.63, 349.23].forEach((f, i) => {
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
            o.frequency.setValueAtTime(f, now);
            o.frequency.exponentialRampToValueAtTime(f * 0.94, now + 0.5);
            g.gain.setValueAtTime(0.11, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            o.connect(g);
            g.connect(this.sfxGain);
            o.start(now);
            o.stop(now + 0.56);
        });
        const pop = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        pop.type = 'sine';
        pop.frequency.setValueAtTime(320, now);
        pop.frequency.exponentialRampToValueAtTime(980, now + 0.14);
        pg.gain.setValueAtTime(0.18, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        pop.connect(pg);
        pg.connect(this.sfxGain);
        pop.start(now);
        pop.stop(now + 0.23);
    }

    // 冷場警告：尷尬烏鴉/低音嘟聲
    playAwkwardWarning() {
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(140, now);
        o.frequency.exponentialRampToValueAtTime(88, now + 0.22);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 500;
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        o.start(now);
        o.stop(now + 0.25);
    }

    // 過癮連擊（意外聊得來）：清脆閃音
    playJoyChime() {
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((f, idx) => {
            const t = now + idx * 0.055;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(0.13, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            o.connect(g);
            g.connect(this.sfxGain);
            o.start(t);
            o.stop(t + 0.24);
        });
    }

    // 社死爆炸：刮盤 + 警告蜂鳴 + 角色語音台詞
    playCringeExplosion(target) {
        this.init();
        if (this.ctx && this.sfxGain) {
            const now = this.ctx.currentTime;
            // Record scratch sweep
            const s = this.ctx.createOscillator();
            const sg = this.ctx.createGain();
            s.type = 'sawtooth';
            s.frequency.setValueAtTime(620, now);
            s.frequency.exponentialRampToValueAtTime(72, now + 0.26);
            sg.gain.setValueAtTime(0.28, now);
            sg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            s.connect(sg);
            sg.connect(this.sfxGain);
            s.start(now);
            s.stop(now + 0.3);

            // Comic buzzer
            const b = this.ctx.createOscillator();
            const bg = this.ctx.createGain();
            b.type = 'square';
            b.frequency.setValueAtTime(155, now + 0.04);
            b.frequency.setValueAtTime(118, now + 0.14);
            bg.gain.setValueAtTime(0.14, now + 0.04);
            bg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            b.connect(bg);
            bg.connect(this.sfxGain);
            b.start(now + 0.04);
            b.stop(now + 0.34);
        }

        const line = this.drawLine(`burn-${target.id}`, target.burnLines);
        this.speakLine(line, target.id);
        return line;
    }

    speakLine(text, targetId) {
        if (this.muted || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const clean = text.replace(/[「」（）♪—]/g, '');
            const u = new SpeechSynthesisUtterance(clean);
            const voices = this.cachedVoices.length ? this.cachedVoices : window.speechSynthesis.getVoices();
            const tw = voices.find(v => /^zh[-_](TW|Hant)/i.test(v.lang)) || voices.find(v => /^zh/i.test(v.lang));
            if (tw) u.voice = tw;
            u.lang = tw ? tw.lang : 'zh-TW';
            u.rate = targetId === 'pigeon_king' ? 1.55 : 1.32;
            u.pitch = targetId === 'plaid_otaku' ? 1.08 : (targetId === 'pigeon_king' ? 1.8 : 0.72);
            u.volume = 0.9;
            window.speechSynthesis.speak(u);
        } catch (e) { }
    }

    pickStudentLine(target) {
        return this.drawLine(`stu-${target.id}`, target.studentLines);
    }

    pickJoyLine(target) {
        return this.drawLine(`joy-${target.id}`, target.joyLines);
    }

    pickJohnsonTip() {
        return this.drawLine('johnson-tip', JOHNSON_TIPS);
    }

    pickJohnsonTaunt() {
        return this.drawLine('johnson-taunt', JOHNSON_BURN_TAUNTS);
    }

    pickJohnsonSuccess() {
        return this.drawLine('johnson-ok', JOHNSON_SUCCESS_LINES);
    }

    pickCameraLine(mode = 'idle') {
        const map = { idle: CAMERAMAN_IDLE, talk: CAMERAMAN_TALK, burn: CAMERAMAN_BURN, ok: CAMERAMAN_OK };
        return this.drawLine(`cam-${mode}`, map[mode] || CAMERAMAN_IDLE);
    }

    pickPasserbyReply(passerby, ok = true) {
        return this.drawLine(`pb-${passerby.id}-${ok ? 'ok' : 'pass'}`, ok ? passerby.okLines : passerby.passLines);
    }

    playSuccessDing() {
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            const t = now + i * 0.05;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(0.14, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
            o.connect(g);
            g.connect(this.sfxGain);
            o.start(t);
            o.stop(t + 0.26);
        });
    }
}

const audioEngine = new BootcampAudioEngine();
