// ----------------------------------------------------------------------------
// SCENE E: MAIN GAMEPLAY SCENE（仿《街友本色 II》多人物同台實戰舞台！）
// 左後：Mr. Johnson 現場指導｜右後：助教手持攝影機與 REC 光束｜前景：你 vs 路人進退場｜背景：散步人潮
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
        this.cameras.main.fadeIn(280, 224, 242, 254);

        this.timeLeft = 60.0;
        this.score = 0;
        this.heat = 15;
        this.chatProgress = 0;
        this.talkCount = 0;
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
        this.passerbyState = 'idle';

        // 1. 乾淨明亮的捷運站與百貨商圈背景 + 遠處逛街人潮
        addArtImage(this, 'bg-play', 0);
        this.spawnBgWalkers();

        // 2. 全身多人物活體舞台（腳踩人行道花崗岩地磚 + 地面陰影）
        this.createLiveStage(student);

        // 粒子效果
        this.talkSparks = this.add.particles(255, 515, 'fx-spark', {
            speedX: { min: -70, max: 70 }, speedY: { min: -115, max: -35 },
            scale: { start: 0.52, end: 0 }, alpha: { start: 1, end: 0 },
            lifespan: { min: 320, max: 580 }, frequency: 95, emitting: false, blendMode: ADD
        }).setDepth(9);

        this.sweatDrops = this.add.particles(156, 462, 'fx-sweat', {
            speedX: { min: -55, max: 75 }, speedY: { min: -120, max: -40 },
            gravityY: 220, scale: { start: 0.78, end: 0.2 }, alpha: { start: 0.94, end: 0 },
            lifespan: 680, emitting: false
        }).setDepth(25);

        this.joyConfetti = this.add.particles(316, 420, 'fx-confetti', {
            speedX: { min: -140, max: 140 }, speedY: { min: -150, max: -30 },
            gravityY: 170, rotate: { min: 0, max: 360 },
            scale: { start: 0.95, end: 0.2 }, alpha: { start: 1, end: 0 },
            lifespan: 950, emitting: false
        }).setDepth(14);

        addDaylightMotes(this, { density: 0.85 });
        addFilmFinish(this, { vignette: 0.06, grain: 0.03 });
        drawViewfinderCorners(this, 10, 162, W - 20, H - 230, { len: 18, color: 0xffffff, alpha: 0.72, depth: 9 });

        this.joyTint = this.add.rectangle(W / 2, H / 2, W, H, 0xfbbf24, 1).setBlendMode(ADD).setAlpha(0).setDepth(6);
        this.damageFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xff0000, 1).setAlpha(0).setDepth(30);
        this.redVignette = this.add.image(W / 2, H / 2, 'fx-vignette-red').setDisplaySize(W, H).setAlpha(0).setDepth(30);
        this.awkwardVignette = this.add.image(W / 2, H / 2, 'fx-vignette-red').setDisplaySize(W, H).setAlpha(0).setDepth(12);

        // 3. Press & Hold Zone（移至前景廣場中央下方，不擋到任何全身角色！）
        this.holdCenterX = W * 0.45;
        this.holdCenterY = H * 0.81;
        this.holdRadius = 68;

        this.holdZone = this.add.container(this.holdCenterX, this.holdCenterY).setDepth(16);
        this.holdRing = this.add.graphics();
        this.holdCore = this.add.image(0, 0, glowKey(this, 0x0284c7)).setBlendMode(ADD).setScale(0.48).setAlpha(0.48);
        const holdDot = this.add.circle(0, 0, 8, 0xffffff, 0.98).setStrokeStyle(3, 0x0f172a, 1);
        this.holdZone.add([
            this.add.circle(0, 0, this.holdRadius, 0x0284c7, 0.28).setStrokeStyle(2, 0xffffff, 0.55),
            this.holdRing,
            this.holdCore,
            holdDot
        ]);
        this.drawHoldRing(0xffd60a);
        this.tweens.add({ targets: this.holdRing, angle: 360, duration: 9000, repeat: -1 });
        this.tweens.add({ targets: this.holdCore, scale: 0.74, alpha: 0.24, duration: 680, yoyo: true, repeat: -1 });

        this.holdLabel = this.add.text(this.holdCenterX, this.holdCenterY + this.holdRadius + 16,
            '👆 壓住此處（或空白鍵）上前搭訕・集滿進度 +1 位', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#0f172a',
            backgroundColor: '#fffdf7', padding: { x: 8, y: 2 }, align: 'center'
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
                    this.setStudentPose('talk');
                    this.spawnStudentBubble();
                }
            }
        };
        const onKeyUp = (e) => {
            if (e.code === 'Space') { this.spaceHeld = false; this.stopTalking(); }
        };
        const onLoseFocus = () => { this.spaceHeld = false; this.stopTalking(); };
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

        // 4. HUD + Mr. Johnson 指導條 + 助教側拍框 + 尬度計
        this.createHUD(W, H, student);
        this.createCoachAndCameraStrips(W);
        this.createGauges(W, H, student);

        this.rerollZoneBonus();
        this.time.addEvent({ delay: ZONE_BONUS.rerollMs, loop: true, callback: () => this.rerollZoneBonus() });

        // 5. 社死漫畫爆炸對話框（指向你）
        const burstX = 270;
        const burstY = 318;
        this.burst = this.add.container(burstX, burstY).setDepth(40).setAlpha(0);
        const burstGfx = this.add.graphics();
        drawShoutBurst(burstGfx, 316, 174, {
            baseX: -72, baseY: 66, x: 156 - burstX, y: 472 - burstY
        });
        this.sbText = this.add.text(0, -14, '', {
            fontFamily: FONT_UI, fontSize: '15.5px', fontStyle: '900', color: '#c81e1e', align: 'center', lineSpacing: 3
        }).setOrigin(0.5);
        this.sbSub = this.add.text(0, 36, '', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: INK
        }).setOrigin(0.5);
        this.burst.add([burstGfx, this.sbText, this.sbSub]);

        this.spawnNextPasserby(false);
    }

    spawnBgWalkers() {
        for (let i = 0; i < 4; i++) {
            const dir = i % 2 === 0 ? 1 : -1;
            const y = 492 + (i % 2) * 14;
            const w = this.add.image(dir > 0 ? -40 + i * 140 : GAME_W + 40 - i * 120, y, `spr-bg-walker-${i % 3}`)
                .setOrigin(0.5, 1).setScale(0.5).setAlpha(0.55).setDepth(1.0);
            this.tweens.add({
                targets: w, x: dir > 0 ? GAME_W + 50 : -50,
                duration: 14000 + i * 3200, repeat: -1, ease: 'Linear',
                onRepeat: () => { w.x = dir > 0 ? -50 : GAME_W + 50; }
            });
        }
    }

    createLiveStage(student) {
        const footOrigin = FULL_SIZE.footY / FULL_SIZE.h;

        // 1. 中後左：Mr. Johnson 站在場邊指導！
        this.johnsonBaseX = 72;
        this.johnsonBaseY = 588;
        this.johnsonCoachRef = ComicSprites.johnsonKey(this, 'coach');
        this.johnsonFacepalmRef = ComicSprites.johnsonKey(this, 'facepalm');
        this.johnsonBaseScale = ComicSprites.scaleForHeight(this, this.johnsonCoachRef.key, this.johnsonCoachRef.isReal, 224);
        this.johnsonFacepalmScale = ComicSprites.scaleForHeight(this, this.johnsonFacepalmRef.key, this.johnsonFacepalmRef.isReal, 224);
        this.add.ellipse(this.johnsonBaseX, this.johnsonBaseY, 84, 16, 0x0f172a, 0.34).setDepth(1.9);
        this.johnsonSpr = this.add.image(this.johnsonBaseX, this.johnsonBaseY, this.johnsonCoachRef.key)
            .setOrigin(0.5, this.johnsonCoachRef.isReal ? 1 : footOrigin).setScale(this.johnsonBaseScale).setDepth(2.2);
        this.tweens.add({
            targets: this.johnsonSpr, scaleY: this.johnsonBaseScale * 1.02,
            duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 2. 中後右：助教攝影師全身站場邊，紅色 REC 光束對準前景的你！
        this.stuBaseX = 160;
        this.stuBaseY = 674;
        this.camBaseX = 432;
        this.camBaseY = 592;
        this.add.ellipse(this.camBaseX, this.camBaseY, 72, 16, 0x0f172a, 0.32).setDepth(1.9);
        this.camSpr = this.add.image(this.camBaseX, this.camBaseY, 'spr-cameraman')
            .setOrigin(0.5, footOrigin).setScale(0.76 / SPRITE_RES).setDepth(2.2);
        this.camBeamBaseX = this.camBaseX - 59;
        this.camBeamBaseY = this.camBaseY - 144;
        const beamAngle = Math.atan2((this.stuBaseY - 154) - this.camBeamBaseY, this.stuBaseX - this.camBeamBaseX);
        this.camBeam = this.add.image(this.camBeamBaseX, this.camBeamBaseY, 'fx-cam-beam')
            .setOrigin(0, 0.5).setRotation(beamAngle).setDisplaySize(290, 145).setAlpha(0.3).setDepth(2.0);
        this.tweens.add({
            targets: this.camBeam, alpha: 0.16, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 3. 前景左中：你（所選的真正手繪怪人學員立繪，面向右側路人）
        this.stuRef = ComicSprites.studentKey(this, student.id, 'idle');
        const stuDispH = ComicSprites.targetHeight(student.id, 272);
        this.stuBaseScale = ComicSprites.scaleForHeight(this, this.stuRef.key, this.stuRef.isReal, stuDispH);
        this.add.ellipse(this.stuBaseX, this.stuBaseY, stuDispH * 0.42, 20, 0x0f172a, 0.44).setDepth(3.0);
        this.auraHalo = this.add.image(this.stuBaseX, this.stuBaseY - stuDispH * 0.48, glowKey(this, student.accentHex))
            .setBlendMode(ADD).setScale(1.35).setAlpha(0.16).setDepth(2.9);
        this.stuSpr = this.add.image(this.stuBaseX, this.stuBaseY, this.stuRef.key)
            .setOrigin(0.5, this.stuRef.isReal ? 1 : footOrigin).setScale(this.stuBaseScale).setDepth(3.5);
        addTagLabel(this, this.stuBaseX, this.stuBaseY + 12, `你：${student.shortName}`, {
            fontSize: '10.5px', fill: 0xffd60a, color: '#0f172a', padX: 7, padY: 1, depth: 5
        });

        // 4. 前景右中：虛構成年百貨路人（會從右側走進場、聊天微笑、禮貌揮手走離！）
        this.pbStandX = 330;
        this.pbBaseY = 676;
        this.pbShadow = this.add.ellipse(this.pbStandX, this.pbBaseY, 86, 18, 0x0f172a, 0.4).setDepth(3.0);
        this.pbSpr = this.add.image(this.pbStandX, this.pbBaseY, `spr-pb-${PASSERSBY_POOL[0].id}-idle`)
            .setOrigin(0.5, footOrigin).setScale(0.96 / SPRITE_RES).setDepth(3.6);
        this.pbNameTag = this.add.text(this.pbStandX, this.pbBaseY + 13, '', {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#ffffff', stroke: '#000', strokeThickness: 3.5
        }).setOrigin(0.5).setDepth(5);

        // 路人頭上精巧對話進度條（清爽白底綜藝卡）
        const cbY = 392;
        drawComicPanel(this, this.pbStandX - 78, cbY - 11, 156, 22, { fill: PAPER, alpha: 0.96, shadow: 3, border: 2.5, depth: 18 });
        this.chatBarFill = this.add.rectangle(this.pbStandX - 75, cbY, 2, 16, 0x10b981, 1).setOrigin(0, 0.5).setDepth(19);
        this.chatBarLbl = this.add.text(this.pbStandX, cbY, '對話 0%', {
            fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#0f172a'
        }).setOrigin(0.5).setDepth(20);
    }

    setStudentPose(pose) {
        const student = GAME_STATE.selectedTarget;
        if (this.stuRef && this.stuRef.isReal) {
            if (pose === 'talk') {
                this.stuSpr.setAngle(3).setTint(0xffffff);
            } else if (pose === 'cringe') {
                this.stuSpr.setAngle(-6).setTint(0xff9999);
            } else {
                this.stuSpr.setAngle(0).clearTint();
            }
            return;
        }
        this.stuSpr.setTexture(`spr-stu-${student.id}-${pose}`);
    }

    createHUD(W, H, student) {
        const top = 44;
        drawComicPanel(this, 10, top, W - 20, 114, { fill: PAPER, alpha: 0.97, accent: 0x0284c7, accentAlpha: 0.85, shadow: 5, depth: 20 });

        this.add.text(24, top + 12, '⏱ 剩餘時間', { fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#475569' }).setDepth(21);
        this.timerTxt = this.add.text(24, top + 26, '60.0s', { fontFamily: FONT_NUM, fontSize: '33px', fontStyle: '800', color: '#e11d48', stroke: '#0f172a', strokeThickness: 2 }).setDepth(21);

        this.add.text(W / 2 - 4, top + 12, '🎯 搭訕目標', { fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#475569' }).setOrigin(0.5, 0).setDepth(21);
        this.goalTxt = this.add.text(W / 2 - 4, top + 26, `0 / ${TALK_GOAL}`, { fontFamily: FONT_NUM, fontSize: '33px', fontStyle: '800', color: '#0284c7', stroke: '#0f172a', strokeThickness: 2 }).setOrigin(0.5, 0).setDepth(21);

        this.add.text(W - 24, top + 12, `🏆 學分 (${student.shortName} x${student.scoreMultiplier.toFixed(1)})`, { fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#475569' }).setOrigin(1, 0).setDepth(21);
        this.scoreTxt = this.add.text(W - 24, top + 24, '0', { fontFamily: FONT_NUM, fontSize: '35px', fontStyle: '800', color: '#059669', stroke: '#0f172a', strokeThickness: 2 }).setOrigin(1, 0).setDepth(21);

        this.comboTxt = this.add.text(W - 24, top + 76, '', { fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#e11d48' }).setOrigin(1, 0).setDepth(21);

        this.add.text(24, top + 80, '古龍水殘量', { fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#334155' }).setDepth(21);
        const barX = 94, barY = top + 89, barW = 146;
        this.cologneMaxW = barW;
        this.add.rectangle(barX, barY, barW, 12, 0xe2e8f0, 1).setOrigin(0, 0.5).setStrokeStyle(2, 0x0f172a).setDepth(21);
        this.cologneFill = this.add.rectangle(barX + 1, barY, barW - 2, 8, 0x0284c7, 1).setOrigin(0, 0.5).setDepth(22);
        this.cologneCap = this.add.rectangle(barX + barW + 4, barY, 7, 16, 0x0f172a, 1).setDepth(22);
    }

    createCoachAndCameraStrips(W) {
        const y = 190;
        // 左條：陽光黃色「Mr. Johnson 指導」綜藝貼紙
        drawComicPanel(this, 10, y - 22, 256, 44, { fill: 0xfef9c3, alpha: 0.98, shadow: 4, border: 2.5, accent: 0x0f172a, accentAlpha: 0.2, depth: 20 });
        const avKey = this.textures.exists('img-avatar-johnson') ? 'img-avatar-johnson' : 'avatar-johnson';
        const avScale = this.textures.exists('img-avatar-johnson') ? 0.22 : 0.32;
        this.add.rectangle(34, y, 36, 36, 0xffffff, 1).setStrokeStyle(2.5, 0x0f172a).setDepth(21);
        this.add.image(34, y, avKey).setScale(avScale).setDepth(22);
        this.coachTxt = this.add.text(58, y, audioEngine.pickJohnsonTip(), {
            fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#0f172a'
        }).setOrigin(0, 0.5).setDepth(22);

        // 右條：白底 REC 側拍監控貼紙
        drawComicPanel(this, W - 262, y - 22, 252, 44, { fill: PAPER, alpha: 0.98, shadow: 4, border: 2.5, accent: 0xe11d48, accentAlpha: 0.85, depth: 20 });
        this.add.image(W - 236, y, 'avatar-cameraman').setScale(0.28).setDepth(22);
        this.recDot = this.add.circle(W - 208, y - 10, 4.5, 0xe11d48, 1).setDepth(23);
        this.tweens.add({ targets: this.recDot, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });
        this.recTimeTxt = this.add.text(W - 198, y - 10, 'REC 00:00', { fontFamily: FONT_NUM, fontSize: '10.5px', fontStyle: '800', color: '#e11d48' }).setOrigin(0, 0.5).setDepth(22);
        this.camTxt = this.add.text(W - 208, y + 9, audioEngine.pickCameraLine('idle'), { fontFamily: FONT_UI, fontSize: '11px', fontStyle: 'bold', color: '#0f172a' }).setOrigin(0, 0.5).setDepth(22);
    }

    createGauges(W, H, student) {
        const gx = W - 36, gy = H * 0.54, gh = 300, gw = 22;
        const top = gy - gh / 2, bottom = gy + gh / 2;
        this.gaugeX = gx; this.gaugeY = gy; this.gaugeH = gh;

        this.gaugeDanger = this.add.image(gx, gy, glowKey(this, 0xe11d48)).setBlendMode(ADD).setDisplaySize(gw * 5, gh * 1.3).setAlpha(0).setDepth(19);
        const frame = this.add.graphics().setDepth(20);
        frame.fillStyle(0x0f172a, 0.9); frame.fillRoundedRect(gx - gw / 2 - 6 + 4, top - 6 + 4, gw + 12, gh + 12, 10);
        frame.fillStyle(PAPER, 0.98); frame.fillRoundedRect(gx - gw / 2 - 6, top - 6, gw + 12, gh + 12, 10);
        frame.lineStyle(3, 0x0f172a, 1); frame.strokeRoundedRect(gx - gw / 2 - 6, top - 6, gw + 12, gh + 12, 10);

        this.heatFill = this.add.image(gx, bottom, ensureGaugeTexture(this, student)).setOrigin(0.5, 1).setDisplaySize(gw, gh).setDepth(21);

        const overlay = this.add.graphics().setDepth(22);
        overlay.lineStyle(1, 0x0f172a, 0.22);
        for (let i = 1; i < 10; i++) { const ty = bottom - (gh * i) / 10; overlay.lineBetween(gx - gw / 2, ty, gx + gw / 2, ty); }
        const sweetTopY = bottom - (student.sweetMax / 100) * gh;
        const sweetBotY = bottom - (student.sweetMin / 100) * gh;
        overlay.fillStyle(0xffd60a, 0.18); overlay.fillRect(gx - gw / 2, sweetTopY, gw, sweetBotY - sweetTopY);
        overlay.lineStyle(2.5, 0x0f172a, 0.95);
        overlay.lineBetween(gx - gw / 2, sweetTopY, gx + gw / 2, sweetTopY);
        overlay.lineBetween(gx - gw / 2, sweetBotY, gx + gw / 2, sweetBotY);

        const bx = gx - gw / 2 - 11;
        overlay.lineStyle(5, 0xffffff, 0.9);
        overlay.strokePoints([{ x: bx + 5, y: sweetTopY }, { x: bx, y: sweetTopY }, { x: bx, y: sweetBotY }, { x: bx + 5, y: sweetBotY }]);
        overlay.lineStyle(2.5, 0x0f172a, 1);
        overlay.strokePoints([{ x: bx + 5, y: sweetTopY }, { x: bx, y: sweetTopY }, { x: bx, y: sweetBotY }, { x: bx + 5, y: sweetBotY }]);

        const sweetMidY = (sweetTopY + sweetBotY) / 2;
        this.add.text(bx - 6, sweetMidY + 3, '黃金\n聊得來區', { fontFamily: FONT_UI, fontSize: '10px', fontStyle: '900', color: '#0f172a', backgroundColor: '#fef08a', padding: { x: 3, y: 1 }, align: 'right' }).setOrigin(1, 1).setDepth(22);
        this.zoneBonusTxt = this.add.text(bx - 6, sweetMidY + 5, '', { fontFamily: FONT_NUM, fontSize: '16px', fontStyle: '800', color: '#e11d48', stroke: '#ffffff', strokeThickness: 4 }).setOrigin(1, 0).setDepth(22);
        this.heatMarker = this.add.rectangle(gx, bottom, gw + 10, 4, 0xffffff, 1).setStrokeStyle(2, 0x0f172a).setDepth(23);

        this.add.text(gx, top - 24, '🔥 尬度', { fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#e11d48', backgroundColor: '#fffdf7', padding: { x: 5, y: 1 } }).setOrigin(0.5).setDepth(22);
        this.heatPctTxt = this.add.text(gx, bottom + 22, '15%', { fontFamily: FONT_NUM, fontSize: '17px', fontStyle: '800', color: '#0f172a', backgroundColor: '#fffdf7', padding: { x: 5, y: 1 } }).setOrigin(0.5).setDepth(22);

        drawComicPanel(this, 18, H - 58, W - 36, 40, { fill: PAPER, alpha: 0.98, shadow: 4, border: 3, depth: 20 });
        this.cravingBar = this.add.rectangle(22, H - 38, 0, 32, 0xfda4af, 0.85).setOrigin(0, 0.5).setDepth(21);
        this.statusTxt = this.add.text(W / 2, H - 38, '💡 壓住圈圈或空白鍵上前搭訕，目標至少 10 位！', { fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#0f172a' }).setOrigin(0.5).setDepth(22);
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

    // 路人從右側廣場走進場（含走路起伏與陰影同步）
    spawnNextPasserby(animateIn = true) {
        this.currentPasserby = this.drawNextPasserbyFromBag();
        this.passerbyState = 'idle';
        this.chatProgress = 0;
        this.pbSpr.setTexture(`spr-pb-${this.currentPasserby.id}-idle`);
        this.pbNameTag.setText(this.currentPasserby.label);
        this.tweens.killTweensOf([this.pbSpr, this.pbShadow, this.pbNameTag]);
        if (animateIn) {
            this.pbSpr.setPosition(GAME_W + 60, this.pbBaseY).setAlpha(1);
            this.pbShadow.setPosition(GAME_W + 60, this.pbBaseY);
            this.pbNameTag.setPosition(GAME_W + 60, this.pbBaseY + 13);
            this.tweens.add({ targets: [this.pbSpr, this.pbShadow, this.pbNameTag], x: this.pbStandX, duration: 380, ease: 'Sine.easeOut' });
            this.tweens.add({ targets: this.pbSpr, y: this.pbBaseY - 10, duration: 120, yoyo: true, repeat: 1 });
        } else {
            this.pbSpr.setPosition(this.pbStandX, this.pbBaseY).setAlpha(1);
            this.pbShadow.setPosition(this.pbStandX, this.pbBaseY);
            this.pbNameTag.setPosition(this.pbStandX, this.pbBaseY + 13);
        }
    }

    completeEncounter() {
        const student = GAME_STATE.selectedTarget;
        this.talkCount++;
        this.goalTxt.setText(`${this.talkCount} / ${TALK_GOAL}`);
        if (this.talkCount >= TALK_GOAL) this.goalTxt.setColor('#059669');

        const bonus = Math.round(300 * student.scoreMultiplier);
        this.score += bonus;
        this.chatProgress = 0;
        this.passerbyState = 'smile';
        this.pbSpr.setTexture(`spr-pb-${this.currentPasserby.id}-smile`);

        audioEngine.playSuccessDing();
        this.joyConfetti.explode(20);
        this.joyTint.setAlpha(0.2);
        this.tweens.add({ targets: this.joyTint, alpha: 0, duration: 600 });

        const reply = audioEngine.pickPasserbyReply(this.currentPasserby, true);
        this.coachTxt.setText(audioEngine.pickJohnsonSuccess());
        this.camTxt.setText(audioEngine.pickCameraLine('ok'));
        this.spawnFloatingText(this.pbStandX, 340, `✅ 成功 +1！(+${bonus})`, '#4ade80');
        this.spawnFloatingText(this.pbStandX, 376, reply, '#fde047', '13px');

        this.tweens.add({ targets: this.pbSpr, y: this.pbBaseY - 14, duration: 140, yoyo: true });
        this.tweens.add({
            targets: [this.pbSpr, this.pbShadow, this.pbNameTag],
            x: GAME_W + 90, delay: 460, duration: 360, ease: 'Sine.easeIn',
            onComplete: () => { if (!this.isGameOver) this.spawnNextPasserby(true); }
        });
    }

    rerollZoneBonus() {
        if (this.isGameOver) return;
        const m = rollZoneBonus();
        this.zoneBonus = m;
        this.zoneBonusTxt.setText(`x${m.toFixed(1)}`).setColor(m >= 1.8 ? '#e11d48' : (m >= 1.5 ? '#d97706' : '#0284c7'));
        this.tweens.killTweensOf(this.zoneBonusTxt);
        this.zoneBonusTxt.setScale(1.25);
        this.tweens.add({ targets: this.zoneBonusTxt, scale: 1, duration: 140, ease: 'Quad.easeOut' });
    }

    drawHoldRing(color) {
        const g = this.holdRing, r = this.holdRadius, seg = 16;
        g.clear();
        for (let i = 0; i < seg; i++) {
            const a0 = (i / seg) * Math.PI * 2, a1 = a0 + (Math.PI * 2 / seg) * 0.6;
            g.lineStyle(8, 0x000000, 0.72); g.beginPath(); g.arc(0, 0, r, a0, a1); g.strokePath();
            g.lineStyle(4, color, 0.96); g.beginPath(); g.arc(0, 0, r, a0, a1); g.strokePath();
        }
        this.holdRingColor = color;
    }

    checkPointerHold(pointer, isInitialDown) {
        if (this.isGameOver || this.isStunned) return;
        const p = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const dist = Phaser.Math.Distance.Between(p.x, p.y, this.holdCenterX, this.holdCenterY);
        if (dist <= this.holdRadius * 1.3) {
            if (!this.isTalking) {
                this.isTalking = true;
                if (isInitialDown) audioEngine.init();
                this.setStudentPose('talk');
                this.spawnStudentBubble();
                this.camTxt.setText(audioEngine.pickCameraLine('talk'));
            }
        } else if (!this.spaceHeld) this.stopTalking();
    }

    stopTalking() {
        if (this.isTalking && this.talkDuration > 0.35 && !this.isGameOver) {
            this.sweatDrops.explode(Math.min(8, Math.round(3 + this.talkDuration * 2)));
        }
        this.isTalking = false;
        this.talkDuration = 0;
        if (!this.isStunned) this.setStudentPose('idle');
        audioEngine.setTalkSound(false);
    }

    spawnStudentBubble() {
        const student = GAME_STATE.selectedTarget;
        const line = audioEngine.pickStudentLine(student);
        const bx = Phaser.Math.Between(126, 226);
        const by = 432;
        const txt = this.add.text(0, 0, line, { fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: INK }).setOrigin(0.5);
        const bg = this.add.rectangle(0, 0, txt.width + 20, 26, 0xfef9c3, 0.96).setStrokeStyle(2.5, 0x000000);
        const bubble = this.add.container(bx, by, [bg, txt]).setDepth(28).setScale(0.6);
        this.tweens.add({ targets: bubble, scale: 1, duration: 130, ease: 'Back.easeOut' });
        this.tweens.add({ targets: bubble, y: by - 58, alpha: 0, duration: 1200, delay: 420, onComplete: () => bubble.destroy() });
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

        // 你切換為崩潰社死姿勢！Mr. Johnson 扶額吐槽！助教衝前一步拍特寫！
        this.setStudentPose('cringe');
        this.johnsonSpr.setTexture(this.johnsonFacepalmRef.key).setScale(this.johnsonFacepalmScale).setAngle(-3);
        this.tweens.add({ targets: this.camSpr, x: this.camBaseX - 36, duration: 220, yoyo: true, hold: 780, ease: 'Sine.easeOut' });
        this.tweens.add({ targets: this.camBeam, x: this.camBeamBaseX - 36, alpha: 0.78, duration: 220, yoyo: true, hold: 780, ease: 'Sine.easeOut' });

        // 路人轉身禮貌離開
        this.pbSpr.setTexture(`spr-pb-${this.currentPasserby.id}-leave`);
        const passReply = audioEngine.pickPasserbyReply(this.currentPasserby, false);
        this.spawnFloatingText(this.pbStandX, 342, passReply, '#e2e8f0', '12.5px');
        this.tweens.add({
            targets: [this.pbSpr, this.pbShadow, this.pbNameTag],
            x: GAME_W + 90, delay: 420, duration: 360,
            onComplete: () => { if (!this.isGameOver) this.spawnNextPasserby(true); }
        });

        this.cameras.main.shake(380, 0.024);
        this.damageFlash.setAlpha(0.32);
        this.redVignette.setAlpha(1);
        this.tweens.add({ targets: this.damageFlash, alpha: 0, duration: 360 });
        this.tweens.add({ targets: this.redVignette, alpha: 0, duration: 920, ease: 'Quad.easeIn' });
        this.sweatDrops.explode(18);

        const wrappedShout = wrapCJK(splitShout(spoken), `900 15.5px ${FONT_UI}`, 210);
        this.sbText.setText(`💥 ${wrappedShout}`);
        this.sbSub.setText(`（被側拍大社死！-${student.burnPenalty} 分・禮貌退開）`);
        this.tweens.killTweensOf(this.burst);
        this.burst.setAlpha(1).setScale(0.48).setAngle(-6);
        this.tweens.add({
            targets: this.burst, scale: 1, angle: 0, duration: 210, ease: 'Back.easeOut',
            onComplete: () => this.tweens.add({ targets: this.burst, alpha: 0, delay: 1100, duration: 280 })
        });

        this.spawnFloatingText(this.holdCenterX, this.holdCenterY - 40, `💥 大社死！-${student.burnPenalty}`, '#ef4444');

        this.time.delayedCall(1250, () => {
            this.isStunned = false;
            this.heat = Math.min(this.heat, 55);
            this.setStudentPose('idle');
            this.johnsonSpr.setTexture(this.johnsonCoachRef.key).setScale(this.johnsonBaseScale).setAngle(0);
        });
    }

    triggerSweetStreak() {
        const student = GAME_STATE.selectedTarget;
        const line = audioEngine.pickJoyLine(student);
        audioEngine.playJoyChime();
        this.joyTint.setAlpha(0.2);
        this.tweens.add({ targets: this.joyTint, alpha: 0, duration: 680 });
        this.joyConfetti.explode(14);
        this.spawnFloatingText(this.stuBaseX, 392, `✨ ${line}`, '#fde047');
    }

    spawnFloatingText(x, y, msg, color = '#fde047', fontSize = '18px') {
        const txt = this.add.text(x, y, msg, { fontFamily: FONT_UI, fontSize, fontStyle: '900', color, stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setDepth(35).setScale(0.7);
        this.tweens.add({ targets: txt, scale: 1, duration: 120, ease: 'Back.easeOut' });
        this.tweens.add({ targets: txt, y: y - 54, alpha: 0, duration: 820, onComplete: () => txt.destroy() });
    }

    update(time, delta) {
        if (this.isGameOver) return;
        const dt = delta / 1000;
        const student = GAME_STATE.selectedTarget;
        const W = GAME_W;

        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.timerTxt.setText(`${this.timeLeft.toFixed(1)}s`);
        if (this.timeLeft <= 10) this.timerTxt.setColor('#dc2626');

        const elapsed = Math.floor(60 - this.timeLeft);
        this.recTimeTxt.setText(`REC ${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`);

        const cologneW = Math.max(4, (this.cologneMaxW - 2) * (this.timeLeft / 60));
        this.cologneFill.width = cologneW;
        this.cologneFill.setFillStyle(this.timeLeft <= 10 ? 0xe11d48 : 0x0284c7);

        if (this.timeLeft <= 0) { this.finishGame(); return; }

        this.coachTimer += dt;
        if (this.coachTimer >= 5.2 && !this.isStunned) {
            this.coachTimer = 0;
            this.coachTxt.setText(audioEngine.pickJohnsonTip());
        }

        const talkingNow = this.isTalking && !this.isStunned;
        let awkward = false;

        // 角色生動呼吸與前進傾身
        if (!this.isStunned) {
            this.stuSpr.x = Phaser.Math.Linear(this.stuSpr.x, talkingNow ? this.stuBaseX + 22 : this.stuBaseX, 0.16);
            this.stuSpr.y = this.stuBaseY + (talkingNow ? Math.sin(time * 0.025) * 3 : Math.sin(time * 0.004) * 2);
        }

        if (talkingNow) {
            this.idleTime = 0;
            this.talkDuration += dt;
            this.talkBubbleTimer += dt;
            if (this.talkBubbleTimer >= 1.55) { this.talkBubbleTimer = 0; this.spawnStudentBubble(); }

            const jitter = 1 + Math.sin(time * 0.015) * 0.14;
            this.heat = Math.min(100, this.heat + student.heatRate * jitter * dt);

            const ratio = this.heat / 100;
            this.auraHalo.setAlpha(0.18 + ratio * 0.28).setScale(1.4 + ratio * 0.4);
            setEmitting(this.talkSparks, true);
            audioEngine.setTalkSound(true, ratio);

            const inSweetSpot = (this.heat >= student.sweetMin);
            const zoneBonus = inSweetSpot ? this.zoneBonus * sweetTierBonus(student, this.heat) : 1.0;

            if (this.passerbyState === 'idle') {
                this.chatProgress += student.talkSpeed * (inSweetSpot ? 1.45 : 1.0) * dt;
                if (this.chatProgress >= 100) this.completeEncounter();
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

            this.statusTxt.setText(inSweetSpot
                ? `🔥 黃金聊得來區！進度飆升・學分 x${this.zoneBonus.toFixed(1)}！(破百會社死)`
                : `💬 搭訕進行中… 進度 ${Math.round(this.chatProgress)}%（目標 ${TALK_GOAL} 位！）`);
            this.statusTxt.setColor(inSweetSpot ? '#b45309' : '#047857');

            if (this.heat >= 100) this.triggerCringeExplosion();
        } else {
            this.talkBubbleTimer = 0;
            this.heat = Math.max(0, this.heat - student.coolRate * dt);
            this.auraHalo.setAlpha(0.1 + Math.sin(time * 0.004) * 0.03).setScale(1.3);
            setEmitting(this.talkSparks, false);

            if (!this.isStunned) {
                this.idleTime += dt;
                const maxSafeIdle = 2.0;
                this.cravingBar.width = Math.min(1, this.idleTime / maxSafeIdle) * (W - 40);

                if (this.idleTime >= maxSafeIdle) {
                    awkward = true;
                    this.combo = 0;
                    this.score = Math.max(0, this.score - 30 * student.scoreMultiplier * dt);
                    this.statusTxt.setText('⚠️ 發呆超過 2 秒！十個人還沒湊滿咧！扣分中');
                    this.statusTxt.setColor('#be123c');
                    this.depriveTicks += dt;
                    if (this.depriveTicks >= 0.95) {
                        this.depriveTicks = 0;
                        audioEngine.playAwkwardWarning();
                        this.spawnFloatingText(this.holdCenterX, this.holdCenterY, '冷場扣分！', '#f87171');
                    }
                } else {
                    this.statusTxt.setText(`👆 壓住圈圈／空白鍵搭訕（已搭訕 ${this.talkCount}/${TALK_GOAL} 位）`);
                    this.statusTxt.setColor('#0f172a');
                }
            } else {
                this.statusTxt.setText('😵 大社死硬直中… 助教特寫拍攝中！');
                this.statusTxt.setColor('#e11d48');
            }
        }

        const pct = Phaser.Math.Clamp(this.chatProgress, 0, 100);
        this.chatBarFill.width = Math.max(2, (pct / 100) * 150);
        this.chatBarFill.setFillStyle(pct >= 75 ? 0xfbbf24 : 0x22c55e);
        this.chatBarLbl.setText(`對話 ${Math.round(pct)}%`);

        if (this.isTalking) this.cravingBar.width = 0;
        this.awkwardVignette.setAlpha(awkward ? 0.24 + Math.sin(time * 0.008) * 0.1 : Phaser.Math.Linear(this.awkwardVignette.alpha, 0, 0.1));

        if (!this.isStunned && this.heat >= student.sweetMin && this.heat < 100) this.goldenTime += dt;
        if (this.heat < student.sweetMin - SWEET_STREAK.grace) { this.sweetStreak = 0; this.sweetStreakNext = SWEET_STREAK.hits; }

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
        const texW = this.heatFill.frame.width, texH = this.heatFill.frame.height;
        const cropH = (texH * fillH) / this.gaugeH;
        this.heatFill.setCrop(0, texH - cropH, texW, cropH);
        this.heatMarker.y = this.gaugeY + this.gaugeH / 2 - fillH;
        this.heatPctTxt.setText(`${Math.round(this.heat)}%`);
        this.heatPctTxt.setColor(nearBurn ? '#e11d48' : '#0f172a');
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
        this.cameras.main.fadeOut(420, 224, 242, 254);
        this.time.delayedCall(500, () => this.scene.start('ResultScene'));
    }
}
