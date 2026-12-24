// ----------------------------------------------------------------------------
// SCENE E: MAIN GAMEPLAY SCENE（街頭搭訕翻車喜劇實錄：全程無好感度 × 尷尬爆表 × 勸導／迷因／NG精華）
// 左後：虛構講師 Mr.Johnson雙手抱胸督軍｜右後：助教 REC 錄影｜前景：直男學員 vs 6 位路人女生
// ----------------------------------------------------------------------------
class PlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PlayScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;
        const student = GAME_STATE.selectedTarget || WEIRD_TARGETS[0];
        this.student = student;
        this.cameras.main.fadeIn(280, 224, 242, 254);

        // 本輪翻車喜劇紀錄（全程無好感度！只有三大搞笑社死結局與節目熱度！）
        this.encounterIdx = 0;
        this.totalEncounters = ENCOUNTER_TOTAL;
        this.score = 0;         // 綜藝節目組累計的「搞笑熱度（觀看數）」
        this.policeCount = 0;   // 🚓 被巡邏員警禮貌勸導次數
        this.shameCount = 0;    // 📱 被路人拍成搞笑迷因次數
        this.fodderCount = 0;   // 🎬 榮登導師頻道 NG 精華次數
        this.storyLogs = [];    // 紀錄每位女生吐槽後觸發的搞笑結局標題
        this.isGameOver = false;
        this.policeStrobeEvent = null;

        // 隨機抽出本輪依序遇到的 5 位路人女生（不重複）
        this.girlQueue = XIMENDING_GIRLS.slice();
        for (let i = this.girlQueue.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.girlQueue[i], this.girlQueue[j]] = [this.girlQueue[j], this.girlQueue[i]];
        }
        this.girlQueue = this.girlQueue.slice(0, this.totalEncounters);

        this.currentGirl = null;
        this.currentStory = null;
        this.currentNode = null;
        this.girlMood = 'idle';
        this.anger = student.startAnger || 24;
        this.rawAnger = this.anger;
        this.roundHeat = 0;
        this.uiPhase = 'idle';
        this.typeTimer = null;

        // 1. 西門町徒步區真實場景背景
        addArtImage(this, 'bg-play', 0);

        // 2. 全身多人物實戰舞台（Mr.Johnson + 攝影助教 + 魯蛇學員 + 漂亮女生）
        this.createLiveStage(student);

        // 粒子與三大慘劇視覺特效（冷汗、怒火火星、紅藍警車閃燈、手機反拍白閃光）
        this.sweatDrops = this.add.particles(148, 390, 'fx-sweat', {
            speedX: { min: -55, max: 65 }, speedY: { min: -115, max: -35 },
            gravityY: 230, scale: { start: 0.78, end: 0.2 }, alpha: { start: 0.95, end: 0 },
            lifespan: 680, emitting: false
        }).setDepth(26);

        this.angerSparks = this.add.particles(374, 360, 'fx-spark', {
            speedX: { min: -110, max: 110 }, speedY: { min: -140, max: -20 },
            scale: { start: 0.72, end: 0 }, alpha: { start: 1, end: 0 },
            tint: [0xef4444, 0xf97316, 0xdc2626],
            lifespan: 680, emitting: false, blendMode: ADD
        }).setDepth(26);

        addDaylightMotes(this, { density: 0.75 });
        addFilmFinish(this, { vignette: 0.06, grain: 0.025 });
        drawViewfinderCorners(this, 10, 192, W - 20, 374, { len: 18, color: 0xffffff, alpha: 0.75, depth: 9 });

        // 警車紅藍雙色交替爆閃燈遮罩（police_arrest 專用）
        this.policeRedLight = this.add.rectangle(W * 0.25, H / 2, W * 0.52, H, 0xff1744, 1)
            .setBlendMode(ADD).setAlpha(0).setDepth(43);
        this.policeBlueLight = this.add.rectangle(W * 0.75, H / 2, W * 0.52, H, 0x2563eb, 1)
            .setBlendMode(ADD).setAlpha(0).setDepth(43);

        // 手機反拍快門白閃光 ＆ 怒氣紅框暗角
        this.shutterFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 1).setAlpha(0).setDepth(46);
        this.damageFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xdc2626, 1).setAlpha(0).setDepth(45);
        this.redVignette = this.add.image(W / 2, H / 2, 'fx-vignette-red').setDisplaySize(W, H).setAlpha(0).setDepth(44);

        // 3. 頂部 HUD（完全移除女生好感度！改為單一醒目「💢 女生爆炸值」＋ 三大慘劇計數 ＋ Mr.Johnson收割流量）
        this.createHUD(W, student);
        this.createCoachAndCameraStrips(W);

        // 4. 下半部互動對話與問話選項容器（y = 570..948）
        this.deckContainer = this.add.container(0, 0).setDepth(30);

        // 鍵盤快捷鍵支援（數字鍵 1 / 2 / 3 選問話，空白鍵／Enter 推進對話）
        const onKeyDown = (e) => {
            if (this.isGameOver) return;
            if (this.uiPhase === 'asking' && this.activeChoices) {
                if (e.key === '1' && this.activeChoices[0]) { e.preventDefault(); this.onPickChoice(this.activeChoices[0]); }
                else if (e.key === '2' && this.activeChoices[1]) { e.preventDefault(); this.onPickChoice(this.activeChoices[1]); }
                else if (e.key === '3' && this.activeChoices[2]) { e.preventDefault(); this.onPickChoice(this.activeChoices[2]); }
            } else if ((e.code === 'Space' || e.code === 'Enter') && this.advanceHandler) {
                e.preventDefault();
                this.advanceHandler();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', onKeyDown);
            if (this.typeTimer) this.typeTimer.remove();
            this.stopPoliceStrobe();
            audioEngine.setTalkSound(false);
        });

        // REC 錄影秒數計時器
        this.elapsedSec = 0;
        this.time.addEvent({
            delay: 1000, loop: true,
            callback: () => {
                this.elapsedSec++;
                const m = String(Math.floor(this.elapsedSec / 60)).padStart(2, '0');
                const s = String(this.elapsedSec % 60).padStart(2, '0');
                if (this.recTimeTxt && this.recTimeTxt.active) this.recTimeTxt.setText(`REC ${m}:${s}`);
            }
        });

        // 開啟第 1 位西門町漂亮女生的翻車實戰！
        this.startNextEncounter(false);
    }

    createLiveStage(student) {
        const footOrigin = FULL_SIZE.footY / FULL_SIZE.h;

        // 1. 左後場邊：虛構講師 Mr.Johnson（雙手抱胸漫畫立繪）
        this.johnsonBaseX = 56;
        this.johnsonBaseY = 532;
        this.johnsonCoachRef = ComicSprites.johnsonKey(this, 'coach');
        this.johnsonFacepalmRef = ComicSprites.johnsonKey(this, 'facepalm');
        this.johnsonBaseScale = ComicSprites.scaleForHeight(this, this.johnsonCoachRef.key, this.johnsonCoachRef.isReal, 192);
        this.johnsonFacepalmScale = ComicSprites.scaleForHeight(this, this.johnsonFacepalmRef.key, this.johnsonFacepalmRef.isReal, 192);
        this.johnsonShadow = this.add.ellipse(this.johnsonBaseX, this.johnsonBaseY, 68, 13, 0x0f172a, 0.32).setDepth(1.9);
        this.johnsonSpr = this.add.image(this.johnsonBaseX, this.johnsonBaseY, this.johnsonCoachRef.key)
            .setOrigin(0.5, this.johnsonCoachRef.isReal ? 1 : footOrigin)
            .setScale(this.johnsonBaseScale).setDepth(2.2);
        this.tweens.add({
            targets: this.johnsonSpr, scaleY: this.johnsonBaseScale * 1.016,
            duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 2. 右後場邊：漫畫風助教攝影師拿毛茸麥克風錄影中
        this.camBaseX = 482;
        this.camBaseY = 536;
        const ck = ComicSprites.cameramanKey(this);
        const camScale = ComicSprites.scaleForHeight(this, ck.key, ck.isReal, 194);
        this.add.ellipse(this.camBaseX, this.camBaseY, 68, 13, 0x0f172a, 0.34).setDepth(1.9);
        this.camSpr = this.add.image(this.camBaseX, this.camBaseY, ck.key)
            .setOrigin(0.5, ck.isReal ? 1 : footOrigin).setScale(camScale).setDepth(2.2);
        this.tweens.add({
            targets: this.camSpr, scaleY: camScale * 1.015,
            duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.camBeam = this.add.image(this.camBaseX - 38, this.camBaseY - 132, 'fx-cam-beam')
            .setOrigin(0, 0.5).setRotation(2.94).setDisplaySize(240, 110).setAlpha(0.22).setDepth(2.0);
        this.tweens.add({
            targets: this.camBeam, alpha: 0.11, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 3. 前景左中：你扮演的母胎單身魯蛇學員
        this.stuBaseX = 148;
        this.stuBaseY = 558;
        this.stuRef = ComicSprites.studentKey(this, student.id, 'idle');
        const stuDispH = ComicSprites.targetHeight(student.id, 224);
        this.stuBaseScale = ComicSprites.scaleForHeight(this, this.stuRef.key, this.stuRef.isReal, stuDispH);
        this.add.ellipse(this.stuBaseX, this.stuBaseY, 82, 16, 0x0f172a, 0.42).setDepth(3.0);
        this.stuSpr = this.add.image(this.stuBaseX, this.stuBaseY, this.stuRef.key)
            .setOrigin(0.5, this.stuRef.isReal ? 1 : footOrigin)
            .setScale(this.stuBaseScale).setDepth(3.5);
        addTagLabel(this, this.stuBaseX, this.stuBaseY + 2, `你：${student.shortName}`, {
            fontSize: '10.5px', fill: 0xffd60a, color: '#0f172a', padX: 8, padY: 1, depth: 5
        });

        // 4. 前景右中：西門町漂亮女生（高精細立繪 + 怒火警戒紅暈 + 頭頂嫌棄／爆炸狀態膠囊）
        this.girlStandX = 374;
        this.girlBaseY = 560;
        this.girlShadow = this.add.ellipse(this.girlStandX, this.girlBaseY, 82, 16, 0x0f172a, 0.4).setDepth(3.0);
        this.girlHalo = this.add.image(this.girlStandX, this.girlBaseY - 118, glowKey(this, 0xdc2626))
            .setBlendMode(ADD).setScale(1.5).setAlpha(0.10).setDepth(2.9);

        const firstGirl = this.girlQueue[0];
        const gk = ComicSprites.girlKey(this, firstGirl.id, 'idle');
        const gScale = ComicSprites.scaleForHeight(this, gk.key, gk.isReal, 232);
        this.girlSpr = this.add.image(this.girlStandX, this.girlBaseY, gk.key)
            .setOrigin(0.5, gk.isReal ? 1 : footOrigin)
            .setScale(gScale).setDepth(3.6);

        this.girlNameTag = addTagLabel(this, this.girlStandX, this.girlBaseY + 2, firstGirl.fullTitle, {
            fontSize: '10.5px', fill: 0xe11d48, color: '#ffffff', padX: 8, padY: 1, depth: 5
        });

        // 女生頭頂即時嫌棄／怒火狀態徽章
        this.moodBadge = addTagLabel(this, this.girlStandX, 308, '🤨 冷眼防備', {
            fontSize: '11px', fill: 0xf1f5f9, color: '#0f172a', padX: 9, padY: 2, depth: 12
        });
    }

    createHUD(W, student) {
        const top = 40;
        drawComicPanel(this, 10, top, W - 20, 94, {
            fill: PAPER, alpha: 0.97, accent: 0xdc2626, accentAlpha: 0.9, shadow: 5, depth: 20
        });

        // 左欄：搭話對象進度 ＋ 三大搞笑下場即時統計（勸導 / 迷因 / NG）
        this.add.text(22, top + 10, '🎯 街頭翻車喜劇實錄', {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#475569'
        }).setDepth(21);
        this.progressTxt = this.add.text(22, top + 26, `第 1/${this.totalEncounters} 位`, {
            fontFamily: FONT_UI, fontSize: '21px', fontStyle: '900', color: '#dc2626'
        }).setDepth(21);
        this.fatesTxt = this.add.text(22, top + 63, '🚓勸導0 ｜ 📱迷因0 ｜ 🎬NG片0', {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#1e293b'
        }).setDepth(21);

        // 中欄：單一醒目「💢 女生尷尬爆炸值 (滿 100% 社死爆發)」計量表
        const barX = 188, barW = 184;
        this.meterMaxW = barW - 4;

        this.add.text(barX, top + 11, '💢 尷尬爆炸值 (滿百觸發)', {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#b91c1c'
        }).setDepth(21);
        this.angerPctTxt = this.add.text(barX + barW, top + 10, '24%', {
            fontFamily: FONT_NUM, fontSize: '13px', fontStyle: '800', color: '#dc2626'
        }).setOrigin(1, 0).setDepth(21);

        this.add.rectangle(barX, top + 40, barW, 18, 0xfee2e2, 1)
            .setOrigin(0, 0.5).setStrokeStyle(2.6, 0x0f172a).setDepth(21);
        this.angerFill = this.add.rectangle(barX + 2, top + 40, 40, 13, 0xf59e0b, 1)
            .setOrigin(0, 0.5).setDepth(22);

        this.angerStatusTxt = this.add.text(barX + barW / 2, top + 66, '😒 全程反感・隨時吐槽拒絕', {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#991b1b',
            backgroundColor: '#fef2f2', padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(21);

        // 右欄：綜藝剪輯累計的「🔥 節目熱度」
        this.add.text(W - 22, top + 10, `🔥 節目熱度 (x${student.scoreMultiplier.toFixed(1)})`, {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#475569'
        }).setOrigin(1, 0).setDepth(21);
        this.scoreTxt = this.add.text(W - 22, top + 28, '0', {
            fontFamily: FONT_NUM, fontSize: '25px', fontStyle: '800', color: '#e11d48', stroke: '#0f172a', strokeThickness: 2
        }).setOrigin(1, 0).setDepth(21);
        this.add.text(W - 22, top + 65, student.quirkTag || '', {
            fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: '900', color: '#0f172a',
            backgroundColor: student.badgeColor, padding: { x: 5, y: 1 }
        }).setOrigin(1, 0).setDepth(21);
    }

    createCoachAndCameraStrips(W) {
        const y = 164;
        // 左條：Mr.Johnson 耳機瞎指揮
        drawComicPanel(this, 10, y - 22, 286, 44, {
            fill: 0xfef9c3, alpha: 0.98, shadow: 4, border: 2.5, accent: 0x0f172a, accentAlpha: 0.2, depth: 20
        });
        const avKey = ComicSprites.hasValidTex(this, 'img-avatar-johnson') ? 'img-avatar-johnson' : 'avatar-johnson';
        const avSrc = this.textures.get(avKey).getSourceImage();
        const avScale = 34 / Math.max(1, (avSrc && avSrc.width) ? avSrc.width : 128);
        this.add.rectangle(32, y, 36, 36, 0xffffff, 1).setStrokeStyle(2.5, 0x0f172a).setDepth(21);
        this.add.image(32, y, avKey).setScale(avScale).setDepth(22);
        this.coachTxt = this.add.text(55, y, '', {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#0f172a', lineSpacing: 2
        }).setOrigin(0, 0.5).setDepth(22);

        // 右條：攝影師 REC 節目側錄
        drawComicPanel(this, 304, y - 22, W - 314, 44, {
            fill: PAPER, alpha: 0.98, shadow: 4, border: 2.5, accent: 0xe11d48, accentAlpha: 0.85, depth: 20
        });
        const camAvKey = ComicSprites.hasValidTex(this, 'img-avatar-cameraman') ? 'img-avatar-cameraman' : 'avatar-cameraman';
        const camAvSrc = this.textures.get(camAvKey).getSourceImage();
        const camAvScale = 34 / Math.max(1, (camAvSrc && camAvSrc.width) ? camAvSrc.width : 128);
        this.add.rectangle(326, y, 36, 36, 0xffffff, 1).setStrokeStyle(2.5, 0x0f172a).setDepth(21);
        this.add.image(326, y, camAvKey).setScale(camAvScale).setDepth(22);
        this.recDot = this.add.circle(350, y - 10, 4, 0xe11d48, 1).setDepth(23);
        this.tweens.add({ targets: this.recDot, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
        this.recTimeTxt = this.add.text(359, y - 10, 'REC 00:00', {
            fontFamily: FONT_NUM, fontSize: '10px', fontStyle: '800', color: '#e11d48'
        }).setOrigin(0, 0.5).setDepth(22);
        this.camTxt = this.add.text(348, y + 9, audioEngine.pickCameraLine('idle'), {
            fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: 'bold', color: '#0f172a'
        }).setOrigin(0, 0.5).setDepth(22);
    }

    setCoachLine(str) {
        this.coachTxt.setText(wrapCJK(str, `900 10.8px ${FONT_UI}`, 232));
    }

    setCamLine(str) {
        this.camTxt.setText(wrapCJK(str.replace(/^REC\s*/, ''), `bold 10.5px ${FONT_UI}`, 174));
    }

    updateMeters(animate = true) {
        this.anger = Phaser.Math.Clamp(Math.round(this.anger), 0, 100);
        const targetAngerW = Math.max(4, (this.anger / 100) * this.meterMaxW);

        const angerLabel = (this.rawAnger && this.rawAnger > 100)
            ? `100% (破表${this.rawAnger}%)`
            : `${this.anger}%`;
        this.angerPctTxt.setText(angerLabel);
        const fillCol = this.anger >= 80 ? 0xdc2626 : (this.anger >= 48 ? 0xea580c : 0xf59e0b);
        this.angerFill.setFillStyle(fillCol, 1);

        if (this.anger >= 95) {
            this.angerStatusTxt.setText('🌋 尷尬破表！！爆笑社死觸發！！');
            this.angerStatusTxt.setColor('#ffffff').setBackgroundColor('#dc2626');
        } else if (this.anger >= 50) {
            this.angerStatusTxt.setText('😠 極度無奈・隨時吐槽請你離開！');
            this.angerStatusTxt.setColor('#991b1b').setBackgroundColor('#fee2e2');
        } else {
            this.angerStatusTxt.setText('😒 全程冷眼・保持安全社交距離');
            this.angerStatusTxt.setColor('#92400e').setBackgroundColor('#fef3c7');
        }

        if (animate) {
            this.tweens.add({ targets: this.angerFill, width: targetAngerW, duration: 280, ease: 'Cubic.easeOut' });
        } else {
            this.angerFill.width = targetAngerW;
        }

        if (this.girlHalo) {
            this.girlHalo.setAlpha(0.08 + (this.anger / 100) * 0.36);
        }

        this.scoreTxt.setText(Math.floor(this.score).toLocaleString());
        this.fatesTxt.setText(`🚓勸導${this.policeCount} ｜ 📱迷因${this.shameCount} ｜ 🎬NG片${this.fodderCount}`);
    }

    setStudentPose(pose) {
        if (this.stuRef && this.stuRef.isReal) {
            if (pose === 'talk') this.stuSpr.setAngle(2.5).clearTint();
            else if (pose === 'cringe') this.stuSpr.setAngle(-6).setTint(0xffb4b4);
            else this.stuSpr.setAngle(0).clearTint();
            return;
        }
        this.stuSpr.setTexture(`spr-stu-${this.student.id}-${pose}`);
    }

    setGirlMood(mood) {
        this.girlMood = mood;
        const g = this.currentGirl;
        if (!g) return;

        const footOrigin = FULL_SIZE.footY / FULL_SIZE.h;
        const gk = ComicSprites.girlKey(this, g.id, mood);
        this.girlBaseScale = ComicSprites.scaleForHeight(this, gk.key, gk.isReal, 232);
        this.girlSpr.setTexture(gk.key)
            .setOrigin(0.5, gk.isReal ? 1 : footOrigin)
            .setScale(this.girlBaseScale);

        if (gk.isReal) {
            if (mood === 'explode') {
                this.girlSpr.setAngle(3.5).setTint(0xffb4b4);
            } else if (mood === 'annoyed' || mood === 'leave') {
                this.girlSpr.setAngle(2.2).setTint(0xf1dfe2);
            } else if (mood === 'awkward') {
                this.girlSpr.setAngle(1.5).setTint(0xe2e8f0);
            } else {
                this.girlSpr.setAngle(0).clearTint();
            }
        } else {
            this.girlSpr.setAngle(0).clearTint();
        }

        const moodLabels = {
            idle: { text: '🤨 冷眼防備', fill: 0xf1f5f9, col: '#0f172a' },
            awkward: { text: '😒 嫌棄後退', fill: 0xfef3c7, col: '#92400e' },
            annoyed: { text: '😠 火大警告', fill: 0xfee2e2, col: '#b91c1c' },
            explode: { text: '🌋 理智斷線大爆炸！！', fill: 0xdc2626, col: '#ffffff' },
            leave: { text: '👋 嫌棄快步離開', fill: 0xe2e8f0, col: '#475569' }
        };
        const cfg = moodLabels[mood] || moodLabels.idle;
        if (this.moodBadge) this.moodBadge.destroy();
        this.moodBadge = addTagLabel(this, this.girlSpr.x, 308, cfg.text, {
            fontSize: '11px', fill: cfg.fill, color: cfg.col, padX: 9, padY: 2, depth: 12
        });
    }

    startPoliceStrobe() {
        this.stopPoliceStrobe();
        let tick = 0;
        this.policeStrobeEvent = this.time.addEvent({
            delay: 140,
            loop: true,
            callback: () => {
                tick++;
                const isRed = tick % 2 === 1;
                this.policeRedLight.setAlpha(isRed ? 0.34 : 0.04);
                this.policeBlueLight.setAlpha(isRed ? 0.04 : 0.36);
            }
        });
    }

    stopPoliceStrobe() {
        if (this.policeStrobeEvent) {
            this.policeStrobeEvent.remove();
            this.policeStrobeEvent = null;
        }
        if (this.policeRedLight) this.policeRedLight.setAlpha(0);
        if (this.policeBlueLight) this.policeBlueLight.setAlpha(0);
    }

    // ========================================================================
    // 邂逅下一位西門町無辜路過美女（準備再次翻車！）
    // ========================================================================
    startNextEncounter(animateIn = true) {
        this.stopPoliceStrobe();
        if (this.encounterIdx >= this.girlQueue.length) {
            this.finishGame();
            return;
        }

        this.currentGirl = this.girlQueue[this.encounterIdx];
        this.currentStory = GIRL_STORIES[this.currentGirl.id];
        this.currentNode = this.currentStory.nodes[this.currentStory.startNode];
        this.anger = this.student.startAnger || 24;
        this.rawAnger = this.anger;
        this.roundHeat = 0;

        this.progressTxt.setText(`第 ${this.encounterIdx + 1}/${this.totalEncounters} 位`);
        this.setStudentPose('idle');

        // Mr.Johnson從旁邊偷偷走回場邊繼續瞎指揮你
        this.tweens.killTweensOf([this.johnsonSpr, this.johnsonShadow]);
        this.johnsonSpr.setPosition(this.johnsonBaseX, this.johnsonBaseY)
            .setTexture(this.johnsonCoachRef.key)
            .setScale(this.johnsonBaseScale)
            .setAngle(0)
            .setAlpha(1);
        this.johnsonShadow.setPosition(this.johnsonBaseX, this.johnsonBaseY).setAlpha(0.32);

        if (this.girlNameTag) this.girlNameTag.destroy();
        this.girlNameTag = addTagLabel(this, this.girlStandX, this.girlBaseY + 2, this.currentGirl.fullTitle, {
            fontSize: '10.5px', fill: this.currentGirl.accentHex, color: '#ffffff', padX: 8, padY: 1, depth: 5
        });

        this.setGirlMood('idle');
        this.updateMeters(false);
        this.setCoachLine(this.currentStory.johnsonHint);
        this.setCamLine(`REC 鎖定【${this.currentGirl.name}】・準備拍學員翻車`);

        this.tweens.killTweensOf([this.girlSpr, this.girlShadow, this.girlNameTag, this.moodBadge]);
        if (animateIn) {
            const startX = GAME_W + 75;
            this.girlSpr.setPosition(startX, this.girlBaseY).setAlpha(1);
            this.girlShadow.setPosition(startX, this.girlBaseY);
            this.girlNameTag.setPosition(startX, this.girlBaseY + 2);
            this.moodBadge.setPosition(startX, 308);
            this.tweens.add({
                targets: [this.girlSpr, this.girlShadow, this.girlNameTag, this.moodBadge],
                x: this.girlStandX, duration: 420, ease: 'Cubic.easeOut'
            });
            this.tweens.add({ targets: this.girlSpr, y: this.girlBaseY - 8, duration: 130, yoyo: true, repeat: 1 });
        } else {
            this.girlSpr.setPosition(this.girlStandX, this.girlBaseY).setAlpha(1);
            this.girlShadow.setPosition(this.girlStandX, this.girlBaseY);
        }

        this.renderAskingDeck(this.currentStory.sceneIntro + '\n' + this.currentStory.girlOpening);
    }

    clearDeck() {
        if (this.typeTimer) { this.typeTimer.remove(); this.typeTimer = null; }
        this.advanceHandler = null;
        this.activeChoices = null;
        this.deckContainer.removeAll(true);
    }

    // ========================================================================
    // 狀態 A：顯示女生防備情境框 ＋ 3 張硬著頭皮問話選項卡
    // ========================================================================
    renderAskingDeck(contextText) {
        this.clearDeck();
        this.uiPhase = 'asking';
        const W = GAME_W;
        const g = this.currentGirl;
        const node = this.currentNode;
        this.activeChoices = node.choices;

        // 1. 頂部情境與女生冷眼防備小窗 (y = 572..678)
        const boxY = 572, boxH = 104;
        drawComicPanel(this, 12, boxY, W - 24, boxH, {
            fill: PAPER, alpha: 0.98, accent: 0xdc2626, shadow: 5, border: 2.8, depth: 30
        }).forEach(o => this.deckContainer.add(o));

        const gav = ComicSprites.girlAvatarKey(this, g.id, this.girlMood);
        const gavImg = this.textures.get(gav.key).getSourceImage();
        const gavScale = 74 / Math.max(1, (gavImg && gavImg.width) ? gavImg.width : 180);
        const avFrame = this.add.rectangle(58, boxY + 52, 76, 76, 0xfef2f2, 1).setStrokeStyle(2.5, 0xdc2626);
        const avSprite = this.add.image(58, boxY + 52, gav.key).setScale(gavScale);

        const spotBadge = this.add.text(106, boxY + 12, `📍 ${g.spot} ｜ ${g.tag}（💢 爆炸值 ${this.anger}%）`, {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#b91c1c'
        });
        const ctxBody = this.add.text(106, boxY + 31, wrapCJK(contextText, `bold 11.8px ${FONT_UI}`, W - 132), {
            fontFamily: FONT_UI, fontSize: '11.8px', fontStyle: 'bold', color: '#334155', lineSpacing: 3
        });
        const promptLbl = this.add.text(106, boxY + 82, node.prompt, {
            fontFamily: FONT_UI, fontSize: '11.8px', fontStyle: '900', color: '#dc2626'
        });
        this.deckContainer.add([avFrame, avSprite, spotBadge, ctxBody, promptLbl]);

        // 2. 互動問話選項卡清單 (y = 686..946)
        const count = node.choices.length;
        const cardH = count === 2 ? 102 : 80;
        const gap = count === 2 ? 12 : 7;
        const startY = 686;

        node.choices.forEach((ch, idx) => {
            const cy = startY + idx * (cardH + gap);
            const cardCon = this.add.container(W / 2, cy + cardH / 2);

            const shadowRect = this.add.rectangle(4, 4, W - 24, cardH, 0x0f172a, 0.9);
            const bgRect = this.add.rectangle(0, 0, W - 24, cardH, 0xfffdf7, 1).setStrokeStyle(2.8, 0x0f172a);
            const leftBar = this.add.rectangle(-(W - 24) / 2 + 5, 0, 10, cardH - 3, ch.tagColor || 0x0284c7, 1);

            const keyBadge = this.add.rectangle(-(W - 24) / 2 + 28, -cardH / 2 + 17, 22, 20, 0x0f172a, 1);
            const keyNum = this.add.text(-(W - 24) / 2 + 28, -cardH / 2 + 17, `${idx + 1}`, {
                fontFamily: FONT_NUM, fontSize: '12px', fontStyle: '800', color: '#ffd60a'
            }).setOrigin(0.5);

            const tagHexStr = '#' + (ch.tagColor || 0x0284c7).toString(16).padStart(6, '0');
            const tagPill = this.add.text(-(W - 24) / 2 + 45, -cardH / 2 + 17, `【${ch.tag}】`, {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: tagHexStr
            }).setOrigin(0, 0.5);

            const previewLine = ch.studentSayMap
                ? resolveChoicePlayerSay(ch, this.student)
                : ch.btnText;
            const lineTxt = this.add.text(-(W - 24) / 2 + 20, -cardH / 2 + 33,
                wrapCJK(previewLine, `900 12.5px ${FONT_UI}`, W - 68), {
                fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#0f172a', lineSpacing: 3
            });

            cardCon.add([shadowRect, bgRect, leftBar, keyBadge, keyNum, tagPill, lineTxt]);
            cardCon.setSize(W - 24, cardH).setInteractive({ useHandCursor: true });

            cardCon.on('pointerover', () => {
                bgRect.setFillStyle(0xfef9c3, 1);
                cardCon.setScale(1.015);
            });
            cardCon.on('pointerout', () => {
                bgRect.setFillStyle(0xfffdf7, 1);
                cardCon.setScale(1.0);
            });
            cardCon.on('pointerdown', () => this.onPickChoice(ch));

            cardCon.setAlpha(0).setY(cy + cardH / 2 + 14);
            this.tweens.add({
                targets: cardCon, alpha: 1, y: cy + cardH / 2,
                delay: idx * 55, duration: 190, ease: 'Cubic.easeOut'
            });

            this.deckContainer.add(cardCon);
        });
    }

    // ========================================================================
    // 狀態 B：玩家硬著頭皮開口問話 → 女生極度嫌棄反擊、爆炸值狂飆！
    // ========================================================================
    onPickChoice(choice) {
        if (this.uiPhase !== 'asking') return;
        this.uiPhase = 'exchange';
        audioEngine.init();
        audioEngine.playSprayClick();

        const spoken = resolveChoicePlayerSay(choice, this.student);
        this.clearDeck();

        // 學員硬著頭皮湊上前一步問話！
        this.setStudentPose('talk');
        this.tweens.add({
            targets: this.stuSpr, x: this.stuBaseX + 24,
            duration: 200, yoyo: true, hold: 420, ease: 'Sine.easeOut'
        });
        this.setCamLine(audioEngine.pickCameraLine('talk'));

        const W = GAME_W;
        const pBoxY = 576, pBoxH = 112;
        drawComicPanel(this, 12, pBoxY, W - 24, pBoxH, {
            fill: 0xfef9c3, alpha: 0.98, accent: this.student.accentHex, shadow: 5, border: 2.8, depth: 30
        }).forEach(o => this.deckContainer.add(o));

        const stuAvKey = ComicSprites.hasValidTex(this, `img-avatar-${this.student.id}`)
            ? `img-avatar-${this.student.id}`
            : `avatar-${this.student.id}`;
        const stuAvImg = this.textures.get(stuAvKey).getSourceImage();
        const stuAvScale = 68 / Math.max(1, (stuAvImg && stuAvImg.width) ? stuAvImg.width : 140);

        this.deckContainer.add([
            this.add.rectangle(56, pBoxY + 56, 70, 70, 0xffffff, 1).setStrokeStyle(2.5, 0x0f172a),
            this.add.image(56, pBoxY + 56, stuAvKey).setScale(stuAvScale),
            this.add.text(102, pBoxY + 14, `🗣 你硬湊上去問話（${choice.tag}）：`, {
                fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#b45309'
            }),
            this.add.text(102, pBoxY + 36, wrapCJK(spoken, `900 13.2px ${FONT_UI}`, W - 128), {
                fontFamily: FONT_UI, fontSize: '13.2px', fontStyle: '900', color: '#0f172a', lineSpacing: 4
            })
        ]);

        // 0.42 秒後女生立刻臭臉反擊、爆炸值狂飆！
        this.time.delayedCall(420, () => this.presentGirlAnswer(choice));
    }

    presentGirlAnswer(choice) {
        if (this.isGameOver) return;
        const W = GAME_W;
        const g = this.currentGirl;

        // 不管怎麼問女生都極度討厭！爆炸值只升不降，同時累計真實破表值與當場炎上熱度！
        const angerDelta = Math.max(25, choice.angerDelta || 38);
        const isFinalExplosion = Boolean(choice.ending);
        this.rawAnger = Math.max(isFinalExplosion ? 100 : 0, (this.rawAnger || this.anger) + angerDelta);
        this.anger = isFinalExplosion
            ? 100
            : Phaser.Math.Clamp(this.anger + angerDelta, 0, 95);

        const stepHeat = Math.round(angerDelta * 140 * this.student.scoreMultiplier);
        this.roundHeat = (this.roundHeat || 0) + stepHeat;
        this.score += stepHeat;

        this.updateMeters(true);

        // 更新女生嫌棄／暴怒表情與舞台反彈動作
        const mood = isFinalExplosion ? 'explode' : (choice.girlMood || 'annoyed');
        this.setGirlMood(mood);
        this.setStudentPose('cringe');

        audioEngine.playAngerSurge(this.anger);
        this.sweatDrops.explode(12);
        this.angerSparks.explode(isFinalExplosion ? 24 : 12);

        if (isFinalExplosion) {
            this.cameras.main.shake(260, 0.014);
            this.damageFlash.setAlpha(0.22);
            this.tweens.add({ targets: this.damageFlash, alpha: 0, duration: 280 });
            this.tweens.add({
                targets: this.girlSpr,
                x: { from: this.girlStandX - 7, to: this.girlStandX + 7 },
                duration: 60, yoyo: true, repeat: 4,
                onComplete: () => { this.girlSpr.x = this.girlStandX; }
            });
            this.spawnFloatingText(this.girlStandX, 336, `🌋 爆炸值 100% 引爆！！`, '#ef4444', '18px');
        } else {
            this.tweens.add({ targets: this.girlSpr, x: this.girlStandX + 16, duration: 180, yoyo: true });
            this.spawnFloatingText(this.girlStandX, 342, `💢 爆炸值 +${angerDelta}%`, '#ef4444', '17px');
            this.spawnFloatingText(this.stuBaseX + 18, 358, `💦 慘遭嫌棄！`, '#38bdf8', '15px');
        }

        if (choice.johnsonComment) this.setCoachLine(choice.johnsonComment);
        if (choice.camComment) this.setCamLine(choice.camComment);

        // 下方：女生的臭臉洗臉／爆炸回答面板 (y = 696..886)
        const rBoxY = 696, rBoxH = 186;
        drawComicPanel(this, 12, rBoxY, W - 24, rBoxH, {
            fill: PAPER, alpha: 0.99, accent: 0xdc2626, shadow: 6, border: 3, depth: 31
        }).forEach(o => this.deckContainer.add(o));

        const gav = ComicSprites.girlAvatarKey(this, g.id, mood);
        const gavImg = this.textures.get(gav.key).getSourceImage();
        const gavScale = 86 / Math.max(1, (gavImg && gavImg.width) ? gavImg.width : 180);

        const deltaStr = isFinalExplosion
            ? `🌋 女生爆炸值 +${angerDelta}%（100% 理智斷線引爆！！）`
            : `💢 女生爆炸值 +${angerDelta}%（累計 ${this.anger}%） ｜ 😒 極度反感嫌棄`;
        const replyWrapped = wrapCJK(choice.girlReply, `bold 13.8px ${FONT_UI}`, W - 144);

        const replyTxt = this.add.text(116, rBoxY + 38, '', {
            fontFamily: FONT_UI, fontSize: '13.8px', fontStyle: 'bold', color: '#0f172a', lineSpacing: 4.5
        });

        this.deckContainer.add([
            this.add.rectangle(62, rBoxY + 62, 88, 88, 0xfef2f2, 1).setStrokeStyle(3, 0xdc2626),
            this.add.image(62, rBoxY + 62, gav.key).setScale(gavScale),
            this.add.text(62, rBoxY + 124, `【${g.name}】不爽反擊`, {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#dc2626'
            }).setOrigin(0.5),
            this.add.text(116, rBoxY + 14, deltaStr, {
                fontFamily: FONT_UI, fontSize: '11.2px', fontStyle: '900', color: '#b91c1c'
            }),
            replyTxt
        ]);

        const resolvedEnding = choice.ending || null;
        const btnLabel = resolvedEnding
            ? '🌋 女生徹底爆炸！查看悽慘下場 ▶'
            : '😰 被嫌棄了…聽Mr.Johnson指揮繼續硬拗 ▶';
        const btnFill = resolvedEnding ? 0xdc2626 : 0x0284c7;

        const nextBtn = createComicButton(this, W / 2, 918, W - 28, 50, btnLabel, {
            fill: btnFill, color: '#ffffff', fontSize: '17px', shadow: 4, depth: 34
        });
        const replyTapZone = this.add.zone(W / 2, rBoxY + rBoxH / 2, W - 24, rBoxH)
            .setInteractive({ useHandCursor: true }).setDepth(33);
        this.deckContainer.add([replyTapZone, nextBtn]);

        let typed = 0;
        let finishedTyping = false;
        const completeTyping = () => {
            if (this.typeTimer) { this.typeTimer.remove(); this.typeTimer = null; }
            replyTxt.setText(replyWrapped);
            finishedTyping = true;
        };

        this.typeTimer = this.time.addEvent({
            delay: 18, loop: true,
            callback: () => {
                typed++;
                replyTxt.setText(replyWrapped.slice(0, typed));
                if (typed >= replyWrapped.length) completeTyping();
            }
        });

        const proceed = () => {
            if (!finishedTyping) {
                completeTyping();
                return;
            }
            audioEngine.playSprayClick();
            if (resolvedEnding) {
                this.presentStoryEnding(resolvedEnding);
            } else if (choice.nextNode && this.currentStory.nodes[choice.nextNode]) {
                this.currentNode = this.currentStory.nodes[choice.nextNode];
                this.setStudentPose('idle');
                this.renderAskingDeck(choice.girlReply);
            }
        };

        this.advanceHandler = proceed;
        replyTapZone.on('pointerdown', proceed);
        nextBtn.on('pointerdown', proceed);
    }

    // ========================================================================
    // 狀態 C：三大搞笑結局演出卡（🚓 員警禮貌勸導 / 📱 路人拍成迷因 / 🎬 節目 NG 精華）
    // ========================================================================
    presentStoryEnding(ending) {
        this.clearDeck();
        this.uiPhase = 'ending';
        const W = GAME_W;
        const g = this.currentGirl;

        const baseViews = ending.views || 60000;
        const overkillMult = 1 + Math.max(0, (this.rawAnger || 100) - 100) / 220;
        const gainedViews = Math.round(baseViews * this.student.scoreMultiplier * overkillMult);
        this.score += gainedViews;
        const totalRoundHeat = gainedViews + (this.roundHeat || 0);

        const feed = SOCIAL_FEED.buildRoundPost({
            girl: g,
            student: this.student,
            ending,
            roundHeat: totalRoundHeat,
            rawAnger: this.rawAnger || 100,
            encounterIdx: this.encounterIdx
        });

        let badgeText = '🧵 Threads 爆文實況・萬人圍觀開噴';
        let badgeColor = 0xe11d48;
        let cardAccent = 0xe11d48;
        let titleColor = '#b45309';

        this.setStudentPose('cringe');
        this.sweatDrops.explode(20);

        if (ending.type === 'police_arrest') {
            this.policeCount++;
            badgeText = '📺 XMN 突發新聞・現場社死直擊！';
            badgeColor = 0x1d4ed8;
            cardAccent = 0xdc2626;
            titleColor = '#1d4ed8';

            audioEngine.playPoliceSiren(this.student);
            this.startPoliceStrobe();
            this.cameras.main.shake(380, 0.02);

            // Mr.Johnson一看到員警立刻切換驚慌表情、往畫面左側低頭綁鞋帶溜走！
            this.johnsonSpr.setTexture(this.johnsonFacepalmRef.key).setScale(this.johnsonFacepalmScale).setAngle(-5);
            this.tweens.add({
                targets: [this.johnsonSpr, this.johnsonShadow],
                x: -42, alpha: 0.25, duration: 560, ease: 'Cubic.easeIn'
            });
            this.spawnFloatingText(this.stuBaseX + 24, 332, '🚓 員警現場宣導禮貌距離！！', '#60a5fa', '18px');
        } else if (ending.type === 'internet_shame') {
            this.shameCount++;
            badgeText = '🧵 Threads 脆文爆紅・路人留言開罵！';
            badgeColor = 0x9333ea;
            cardAccent = 0xe11d48;
            titleColor = '#9333ea';

            audioEngine.playNetShameAlert(this.student);
            // 手機反拍兩連閃快門特效
            this.shutterFlash.setAlpha(0.82);
            this.tweens.add({
                targets: this.shutterFlash, alpha: 0, duration: 160,
                onComplete: () => {
                    this.shutterFlash.setAlpha(0.68);
                    this.tweens.add({ targets: this.shutterFlash, alpha: 0, duration: 240 });
                }
            });
            this.cameras.main.shake(300, 0.016);
            // Mr.Johnson趕緊扶額遮臉怕一起入鏡迷因
            this.johnsonSpr.setTexture(this.johnsonFacepalmRef.key).setScale(this.johnsonFacepalmScale).setAngle(-6);
            this.spawnFloatingText(this.girlStandX - 18, 332, '📱 喀嚓！變成街拍迷因梗圖！', '#e879f9', '17px');
        } else {
            // johnson_fodder：被女生吐槽離場，同時進娛樂新聞或 Threads 熱議開噴！
            this.fodderCount++;
            badgeText = feed.mode === 'news'
                ? '📺 娛樂快報台・本週社死 NG 名場面！'
                : '🧵 Threads 短片瘋傳・全網嘲諷中！';
            badgeColor = 0xd97706;
            cardAccent = 0xe11d48;
            titleColor = '#dc2626';

            audioEngine.playFodderCut(this.student);
            this.cameras.main.shake(320, 0.018);
            this.redVignette.setAlpha(0.9);
            this.tweens.add({ targets: this.redVignette, alpha: 0, duration: 950 });

            // 助教往前衝把鏡頭對準你拍搞笑 NG 特寫！
            this.tweens.add({ targets: this.camSpr, x: this.camBaseX - 36, duration: 220, yoyo: true, hold: 800 });
            this.camBeam.setAlpha(0.72);
            this.tweens.add({ targets: this.camBeam, alpha: 0.2, duration: 900 });

            // 女生無語快步離場
            this.setGirlMood('leave');
            this.tweens.add({
                targets: [this.girlSpr, this.girlShadow, this.girlNameTag, this.moodBadge],
                x: GAME_W + 95, delay: 260, duration: 380, ease: 'Sine.easeIn'
            });
            this.spawnFloatingText(this.camBaseX - 65, 340, '🎬 綜藝 NG 精華收錄成功！', '#fbbf24', '17px');
        }

        this.updateMeters(true);
        this.storyLogs.push({
            girlName: g.name,
            girlId: g.id,
            girlTitle: g.fullTitle,
            type: ending.type,
            title: ending.title,
            views: totalRoundHeat,
            rawAnger: this.rawAnger || 100,
            likes: feed.metrics.likes,
            headline: feed.headline,
            mode: feed.mode
        });

        // 社死新聞／Threads 爆紅與辱罵留言卡片 (y = 574..886)
        const cardY = 574, cardH = 312;
        drawComicPanel(this, 12, cardY, W - 24, cardH, {
            fill: PAPER, alpha: 0.99, accent: cardAccent, shadow: 7, border: 3.2, halftone: true, depth: 32
        }).forEach(o => this.deckContainer.add(o));

        const topTag = addTagLabel(this, W / 2, cardY + 2, badgeText, {
            fontSize: '12.5px', fill: badgeColor, color: '#ffffff', angle: -1.0, padX: 15, padY: 4, depth: 38
        });
        this.deckContainer.add(topTag);

        const gav = ComicSprites.girlAvatarKey(this, g.id, 'explode');
        const stuAvKey = ComicSprites.hasValidTex(this, `img-avatar-${this.student.id}`)
            ? `img-avatar-${this.student.id}`
            : `avatar-${this.student.id}`;

        let counterTarget = null;
        if (feed.mode === 'news') {
            const newsRes = SocialCardKit.drawNewsScreen(this, this.deckContainer, {
                x: 22, y: 594, w: W - 44, h: 112,
                station: feed.station,
                rightStat: `🔥 +${SOCIAL_FEED.formatCompact(totalRoundHeat)} ｜ ❤️ 0 讚`,
                headline: feed.headline,
                ticker: feed.ticker,
                thumbKey: gav.key,
                badgeText: ending.type === 'police_arrest' ? '警民現場' : 'NG直擊',
                depth: 33
            });
            counterTarget = { type: 'news', txt: newsRes.rightStatTxt };

            const secLbl = this.add.text(24, 718, `💬 新聞下方 Threads 網友開噴（尷尬 ${this.rawAnger}%・越高讚越多）`, {
                fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#be123c'
            }).setOrigin(0, 0.5).setDepth(34);
            this.deckContainer.add(secLbl);

            SocialCardKit.drawRoastComments(this, this.deckContainer, {
                x: 22, y: 732, w: W - 44, rowH: 68, gap: 6,
                comments: feed.comments,
                depth: 34
            });
        } else {
            const thRes = SocialCardKit.drawThreadsPost(this, this.deckContainer, {
                x: 22, y: 594, w: W - 44, h: 130,
                author: feed.postAuthor,
                timeLabel: '剛剛 · 西門現場',
                body: feed.threadText,
                avatarKey: ending.type === 'internet_shame' ? gav.key : stuAvKey,
                badgeText: `🔥 +${SOCIAL_FEED.formatCompact(totalRoundHeat)}`,
                likes: 0,
                reposts: feed.metrics.reposts,
                replies: feed.metrics.replies,
                extraStat: `尷尬${this.rawAnger}%`,
                depth: 33
            });
            counterTarget = { type: 'threads', txt: thRes.likesPill };

            const secLbl = this.add.text(24, 735, `👇 脆友留言開罵（炎上熱度越高，愛心讚數越多！）`, {
                fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#be123c'
            }).setOrigin(0, 0.5).setDepth(34);
            this.deckContainer.add(secLbl);

            SocialCardKit.drawRoastComments(this, this.deckContainer, {
                x: 22, y: 747, w: W - 44, rowH: 62, gap: 6,
                comments: feed.comments,
                depth: 34
            });
        }

        if (counterTarget && counterTarget.txt) {
            this.tweens.addCounter({
                from: 0,
                to: feed.metrics.likes,
                delay: 120,
                duration: 720,
                ease: 'Cubic.easeOut',
                onUpdate: (tw) => {
                    if (!counterTarget.txt || !counterTarget.txt.active) return;
                    const v = Math.floor(tw.getValue());
                    if (counterTarget.type === 'news') {
                        counterTarget.txt.setText(`🔥 +${SOCIAL_FEED.formatCompact(totalRoundHeat)} ｜ ❤️ ${v.toLocaleString()} 讚`);
                    } else {
                        counterTarget.txt.setText(`❤️ ${v.toLocaleString()} 讚`);
                    }
                }
            });
        }

        const isLast = (this.encounterIdx + 1) >= this.totalEncounters;
        const nextLabel = isLast
            ? '📜 5 場實戰完成・看全網新聞與 Threads 總結算 ▶'
            : `▶ 硬著頭皮再找下一位挑戰 (${this.encounterIdx + 2}/${this.totalEncounters})`;

        const nextBtn = createComicButton(this, W / 2, 920, W - 28, 46, nextLabel, {
            fill: isLast ? 0xdc2626 : 0xffd60a,
            color: isLast ? '#ffffff' : '#0f172a',
            fontSize: '17px', shadow: 5, depth: 36
        });

        this.deckContainer.add(nextBtn);

        const goNext = () => {
            this.encounterIdx++;
            audioEngine.playSprayClick();
            this.startNextEncounter(true);
        };
        this.advanceHandler = goNext;
        nextBtn.on('pointerdown', goNext);
    }

    spawnFloatingText(x, y, msg, color = '#fde047', fontSize = '17px') {
        const txt = this.add.text(x, y, msg, {
            fontFamily: FONT_UI, fontSize, fontStyle: '900', color, stroke: '#000', strokeThickness: 4.5
        }).setOrigin(0.5).setDepth(48).setScale(0.7);
        this.tweens.add({ targets: txt, scale: 1, duration: 130, ease: 'Back.easeOut' });
        this.tweens.add({ targets: txt, y: y - 48, alpha: 0, duration: 880, onComplete: () => txt.destroy() });
    }

    finishGame() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.stopPoliceStrobe();
        audioEngine.setTalkSound(false);
        GAME_STATE.lastResult = {
            score: Math.floor(this.score),
            target: this.student,
            policeCount: this.policeCount,
            shameCount: this.shameCount,
            fodderCount: this.fodderCount,
            storyLogs: this.storyLogs
        };
        this.cameras.main.fadeOut(380, 224, 242, 254);
        this.time.delayedCall(420, () => this.scene.start('ResultScene'));
    }
}
