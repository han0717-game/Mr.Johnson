// ----------------------------------------------------------------------------
// SCENE E: MAIN GAMEPLAY SCENE
// 在明亮捷運百貨商圈搭訕路人（目標至少 10 位）＋強生老師場邊指導＋助教全程側拍
// ----------------------------------------------------------------------------
class PlayScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PlayScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;
        const student = GAME_STATE.selectedTarget;
        this.cameras.main.fadeIn(300, 0, 0, 0);

        this.timeLeft = 60.0;
        this.score = 0;
        this.heat = 15;
        this.chatProgress = 0;       // 0 ~ 100%（滿 100% = 成功搭上話 +1 位！）
        this.talkCount = 0;          // 已成功搭訕人數（目標 >= TALK_GOAL = 10）
        this.idleTime = 0;
        this.isTalking = false;
        this.spaceHeld = false;
        this.talkDuration = 0;
        this.talkBubbleTimer = 0;
        this.coachTimer = 0;
        this.isStunned = false;
        this.burnCount = 0;
        this.depriveTicks = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.sweetStreak = 0;
        this.sweetStreakNext = SWEET_STREAK.hits;
        this.goldenTime = 0;
        this.isGameOver = false;
        this.holdRingColor = null;
        this.passerbyBag = [];
        this.currentPasserby = null;
        this.passerbyState = 'idle'; // idle | smile | leave

        // 1. 乾淨明亮的捷運站與百貨商圈背景
        addArtImage(this, 'bg-play', 0);

        // 氣氛光暈
        this.auraHalo = this.add.image(W / 2 - 20, 415, glowKey(this, student.accentHex))
            .setBlendMode(ADD).setScale(2.1).setAlpha(0.14).setDepth(2);

        // 中央虛構成年路人立繪
        this.passerbyX = W / 2 - 24;
        this.passerbyY = 446;
        this.passerbyCard = this.add.container(this.passerbyX, this.passerbyY).setDepth(4);
        this.passerbyShadow = this.add.rectangle(8, 8, 232, 276, 0x000000, 0.45);
        this.passerbyFrame = this.add.rectangle(0, 0, 232, 276, 0xffffff, 0.94).setStrokeStyle(4, 0x0f172a);
        this.passerbySprite = this.add.image(0, -10, `passerby-${PASSERSBY_POOL[0].id}-idle`).setScale(0.72);
        this.passerbyPlate = this.add.rectangle(0, 118, 220, 30, 0x0b0e14, 0.94).setStrokeStyle(2, 0x000000);
        this.passerbyNameTxt = this.add.text(0, 118, '', {
            fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#fde68a'
        }).setOrigin(0.5);
        this.passerbyCard.add([
            this.passerbyShadow, this.passerbyFrame, this.passerbySprite, this.passerbyPlate, this.passerbyNameTxt
        ]);

        // 路人下方的對話進度條（集滿 100% = 成功搭訕 +1 位！）
        const cbY = 602;
        drawComicPanel(this, this.passerbyX - 118, cbY - 12, 236, 24, { fill: 0x0b0e14, alpha: 0.92, shadow: 3, border: 2.5, depth: 18 });
        this.chatBarFill = this.add.rectangle(this.passerbyX - 114, cbY, 2, 16, 0x22c55e, 1).setOrigin(0, 0.5).setDepth(19);
        this.chatBarLbl = this.add.text(this.passerbyX, cbY, '對話進度 0%', {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#ffffff', stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5).setDepth(20);

        // 左下角：你扮演的怪人學生小頭像框（被攝影師重點特寫！）
        const meAvKey = this.textures.exists(`img-avatar-${student.id}`) ? `img-avatar-${student.id}` : `avatar-${student.id}`;
        const meAvScale = this.textures.exists(`img-avatar-${student.id}`) ? 0.36 : 0.42;
        this.meBox = this.add.container(58, 706, [
            this.add.rectangle(4, 4, 68, 68, 0x000000, 0.8),
            this.add.rectangle(0, 0, 68, 68, student.accentHex, 1).setStrokeStyle(3.5, 0x000000),
            this.add.image(0, 0, meAvKey).setScale(meAvScale),
            addTagLabel(this, 0, 40, '你', { fontSize: '11px', fill: 0xf59e0b, color: '#0b0b0b', padX: 7, padY: 1 })
        ]).setDepth(18);

        this.joyTint = this.add.rectangle(W / 2, H / 2, W, H, 0xfbbf24, 1).setBlendMode(ADD).setAlpha(0).setDepth(6);
        this.burnTint = this.add.rectangle(W / 2, H / 2, W, H, 0xdc2626, 1).setBlendMode(ADD).setAlpha(0).setDepth(6.2);

        // 粒子效果
        this.talkSparks = this.add.particles(this.passerbyX, 420, 'fx-spark', {
            speedX: { min: -70, max: 70 },
            speedY: { min: -115, max: -35 },
            scale: { start: 0.52, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: { min: 320, max: 580 },
            frequency: 95,
            emitting: false,
            blendMode: ADD
        }).setDepth(7);

        this.sweatDrops = this.add.particles(58, 672, 'fx-sweat', {
            speedX: { min: -40, max: 90 },
            speedY: { min: -110, max: -40 },
            gravityY: 220,
            scale: { start: 0.72, end: 0.2 },
            alpha: { start: 0.92, end: 0 },
            lifespan: 680,
            emitting: false
        }).setDepth(25);

        this.joyConfetti = this.add.particles(this.passerbyX, 340, 'fx-confetti', {
            speedX: { min: -140, max: 140 },
            speedY: { min: -150, max: -30 },
            gravityY: 170,
            rotate: { min: 0, max: 360 },
            scale: { start: 0.95, end: 0.2 },
            alpha: { start: 1, end: 0 },
            lifespan: 950,
            emitting: false
        }).setDepth(14);

        addDaylightMotes(this, { density: 0.85 });
        addFilmFinish(this, { vignette: 0.18, grain: 0.1 });

        this.damageFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 1).setAlpha(0).setDepth(30);
        this.redVignette = this.add.image(W / 2, H / 2, 'fx-vignette-red').setDisplaySize(W, H).setAlpha(0).setDepth(30);
        this.awkwardVignette = this.add.image(W / 2, H / 2, 'fx-vignette-red').setDisplaySize(W, H).setAlpha(0).setDepth(12);

        // 2. Press & Hold Zone
        this.holdCenterX = W * 0.48;
        this.holdCenterY = H * 0.74;
        this.holdRadius = 78;

        this.holdZone = this.add.container(this.holdCenterX, this.holdCenterY).setDepth(16);
        this.holdRing = this.add.graphics();
        this.holdCore = this.add.image(0, 0, glowKey(this, 0xfbbf24)).setBlendMode(ADD).setScale(0.55).setAlpha(0.5);
        const holdDot = this.add.circle(0, 0, 9, 0xfef9c3, 0.96).setStrokeStyle(3, 0x000000, 0.9);
        this.holdZone.add([
            this.add.circle(0, 0, this.holdRadius, 0x0b0e14, 0.36),
            this.holdRing,
            this.holdCore,
            holdDot
        ]);
        this.drawHoldRing(0xfbbf24);
        this.tweens.add({ targets: this.holdRing, angle: 360, duration: 9000, repeat: -1 });
        this.tweens.add({ targets: this.holdCore, scale: 0.82, alpha: 0.25, duration: 680, yoyo: true, repeat: -1 });

        this.holdLabel = this.add.text(this.holdCenterX, this.holdCenterY + this.holdRadius + 22,
            '👆 壓住此處不放（或按住空白鍵）進行搭訕\n集滿上方進度 +1 位，破百尬度大社死！', {
            fontFamily: FONT_UI,
            fontSize: '12.5px',
            fontStyle: '900',
            color: '#fef08a',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 5,
            lineSpacing: 3
        }).setOrigin(0.5).setDepth(17);

        // Input
        this.input.on('pointerdown', (pointer) => this.checkPointerHold(pointer, true));
        this.input.on('pointermove', (pointer) => { if (pointer.isDown) this.checkPointerHold(pointer, false); });
        this.input.on('pointerup', () => { if (!this.spaceHeld) this.stopTalking(); });
        this.input.on('pointerupoutside', () => { if (!this.spaceHeld) this.stopTalking(); });

        const onKeyDown = (e) => {
            if (e.code === 'Space' && !this.isGameOver && !this.isStunned) {
                e.preventDefault();
                this.spaceHeld = true;
                if (!this.isTalking) {
                    audioEngine.init();
                    this.isTalking = true;
                    this.spawnStudentBubble();
                }
            }
        };
        const onKeyUp = (e) => {
            if (e.code === 'Space') {
                this.spaceHeld = false;
                this.stopTalking();
            }
        };
        const onLoseFocus = () => {
            this.spaceHeld = false;
            this.stopTalking();
        };
        const onVisibility = () => { if (document.hidden) onLoseFocus(); };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        window.addEventListener('blur', onLoseFocus);
        document.addEventListener('visibilitychange', onVisibility);
        this.events.once('shutdown', () => {
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onLoseFocus);
            document.removeEventListener('visibilitychange', onVisibility);
            audioEngine.setTalkSound(false);
        });

        // 3. HUD + 強生老師指導條 + 助教側拍 REC 視窗 + 尬度計
        this.createHUD(W, H, student);
        this.createCoachAndCameraStrips(W);
        this.createGauges(W, H, student);

        this.rerollZoneBonus();
        this.time.addEvent({ delay: ZONE_BONUS.rerollMs, loop: true, callback: () => this.rerollZoneBonus() });

        // 4. 社死漫畫爆炸對話框
        const burstX = 278;
        const burstY = 304;
        this.burst = this.add.container(burstX, burstY).setDepth(40).setAlpha(0);
        const burstGfx = this.add.graphics();
        drawShoutBurst(burstGfx, 316, 178, {
            baseX: -72,
            baseY: 70,
            x: 58 - burstX,
            y: 668 - burstY
        });
        this.sbText = this.add.text(0, -14, '', {
            fontFamily: FONT_UI, fontSize: '15.5px', fontStyle: '900', color: '#c81e1e', align: 'center', lineSpacing: 3
        }).setOrigin(0.5);
        this.sbSub = this.add.text(0, 38, '', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: INK
        }).setOrigin(0.5);
        this.burst.add([burstGfx, this.sbText, this.sbSub]);

        // 5. 第一位路人進場！
        this.spawnNextPasserby(false);
    }

    createHUD(W, H, student) {
        const top = 44;
        drawComicPanel(this, 10, top, W - 20, 114, { fill: 0x0b0e14, alpha: 0.9, accent: 0xf59e0b, accentAlpha: 0.5, shadow: 5, depth: 20 });

        this.add.text(24, top + 12, '⏱ 剩餘時間', {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#9ca3af'
        }).setDepth(21);
        this.timerTxt = this.add.text(24, top + 26, '60.0s', {
            fontFamily: FONT_NUM, fontSize: '34px', fontStyle: '900', color: '#fbbf24', stroke: '#000', strokeThickness: 5
        }).setDepth(21);

        // 中央核心目標：至少搭訕 10 個！
        this.add.text(W / 2 - 4, top + 12, '🎯 搭訕目標', {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#fde68a'
        }).setOrigin(0.5, 0).setDepth(21);
        this.goalTxt = this.add.text(W / 2 - 4, top + 26, `0 / ${TALK_GOAL}`, {
            fontFamily: FONT_NUM, fontSize: '34px', fontStyle: '900', color: '#38bdf8', stroke: '#000', strokeThickness: 5
        }).setOrigin(0.5, 0).setDepth(21);

        this.add.text(W - 24, top + 12, `🏆 學分 (${student.shortName} x${student.scoreMultiplier.toFixed(1)})`, {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: 'bold', color: '#9ca3af'
        }).setOrigin(1, 0).setDepth(21);
        this.scoreTxt = this.add.text(W - 24, top + 24, '0', {
            fontFamily: FONT_NUM, fontSize: '36px', fontStyle: '900', color: '#4ade80', stroke: '#000', strokeThickness: 5
        }).setOrigin(1, 0).setDepth(21);

        this.comboTxt = this.add.text(W - 24, top + 76, '', {
            fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#f59e0b', stroke: '#000', strokeThickness: 3
        }).setOrigin(1, 0).setDepth(21);

        this.add.text(24, top + 80, '古龍水殘量', {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#d6d3d1'
        }).setDepth(21);
        const barX = 94;
        const barY = top + 89;
        const barW = 146;
        this.cologneMaxW = barW;
        this.add.rectangle(barX, barY, barW, 12, 0x1e293b, 1).setOrigin(0, 0.5).setStrokeStyle(2, 0x000).setDepth(21);
        this.cologneFill = this.add.rectangle(barX + 1, barY, barW - 2, 8, 0xf59e0b, 1).setOrigin(0, 0.5).setDepth(22);
        this.cologneCap = this.add.rectangle(barX + barW + 4, barY, 7, 16, 0xd97706, 1).setStrokeStyle(2, 0x000).setDepth(22);
    }

    createCoachAndCameraStrips(W) {
        // 左側：強生老師指導列
        const y = 190;
        drawComicPanel(this, 10, y - 22, 256, 44, { fill: 0x0b0e14, alpha: 0.92, shadow: 4, border: 2.5, accent: 0xf59e0b, accentAlpha: 0.65, depth: 20 });
        const avKey = this.textures.exists('img-avatar-johnson') ? 'img-avatar-johnson' : 'avatar-johnson';
        const avScale = this.textures.exists('img-avatar-johnson') ? 0.22 : 0.32;
        this.add.rectangle(34, y, 36, 36, 0x000000, 1).setStrokeStyle(2, 0xf59e0b).setDepth(21);
        this.add.image(34, y, avKey).setScale(avScale).setDepth(22);
        this.coachTxt = this.add.text(58, y, audioEngine.pickJohnsonTip(), {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#fde68a'
        }).setOrigin(0, 0.5).setDepth(22);

        // 右側：助教攝影機 ● REC 側拍框
        drawComicPanel(this, W - 262, y - 22, 252, 44, { fill: 0x0b0e14, alpha: 0.92, shadow: 4, border: 2.5, accent: 0xef4444, accentAlpha: 0.78, depth: 20 });
        this.add.image(W - 236, y, 'avatar-cameraman').setScale(0.28).setDepth(22);
        this.recDot = this.add.circle(W - 208, y - 10, 4.5, 0xff2222, 1).setDepth(23);
        this.tweens.add({ targets: this.recDot, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
        this.recTimeTxt = this.add.text(W - 198, y - 10, 'REC 00:00', {
            fontFamily: FONT_NUM, fontSize: '10.5px', fontStyle: '900', color: '#f87171'
        }).setOrigin(0, 0.5).setDepth(22);
        this.camTxt = this.add.text(W - 208, y + 9, audioEngine.pickCameraLine('idle'), {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: 'bold', color: '#e7e5e4'
        }).setOrigin(0, 0.5).setDepth(22);
    }

    createGauges(W, H, student) {
        const gx = W - 36;
        const gy = H * 0.54;
        const gh = 300;
        const gw = 22;
        const top = gy - gh / 2;
        const bottom = gy + gh / 2;

        this.gaugeX = gx;
        this.gaugeY = gy;
        this.gaugeH = gh;

        this.gaugeDanger = this.add.image(gx, gy, glowKey(this, 0xff2200)).setBlendMode(ADD).setDisplaySize(gw * 5, gh * 1.3).setAlpha(0).setDepth(19);

        const frame = this.add.graphics().setDepth(20);
        frame.fillStyle(0x000000, 0.85);
        frame.fillRoundedRect(gx - gw / 2 - 6 + 4, top - 6 + 4, gw + 12, gh + 12, 10);
        frame.fillStyle(0x0b0e14, 0.94);
        frame.fillRoundedRect(gx - gw / 2 - 6, top - 6, gw + 12, gh + 12, 10);
        frame.lineStyle(3, 0x000000, 1);
        frame.strokeRoundedRect(gx - gw / 2 - 6, top - 6, gw + 12, gh + 12, 10);

        this.heatFill = this.add.image(gx, bottom, ensureGaugeTexture(this, student))
            .setOrigin(0.5, 1)
            .setDisplaySize(gw, gh)
            .setDepth(21);

        const overlay = this.add.graphics().setDepth(22);
        overlay.lineStyle(1, 0xffffff, 0.16);
        for (let i = 1; i < 10; i++) {
            const ty = bottom - (gh * i) / 10;
            overlay.lineBetween(gx - gw / 2, ty, gx + gw / 2, ty);
        }

        const sweetTopY = bottom - (student.sweetMax / 100) * gh;
        const sweetBotY = bottom - (student.sweetMin / 100) * gh;
        overlay.fillStyle(0xfde047, 0.14);
        overlay.fillRect(gx - gw / 2, sweetTopY, gw, sweetBotY - sweetTopY);
        overlay.lineStyle(2, 0xfde047, 0.96);
        overlay.lineBetween(gx - gw / 2, sweetTopY, gx + gw / 2, sweetTopY);
        overlay.lineBetween(gx - gw / 2, sweetBotY, gx + gw / 2, sweetBotY);

        const bx = gx - gw / 2 - 11;
        overlay.lineStyle(5, 0x000000, 0.85);
        overlay.strokePoints([{ x: bx + 5, y: sweetTopY }, { x: bx, y: sweetTopY }, { x: bx, y: sweetBotY }, { x: bx + 5, y: sweetBotY }]);
        overlay.lineStyle(2.5, 0xfde047, 1);
        overlay.strokePoints([{ x: bx + 5, y: sweetTopY }, { x: bx, y: sweetTopY }, { x: bx, y: sweetBotY }, { x: bx + 5, y: sweetBotY }]);

        const sweetMidY = (sweetTopY + sweetBotY) / 2;
        this.add.text(bx - 6, sweetMidY + 3, '黃金\n聊得來區', {
            fontFamily: FONT_UI, fontSize: '10px', fontStyle: '900', color: '#fde047', align: 'right', stroke: '#000', strokeThickness: 3
        }).setOrigin(1, 1).setDepth(22);

        this.zoneBonusTxt = this.add.text(bx - 6, sweetMidY + 3, '', {
            fontFamily: FONT_NUM, fontSize: '16px', fontStyle: '900', color: '#fde047', stroke: '#000', strokeThickness: 4
        }).setOrigin(1, 0).setDepth(22);

        this.heatMarker = this.add.rectangle(gx, bottom, gw + 10, 4, 0xffffff, 1).setStrokeStyle(1.5, 0x000000).setDepth(23);

        this.add.text(gx, top - 24, '🔥 尬度', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#f87171', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(22);

        this.heatPctTxt = this.add.text(gx, bottom + 22, '15%', {
            fontFamily: FONT_NUM, fontSize: '18px', fontStyle: '900', color: '#ffffff', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(22);

        drawComicPanel(this, 18, H - 58, W - 36, 40, { fill: 0x0b0e14, alpha: 0.92, shadow: 4, depth: 20 });
        this.cravingBar = this.add.rectangle(22, H - 38, 0, 32, 0xef4444, 0.6).setOrigin(0, 0.5).setDepth(21);
        this.statusTxt = this.add.text(W / 2, H - 38, '💡 壓住圈圈或空白鍵跟路人搭訕，目標至少 10 位！', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: 'bold', color: '#e7e5e4'
        }).setOrigin(0.5).setDepth(22);
    }

    drawNextPasserbyFromBag() {
        if (!this.passerbyBag.length) {
            this.passerbyBag = PASSERSBY_POOL.slice();
            for (let i = this.passerbyBag.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.passerbyBag[i], this.passerbyBag[j]] = [this.passerbyBag[j], this.passerbyBag[i]];
            }
            if (this.currentPasserby && this.passerbyBag.length > 1 && this.passerbyBag[this.passerbyBag.length - 1].id === this.currentPasserby.id) {
                [this.passerbyBag[0], this.passerbyBag[this.passerbyBag.length - 1]] = [this.passerbyBag[this.passerbyBag.length - 1], this.passerbyBag[0]];
            }
        }
        return this.passerbyBag.pop();
    }

    spawnNextPasserby(animateIn = true) {
        this.currentPasserby = this.drawNextPasserbyFromBag();
        this.passerbyState = 'idle';
        this.chatProgress = 0;
        this.passerbySprite.setTexture(`passerby-${this.currentPasserby.id}-idle`);
        this.passerbyNameTxt.setText(this.currentPasserby.label);
        this.passerbyFrame.setStrokeStyle(4, hexColor(this.currentPasserby.accent));
        if (animateIn) {
            this.tweens.killTweensOf(this.passerbyCard);
            this.passerbyCard.setPosition(this.passerbyX - 180, this.passerbyY).setAlpha(0).setAngle(-5);
            this.tweens.add({
                targets: this.passerbyCard,
                x: this.passerbyX, alpha: 1, angle: 0,
                duration: 280, ease: 'Back.easeOut'
            });
        }
    }

    completeEncounter() {
        const student = GAME_STATE.selectedTarget;
        this.talkCount++;
        this.goalTxt.setText(`${this.talkCount} / ${TALK_GOAL}`);
        if (this.talkCount >= TALK_GOAL) this.goalTxt.setColor('#4ade80');

        const bonus = Math.round(300 * student.scoreMultiplier);
        this.score += bonus;
        this.chatProgress = 0;
        this.passerbyState = 'smile';
        this.passerbySprite.setTexture(`passerby-${this.currentPasserby.id}-smile`);

        audioEngine.playSuccessDing();
        this.joyConfetti.explode(20);
        this.joyTint.setAlpha(0.22);
        this.tweens.add({ targets: this.joyTint, alpha: 0, duration: 600 });

        const reply = audioEngine.pickPasserbyReply(this.currentPasserby, true);
        this.coachTxt.setText(audioEngine.pickJohnsonSuccess());
        this.camTxt.setText(audioEngine.pickCameraLine('ok'));
        this.spawnFloatingText(this.passerbyX, 275, `✅ 成功 +1！(+${bonus})`, '#4ade80');
        this.spawnFloatingText(this.passerbyX, 315, reply, '#fde047', '13.5px');

        this.tweens.add({
            targets: this.passerbyCard,
            x: this.passerbyX + 190, alpha: 0, angle: 5,
            delay: 480, duration: 280, ease: 'Quad.easeIn',
            onComplete: () => {
                if (!this.isGameOver) this.spawnNextPasserby(true);
            }
        });
    }

    rerollZoneBonus() {
        if (this.isGameOver) return;
        const m = rollZoneBonus();
        this.zoneBonus = m;
        this.zoneBonusTxt
            .setText(`x${m.toFixed(1)}`)
            .setColor(m >= 1.8 ? '#fb923c' : (m >= 1.5 ? '#facc15' : '#fef3c7'));
        this.tweens.killTweensOf(this.zoneBonusTxt);
        this.zoneBonusTxt.setScale(1.25);
        this.tweens.add({ targets: this.zoneBonusTxt, scale: 1, duration: 140, ease: 'Quad.easeOut' });
    }

    drawHoldRing(color) {
        const g = this.holdRing;
        const r = this.holdRadius;
        const seg = 16;
        g.clear();
        for (let i = 0; i < seg; i++) {
            const a0 = (i / seg) * Math.PI * 2;
            const a1 = a0 + (Math.PI * 2 / seg) * 0.6;
            g.lineStyle(8, 0x000000, 0.72);
            g.beginPath(); g.arc(0, 0, r, a0, a1); g.strokePath();
            g.lineStyle(4, color, 0.96);
            g.beginPath(); g.arc(0, 0, r, a0, a1); g.strokePath();
        }
        this.holdRingColor = color;
    }

    checkPointerHold(pointer, isInitialDown) {
        if (this.isGameOver || this.isStunned) return;
        const p = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const dist = Phaser.Math.Distance.Between(p.x, p.y, this.holdCenterX, this.holdCenterY);
        if (dist <= this.holdRadius * 1.25) {
            if (!this.isTalking) {
                this.isTalking = true;
                if (isInitialDown) audioEngine.init();
                this.spawnStudentBubble();
                this.camTxt.setText(audioEngine.pickCameraLine('talk'));
            }
        } else if (!this.spaceHeld) {
            this.stopTalking();
        }
    }

    stopTalking() {
        if (this.isTalking && this.talkDuration > 0.35 && !this.isGameOver) {
            this.sweatDrops.explode(Math.min(8, Math.round(3 + this.talkDuration * 2)));
        }
        this.isTalking = false;
        this.talkDuration = 0;
        audioEngine.setTalkSound(false);
    }

    spawnStudentBubble() {
        const student = GAME_STATE.selectedTarget;
        const line = audioEngine.pickStudentLine(student);
        const bx = Phaser.Math.Between(145, 290);
        const by = 640;
        const txt = this.add.text(0, 0, line, {
            fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: INK
        }).setOrigin(0.5);
        const padX = 11;
        const bg = this.add.rectangle(0, 0, txt.width + padX * 2, 26, 0xfef9c3, 0.96).setStrokeStyle(2.5, 0x000000);
        const bubble = this.add.container(bx, by, [bg, txt]).setDepth(28).setScale(0.6);
        this.tweens.add({ targets: bubble, scale: 1, duration: 130, ease: 'Back.easeOut' });
        this.tweens.add({
            targets: bubble, y: by - 60, alpha: 0, duration: 1200, delay: 420,
            onComplete: () => bubble.destroy()
        });
    }

    triggerCringeExplosion() {
        const student = GAME_STATE.selectedTarget;
        this.isTalking = false;
        this.spaceHeld = false;
        this.talkDuration = 0;
        this.isStunned = true;
        this.burnCount++;
        this.combo = 0;
        this.sweetStreak = 0;
        this.sweetStreakNext = SWEET_STREAK.hits;
        this.chatProgress = 0;
        this.score = Math.max(0, this.score - student.burnPenalty);
        audioEngine.setTalkSound(false);

        const spoken = audioEngine.playCringeExplosion(student);
        this.coachTxt.setText(audioEngine.pickJohnsonTaunt());
        this.camTxt.setText(audioEngine.pickCameraLine('burn'));

        // 路人禮貌婉拒走開，絕不糾纏尾隨
        this.passerbySprite.setTexture(`passerby-${this.currentPasserby.id}-leave`);
        const passReply = audioEngine.pickPasserbyReply(this.currentPasserby, false);
        this.spawnFloatingText(this.passerbyX, 290, passReply, '#e2e8f0', '13px');
        this.tweens.add({
            targets: this.passerbyCard,
            x: this.passerbyX + 190, alpha: 0,
            delay: 420, duration: 300,
            onComplete: () => {
                if (!this.isGameOver) this.spawnNextPasserby(true);
            }
        });

        this.cameras.main.shake(380, 0.024);
        this.damageFlash.setAlpha(0.32);
        this.redVignette.setAlpha(1);
        this.burnTint.setAlpha(0.3);
        this.tweens.add({ targets: this.damageFlash, alpha: 0, duration: 360 });
        this.tweens.add({ targets: this.redVignette, alpha: 0, duration: 920, ease: 'Quad.easeIn' });
        this.tweens.add({ targets: this.burnTint, alpha: 0, delay: 750, duration: 320 });
        this.sweatDrops.explode(18);

        this.tweens.killTweensOf(this.meBox);
        this.meBox.setScale(1.22).setAngle(-8);
        this.tweens.add({ targets: this.meBox, scale: 1, angle: 0, duration: 340, ease: 'Back.easeOut' });

        const wrappedShout = wrapCJK(splitShout(spoken), `900 15.5px ${FONT_UI}`, 210);
        this.sbText.setText(`💥 ${wrappedShout}`);
        this.sbSub.setText(`（被側拍大社死！-${student.burnPenalty} 分・禮貌退開）`);
        this.tweens.killTweensOf(this.burst);
        this.burst.setAlpha(1).setScale(0.48).setAngle(-6);
        this.tweens.add({
            targets: this.burst, scale: 1, angle: 0, duration: 210, ease: 'Back.easeOut',
            onComplete: () => {
                this.tweens.add({ targets: this.burst, alpha: 0, delay: 1100, duration: 280 });
            }
        });

        this.spawnFloatingText(this.holdCenterX, this.holdCenterY - 48, `💥 大社死！-${student.burnPenalty}`, '#ef4444');

        this.time.delayedCall(1250, () => {
            this.isStunned = false;
            this.heat = Math.min(this.heat, 55);
        });
    }

    triggerSweetStreak() {
        const student = GAME_STATE.selectedTarget;
        const line = audioEngine.pickJoyLine(student);
        audioEngine.playJoyChime();
        this.joyTint.setAlpha(0.2);
        this.tweens.add({ targets: this.joyTint, alpha: 0, duration: 680 });
        this.joyConfetti.explode(14);
        this.spawnFloatingText(this.passerbyX, 265, `✨ ${line}`, '#fde047');
    }

    spawnFloatingText(x, y, msg, color = '#fde047', fontSize = '18px') {
        const txt = this.add.text(x, y, msg, {
            fontFamily: FONT_UI, fontSize, fontStyle: '900', color, stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5).setDepth(35).setScale(0.7);
        this.tweens.add({ targets: txt, scale: 1, duration: 120, ease: 'Back.easeOut' });
        this.tweens.add({
            targets: txt, y: y - 54, alpha: 0, duration: 820,
            onComplete: () => txt.destroy()
        });
    }

    update(time, delta) {
        if (this.isGameOver) return;
        const dt = delta / 1000;
        const student = GAME_STATE.selectedTarget;
        const W = GAME_W;

        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.timerTxt.setText(`${this.timeLeft.toFixed(1)}s`);
        if (this.timeLeft <= 10) this.timerTxt.setColor('#ef4444');

        const elapsed = Math.floor(60 - this.timeLeft);
        const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
        const ss = String(elapsed % 60).padStart(2, '0');
        this.recTimeTxt.setText(`REC ${mm}:${ss}`);

        const cologneW = Math.max(4, (this.cologneMaxW - 2) * (this.timeLeft / 60));
        this.cologneFill.width = cologneW;
        this.cologneFill.setFillStyle(this.timeLeft <= 10 ? 0xef4444 : 0xf59e0b);

        if (this.timeLeft <= 0) {
            this.finishGame();
            return;
        }

        this.coachTimer += dt;
        if (this.coachTimer >= 5.2 && !this.isStunned) {
            this.coachTimer = 0;
            this.coachTxt.setText(audioEngine.pickJohnsonTip());
        }

        const talkingNow = this.isTalking && !this.isStunned;
        let awkward = false;

        if (!this.isStunned && this.passerbyState === 'idle') {
            this.passerbyCard.y = this.passerbyY + Math.sin(time * 0.004) * 3;
        }

        if (talkingNow) {
            this.idleTime = 0;
            this.talkDuration += dt;
            this.talkBubbleTimer += dt;
            if (this.talkBubbleTimer >= 1.55) {
                this.talkBubbleTimer = 0;
                this.spawnStudentBubble();
            }

            const jitter = 1 + Math.sin(time * 0.015) * 0.14;
            this.heat = Math.min(100, this.heat + student.heatRate * jitter * dt);

            const ratio = this.heat / 100;
            this.auraHalo.setAlpha(0.18 + ratio * 0.28).setScale(2.1 + ratio * 0.5);
            setEmitting(this.talkSparks, true);
            audioEngine.setTalkSound(true, ratio);

            const inSweetSpot = (this.heat >= student.sweetMin);
            const zoneBonus = inSweetSpot ? this.zoneBonus * sweetTierBonus(student, this.heat) : 1.0;

            // 對話進度條累積（在黃金聊得來區速度 x1.45！）
            if (this.passerbyState === 'idle') {
                this.chatProgress += student.talkSpeed * (inSweetSpot ? 1.45 : 1.0) * dt;
                if (this.chatProgress >= 100) {
                    this.completeEncounter();
                }
            }

            if (inSweetSpot && this.heat < 100) {
                this.sweetStreak += dt * SWEET_STREAK.perSec * student.dutyComp;
                if (this.sweetStreak >= this.sweetStreakNext) {
                    this.sweetStreakNext += SWEET_STREAK.hits;
                    this.triggerSweetStreak();
                }
            }

            this.combo += dt * 4 * student.dutyComp;
            if (Math.floor(this.combo) > this.maxCombo) this.maxCombo = Math.floor(this.combo);
            const comboMult = 1 + Math.min(2.0, Math.floor(this.combo) * 0.05);
            const earned = BASE_SCORE_RATE * student.scoreMultiplier * student.dutyComp * zoneBonus * comboMult * dt;
            this.score += earned;

            this.statusTxt.setText(
                inSweetSpot
                    ? `🔥 黃金聊得來區！進度飆升・學分 x${this.zoneBonus.toFixed(1)}！(破百會社死)`
                    : `💬 搭訕進行中… 進度 ${Math.round(this.chatProgress)}%（目標 ${TALK_GOAL} 位！）`
            );
            this.statusTxt.setColor(inSweetSpot ? '#fde047' : '#86efac');

            if (this.heat >= 100) {
                this.triggerCringeExplosion();
            }
        } else {
            this.talkBubbleTimer = 0;
            this.heat = Math.max(0, this.heat - student.coolRate * dt);
            this.auraHalo.setAlpha(0.1 + Math.sin(time * 0.004) * 0.03).setScale(2.0);
            setEmitting(this.talkSparks, false);

            if (!this.isStunned) {
                this.idleTime += dt;
                const maxSafeIdle = 2.0;
                const ratio = Math.min(1, this.idleTime / maxSafeIdle);
                this.cravingBar.width = ratio * (W - 40);

                if (this.idleTime >= maxSafeIdle) {
                    awkward = true;
                    this.combo = 0;
                    const penaltyRate = 30 * student.scoreMultiplier;
                    this.score = Math.max(0, this.score - penaltyRate * dt);
                    this.statusTxt.setText(`⚠️ 發呆超過 2 秒！十個人還沒湊滿咧！扣分中`);
                    this.statusTxt.setColor('#fca5a5');

                    this.depriveTicks += dt;
                    if (this.depriveTicks >= 0.95) {
                        this.depriveTicks = 0;
                        audioEngine.playAwkwardWarning();
                        this.spawnFloatingText(this.holdCenterX, this.holdCenterY, '冷場扣分！', '#f87171');
                    }
                } else {
                    this.statusTxt.setText(`👆 壓住圈圈／空白鍵搭訕（已搭訕 ${this.talkCount}/${TALK_GOAL} 位）`);
                    this.statusTxt.setColor('#e7e5e4');
                }
            } else {
                this.statusTxt.setText('😵 大社死硬直中… 助教特寫拍攝中！');
                this.statusTxt.setColor('#f87171');
            }
        }

        // Update chat progress bar visual
        const pct = Phaser.Math.Clamp(this.chatProgress, 0, 100);
        this.chatBarFill.width = Math.max(2, (pct / 100) * 228);
        this.chatBarFill.setFillStyle(pct >= 75 ? 0xfbbf24 : 0x22c55e);
        this.chatBarLbl.setText(`對話進度 ${Math.round(pct)}%`);

        if (this.isTalking) this.cravingBar.width = 0;
        this.awkwardVignette.setAlpha(awkward
            ? 0.24 + Math.sin(time * 0.008) * 0.1
            : Phaser.Math.Linear(this.awkwardVignette.alpha, 0, 0.1));

        if (!this.isStunned && this.heat >= student.sweetMin && this.heat < 100) {
            this.goldenTime += dt;
        }
        if (this.heat < student.sweetMin - SWEET_STREAK.grace) {
            this.sweetStreak = 0;
            this.sweetStreakNext = SWEET_STREAK.hits;
        }

        const nearBurn = this.heat > student.sweetMax;
        let ringColor = 0xfbbf24;
        if (this.isStunned) ringColor = 0xef4444;
        else if (talkingNow) {
            if (nearBurn) ringColor = 0xef4444;
            else if (this.heat >= student.sweetMin) ringColor = 0xfde047;
            else ringColor = 0x4ade80;
        }
        if (ringColor !== this.holdRingColor) this.drawHoldRing(ringColor);
        this.holdZone.setScale(Phaser.Math.Linear(this.holdZone.scaleX, talkingNow ? 0.93 : 1, 0.2));
        this.holdLabel.setAlpha(Phaser.Math.Linear(this.holdLabel.alpha, talkingNow ? 0.35 : 1, 0.15));

        const fillH = Math.max(2, (this.heat / 100) * this.gaugeH);
        const texW = this.heatFill.frame.width;
        const texH = this.heatFill.frame.height;
        const cropH = (texH * fillH) / this.gaugeH;
        this.heatFill.setCrop(0, texH - cropH, texW, cropH);
        this.heatMarker.y = this.gaugeY + this.gaugeH / 2 - fillH;
        this.heatPctTxt.setText(`${Math.round(this.heat)}%`);
        this.heatPctTxt.setColor(nearBurn ? '#f87171' : '#ffffff');
        this.gaugeDanger.setAlpha(nearBurn ? 0.4 + Math.sin(time * 0.025) * 0.25 : 0);

        this.scoreTxt.setText(`${Math.floor(this.score)}`);
        this.comboTxt.setText(this.combo >= 2 ? `🔥 連聊 Combo x${Math.floor(this.combo)}` : '');
    }

    finishGame() {
        this.isGameOver = true;
        audioEngine.setTalkSound(false);
        GAME_STATE.lastResult = {
            score: Math.floor(this.score),
            target: GAME_STATE.selectedTarget,
            talkCount: this.talkCount,
            burnCount: this.burnCount,
            maxCombo: this.maxCombo,
            goldenTime: this.goldenTime.toFixed(1)
        };
        this.cameras.main.fadeOut(480, 0, 0, 0);
        this.time.delayedCall(500, () => this.scene.start('ResultScene'));
    }
}
