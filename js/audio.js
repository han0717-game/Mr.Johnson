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

    startContinuousBGM() {
        this.init();
        if (!this.ctx || this.isPlayingBGM) return;
        this.isPlayingBGM = true;

        // C 大調陽光綜藝街拍 City-Pop / Funk（122 BPM，徹底區隔《街友本色》E 小調暗巷藍調搖滾！）
        const bassLine = [
            130.81, 0, 196.00, 130.81,   // Cmaj7
            110.00, 0, 164.81, 110.00,   // Am7
            87.31, 0, 130.81, 87.31,     // Fmaj7
            98.00, 123.47, 146.83, 196.00 // G7 walk-up
        ];
        const chordStabs = {
            0: [261.63, 329.63, 392.00, 493.88],
            2: [261.63, 329.63, 392.00],
            4: [220.00, 261.63, 329.63, 392.00],
            6: [220.00, 261.63, 329.63],
            8: [174.61, 220.00, 261.63, 329.63],
            10: [174.61, 220.00, 261.63],
            12: [196.00, 246.94, 293.66, 349.23],
            14: [196.00, 246.94, 349.23]
        };

        const stepMs = 246; // ~122 BPM 8th-note groove
        this.bgmTimer = setInterval(() => {
            if (!this.ctx || this.ctx.state !== 'running') return;
            const now = this.ctx.currentTime;
            const s = this.bgmStep % 16;

            // Punchy light pop kick on 0, 4, 8, 12
            if (s % 4 === 0) {
                const kick = this.ctx.createOscillator();
                const kg = this.ctx.createGain();
                kick.type = 'sine';
                kick.frequency.setValueAtTime(145, now);
                kick.frequency.exponentialRampToValueAtTime(48, now + 0.11);
                kg.gain.setValueAtTime(0.32, now);
                kg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
                kick.connect(kg); kg.connect(this.bgmGain);
                kick.start(now); kick.stop(now + 0.14);
            }

            // Crisp clap/snare on 4, 12
            if (s === 4 || s === 12) {
                const sn = this.ctx.createBufferSource();
                sn.buffer = this.getNoiseBuffer(0.07);
                const bp = this.ctx.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.value = 2400;
                const sg = this.ctx.createGain();
                sg.gain.setValueAtTime(0.14, now);
                sg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
                sn.connect(bp); bp.connect(sg); sg.connect(this.bgmGain);
                sn.start(now);
            }

            // Sunny off-beat shaker / hi-hat
            if (s % 2 === 1) {
                const hat = this.ctx.createBufferSource();
                hat.buffer = this.getNoiseBuffer(0.035);
                const hp = this.ctx.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 6500;
                const hg = this.ctx.createGain();
                hg.gain.setValueAtTime(0.06, now);
                hg.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
                hat.connect(hp); hp.connect(hg); hg.connect(this.bgmGain);
                hat.start(now);
            }

            // Bouncy City-Pop Bass
            const bFreq = bassLine[s];
            if (bFreq > 0) {
                const osc = this.ctx.createOscillator();
                const flt = this.ctx.createBiquadFilter();
                const bg = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(bFreq, now);
                flt.type = 'lowpass';
                flt.frequency.setValueAtTime(980, now);
                flt.frequency.exponentialRampToValueAtTime(340, now + 0.19);
                bg.gain.setValueAtTime(0.24, now);
                bg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
                osc.connect(flt); flt.connect(bg); bg.connect(this.bgmGain);
                osc.start(now); osc.stop(now + 0.22);
            }

            // Bright electric-piano chord stabs
            const chord = chordStabs[s];
            if (chord) {
                const isAccent = s % 4 === 0;
                chord.forEach(freq => {
                    const ep = this.ctx.createOscillator();
                    const eg = this.ctx.createGain();
                    ep.type = 'sine';
                    ep.frequency.setValueAtTime(freq, now);
                    eg.gain.setValueAtTime(isAccent ? 0.065 : 0.04, now);
                    eg.gain.exponentialRampToValueAtTime(0.001, now + (isAccent ? 0.24 : 0.13));
                    ep.connect(eg); eg.connect(this.bgmGain);
                    ep.start(now); ep.stop(now + 0.26);
                });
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

    // 女生反感／怒氣飆升警告音
    playAngerSurge(angerPct = 50) {
        this.init();
        if (!this.ctx || !this.sfxGain) return;
        const now = this.ctx.currentTime;
        const ratio = Math.min(1, Math.max(0, angerPct / 100));

        // 低沉嫌棄反感蜂鳴
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(155 + ratio * 65, now);
        o.frequency.exponentialRampToValueAtTime(92, now + 0.24);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 620 + ratio * 450;
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        o.connect(lp);
        lp.connect(g);
        g.connect(this.sfxGain);
        o.start(now);
        o.stop(now + 0.26);

        // 怒氣青筋「💢」刺耳短促高音
        const st = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        st.type = 'square';
        st.frequency.setValueAtTime(520 + ratio * 260, now + 0.03);
        st.frequency.exponentialRampToValueAtTime(340, now + 0.14);
        sg.gain.setValueAtTime(0.08, now + 0.03);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        st.connect(sg);
        sg.connect(this.sfxGain);
        st.start(now + 0.03);
        st.stop(now + 0.16);
    }

    // 結局一：🚓 巡邏警車紅藍閃燈高低鳴笛＋哨音（被警察抓走）
    playPoliceSiren(target) {
        this.init();
        if (this.ctx && this.sfxGain) {
            const now = this.ctx.currentTime;
            // 警察逼逼哨音開場
            const whistle = this.ctx.createOscillator();
            const wg = this.ctx.createGain();
            whistle.type = 'triangle';
            whistle.frequency.setValueAtTime(2680, now);
            whistle.frequency.setValueAtTime(2820, now + 0.07);
            wg.gain.setValueAtTime(0.16, now);
            wg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            whistle.connect(wg);
            wg.connect(this.sfxGain);
            whistle.start(now);
            whistle.stop(now + 0.23);

            // 台灣警車雙音交替鳴笛 (Hi-Lo / Wail: 660Hz <-> 880Hz)
            const siren = this.ctx.createOscillator();
            const sg = this.ctx.createGain();
            siren.type = 'sawtooth';
            const flt = this.ctx.createBiquadFilter();
            flt.type = 'bandpass';
            flt.frequency.value = 900;
            flt.Q.value = 1.4;

            [660, 880, 660, 880, 650].forEach((freq, idx) => {
                const t = now + 0.16 + idx * 0.22;
                siren.frequency.setValueAtTime(freq, t);
                siren.frequency.linearRampToValueAtTime(idx % 2 === 0 ? 860 : 660, t + 0.20);
            });
            sg.gain.setValueAtTime(0.001, now + 0.15);
            sg.gain.linearRampToValueAtTime(0.22, now + 0.22);
            sg.gain.setValueAtTime(0.20, now + 0.98);
            sg.gain.exponentialRampToValueAtTime(0.001, now + 1.28);

            siren.connect(flt);
            flt.connect(sg);
            sg.connect(this.sfxGain);
            siren.start(now + 0.15);
            siren.stop(now + 1.30);
        }
        if (target && target.burnLines) {
            const line = this.drawLine(`burn-${target.id}`, target.burnLines);
            this.speakLine(line, target.id);
            return line;
        }
        return '';
    }

    // 結局二：📱 女生掏手機反拍快門「喀嚓」＋ 社群瘋狂推播炎上提示音（PO上網公審）
    playNetShameAlert(target) {
        this.init();
        if (this.ctx && this.sfxGain) {
            const now = this.ctx.currentTime;
            // 兩聲手機快門「喀嚓！喀嚓！」
            [0, 0.18].forEach((offset) => {
                const t = now + offset;
                const noise = this.ctx.createBufferSource();
                noise.buffer = this.getNoiseBuffer(0.06);
                const hp = this.ctx.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 2200;
                const ng = this.ctx.createGain();
                ng.gain.setValueAtTime(0.28, t);
                ng.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
                noise.connect(hp);
                hp.connect(ng);
                ng.connect(this.sfxGain);
                noise.start(t);
            });

            // Threads / Dcard 留言推播連環爆炸「叮叮叮叮！」
            [1174.66, 1567.98, 1318.51, 1760.0, 2093.0].forEach((freq, idx) => {
                const t = now + 0.34 + idx * 0.085;
                const o = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                o.type = 'sine';
                o.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(0.15, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
                o.connect(g);
                g.connect(this.sfxGain);
                o.start(t);
                o.stop(t + 0.15);
            });
        }
        if (target && target.burnLines) {
            const line = this.drawLine(`burn-${target.id}`, target.burnLines);
            this.speakLine(line, target.id);
            return line;
        }
        return '';
    }

    // 結局三：🎬 黑膠刮盤翻車 ＋ 強生無情收割流量收銀機叮鈴聲（淪為強生頻道素材）
    playFodderCut(target) {
        const line = this.playCringeExplosion(target);
        if (this.ctx && this.sfxGain) {
            const now = this.ctx.currentTime + 0.28;
            [987.77, 1318.51, 1975.53].forEach((f, idx) => {
                const t = now + idx * 0.055;
                const o = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                o.type = 'triangle';
                o.frequency.setValueAtTime(f, t);
                g.gain.setValueAtTime(0.15, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
                o.connect(g);
                g.connect(this.sfxGain);
                o.start(t);
                o.stop(t + 0.24);
            });
        }
        return line;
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
