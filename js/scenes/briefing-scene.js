// ----------------------------------------------------------------------------
// SCENE C: BRIEFING SCENE（仿《街友本色 II》多人物同台：全員全身站在捷運廣場聽訓）
// ----------------------------------------------------------------------------
class BriefingScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BriefingScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;
        const me = GAME_STATE.selectedTarget;
        this.cameras.main.fadeIn(300, 224, 242, 254);

        addArtImage(this, 'bg-plaza', 0);
        addDaylightMotes(this, { density: 0.85 });
        addFilmFinish(this, { vignette: 0.06, grain: 0.03 });
        drawViewfinderCorners(this, 14, 14, W - 28, H - 28, { len: 24, color: 0xffffff, depth: 9 });

        const footOrigin = FULL_SIZE.footY / FULL_SIZE.h;

        // 講師 Mr.Johnson（站立於西門站 6 號出口右側彩虹廣場前督軍訓話，完整露出後方「西門站 出口6」地標！）
        const jX = 282, jY = 556;
        const jk = ComicSprites.johnsonKey(this, 'coach');
        const jScale = ComicSprites.scaleForHeight(this, jk.key, jk.isReal, 226);
        this.add.ellipse(jX, jY, 86, 16, 0x0f172a, 0.34).setDepth(2);
        const john = this.add.image(jX, jY, jk.key)
            .setOrigin(0.5, jk.isReal ? 1 : footOrigin).setScale(jScale).setDepth(4);
        addTagLabel(this, jX, jY - 238, '講師 Mr.Johnson', { fontSize: '11.5px', fill: 0x0284c7, angle: -2, padX: 10, padY: 2, depth: 5 });
        this.tweens.add({ targets: john, scaleY: jScale * 1.016, duration: 950, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // 攝影助教（站在右側拿穩定器對準大家全程側拍）
        const cX = 444, cY = 558;
        const ck = ComicSprites.cameramanKey(this);
        const cScale = ComicSprites.scaleForHeight(this, ck.key, ck.isReal, 218);
        this.add.ellipse(cX, cY, 80, 16, 0x0f172a, 0.34).setDepth(2);
        const cam = this.add.image(cX, cY, ck.key)
            .setOrigin(0.5, ck.isReal ? 1 : footOrigin).setScale(cScale).setDepth(4);
        const beamX = cX - 42, beamY = cY - 148;
        const beamAngle = Math.atan2(615 - beamY, 232 - beamX);
        const beam = this.add.image(beamX, beamY, 'fx-cam-beam')
            .setOrigin(0, 0.5).setRotation(beamAngle).setDisplaySize(280, 145).setAlpha(0.24).setDepth(3.5);
        this.tweens.add({ targets: beam, alpha: 0.12, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        this.recDot = this.add.circle(cX - 24, cY - 232, 5, 0xff2222, 1).setDepth(6);
        addTagLabel(this, cX + 12, cY - 232, 'REC 節目錄影', { fontSize: '11px', fill: 0xe11d48, angle: 2, padX: 8, padY: 2, depth: 5 });
        this.tweens.add({ targets: this.recDot, alpha: 0.15, duration: 480, yoyo: true, repeat: -1 });
        this.tweens.add({ targets: cam, scaleY: cScale * 1.015, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // 全員 6 位真正手繪全身怪人學生站成半圓排在前景！
        const others = WEIRD_TARGETS.filter(t => t.id !== me.id);
        const squad = [others[0], others[1], me, others[2], others[3], others[4]];
        const slots = [
            { x: 54, y: 696, h: 196, d: 6.1 },
            { x: 132, y: 716, h: 214, d: 6.5 },
            { x: 224, y: 738, h: 256, d: 7.5 }, // 你！站 C 位最大隻！
            { x: 320, y: 722, h: 214, d: 6.6 },
            { x: 404, y: 706, h: 204, d: 6.3 },
            { x: 482, y: 698, h: 196, d: 6.1 }
        ];
        squad.forEach((stu, i) => {
            const p = slots[i];
            const isMe = stu.id === me.id;
            const sk = ComicSprites.studentKey(this, stu.id, isMe ? 'talk' : 'idle');
            const dispH = ComicSprites.targetHeight(stu.id, p.h);
            const sc = ComicSprites.scaleForHeight(this, sk.key, sk.isReal, dispH);
            this.add.ellipse(p.x, p.y, dispH * 0.42, 18, 0x0f172a, isMe ? 0.48 : 0.34).setDepth(p.d - 0.3);
            if (isMe) {
                const ring = this.add.ellipse(p.x, p.y, 88, 22).setStrokeStyle(3, 0xffd60a, 0.95).setDepth(p.d - 0.2);
                this.tweens.add({ targets: ring, scaleX: 1.15, scaleY: 1.15, alpha: 0.35, duration: 700, yoyo: true, repeat: -1 });
            }
            const spr = this.add.image(p.x, p.y, sk.key)
                .setOrigin(0.5, sk.isReal ? 1 : footOrigin).setScale(sc).setDepth(p.d);
            if (isMe) {
                addTagLabel(this, p.x, p.y - dispH - 18, '你', { fontSize: '12px', fill: 0xffd60a, color: '#0f172a', padX: 9, padY: 1, depth: 8 });
            }
            this.tweens.add({
                targets: spr, y: p.y - (isMe ? 6 : 3),
                duration: 950 + i * 160, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });
        });

        // Mission speech slides from Mr. Johnson (fictional comedy premise)
        this.slides = [
            {
                speaker: '虛構講師 Mr.Johnson・廣場行前熱身',
                text: `「好！${me.shortName} 跟其他五位帶著《話術筆記》的學員都到齊啦！\n我們站在西門站 6 號出口彩虹地景前準備開錄，\n助教已經架好超大毛茸麥克風準備拍你們的搞笑實戰畫面！」`
            },
            {
                speaker: 'Mr.Johnson 的謎之自信（其實大家只想安靜逛街！）',
                text: `「待會試著去跟 ${ENCOUNTER_TOTAL} 位路人女生大方自我介紹吧！\n照手冊念完總該有機會聊起來吧（才怪）——\n就算對方皺眉不想理人，也先笑著把台詞講完試試看！」`
            },
            {
                speaker: '綜藝喜劇免責聲明・純屬娛樂',
                text: `「要是把氣氛搞到徹底冷場——不管是被巡邏員警禮貌勸導、\n被路人拍成迷因短片、還是當場石化，劇組會先在旁邊忍笑！\n助教也會把你的糗樣剪進 NG 精華合輯，現在出發！」`
            }
        ];

        this.slideIdx = 0;
        this.typing = false;
        this.typeTimer = null;

        this.boxX = 16;
        this.boxY = H - 196;
        this.boxW = W - 32;
        this.boxH = 176;
        drawComicPanel(this, this.boxX, this.boxY, this.boxW, this.boxH, {
            fill: PAPER, alpha: 0.98, accent: 0x0284c7, shadow: 7, border: 3.5, halftone: true, depth: 20
        });

        this.speakerTag = null;
        this.storyTxt = this.add.text(this.boxX + 20, this.boxY + 34, '', {
            fontFamily: FONT_UI, fontSize: '16px', fontStyle: 'bold', color: INK, lineSpacing: 9
        }).setDepth(22);

        this.nextPrompt = this.add.text(this.boxX + this.boxW - 18, this.boxY + this.boxH - 20, '點擊繼續 ▶', {
            fontFamily: FONT_UI, fontSize: '14px', fontStyle: '900', color: '#e11d48'
        }).setOrigin(1, 0.5).setDepth(22);
        this.tweens.add({ targets: this.nextPrompt, alpha: 0.35, duration: 550, yoyo: true, repeat: -1 });

        this.progressDots = this.slides.map((_, i) =>
            this.add.circle(this.boxX + 26 + i * 18, this.boxY + this.boxH - 20, 5, 0x0284c7, 1)
                .setStrokeStyle(2, 0x0f172a).setDepth(22)
        );

        const skipBtn = createComicButton(this, 84, 52, 134, 46, '直接開拍 ⏭', {
            fill: 0x0284c7, color: '#ffffff', fontSize: '14px', shadow: 4, border: 2.5, shine: 0.14, depth: 30
        });
        skipBtn.on('pointerdown', (pointer, x, y, event) => {
            event.stopPropagation();
            this.startMission();
        });

        this.showSlide(0);

        this.input.on('pointerdown', () => {
            if (this.typing) { this.finishTyping(); return; }
            this.slideIdx++;
            if (this.slideIdx < this.slides.length) this.showSlide(this.slideIdx);
            else this.startMission();
        });
    }

    spawnBgWalkers() {
        for (let i = 0; i < 4; i++) {
            const dir = i % 2 === 0 ? 1 : -1;
            const y = 492 + (i % 2) * 14;
            const w = this.add.image(dir > 0 ? -40 + i * 140 : GAME_W + 40 - i * 120, y, `spr-bg-walker-${i % 3}`)
                .setOrigin(0.5, 1).setScale(0.52).setAlpha(0.55).setDepth(1.2);
            this.tweens.add({
                targets: w, x: dir > 0 ? GAME_W + 50 : -50,
                duration: 14000 + i * 3200, repeat: -1, ease: 'Linear',
                onRepeat: () => { w.x = dir > 0 ? -50 : GAME_W + 50; }
            });
        }
    }

    showSlide(idx) {
        const s = this.slides[idx];
        audioEngine.playSprayClick();
        if (this.speakerTag) this.speakerTag.destroy();
        this.speakerTag = addTagLabel(this, 0, this.boxY, s.speaker, { fontSize: '14.5px', fill: 0xe11d48, angle: -2, depth: 23 });
        this.speakerTag.x = this.boxX + 14 + this.speakerTag.boxW / 2;
        this.progressDots.forEach((dot, i) => dot.setFillStyle(i === idx ? 0x0284c7 : 0xcbd5e1, 1));
        this.nextPrompt.setText(idx === this.slides.length - 1 ? '🔥 開始搭訕挑戰！ ▶' : '點擊繼續 ▶');
        this.typeText(s.text);
    }

    typeText(fullText) {
        if (this.typeTimer) this.typeTimer.remove();
        this.fullText = fullText;
        this.typedLen = 0;
        this.typing = true;
        this.storyTxt.setText('');
        this.nextPrompt.setVisible(false);
        this.typeTimer = this.time.addEvent({
            delay: 26, loop: true,
            callback: () => {
                this.typedLen++;
                this.storyTxt.setText(this.fullText.slice(0, this.typedLen));
                if (this.typedLen >= this.fullText.length) this.finishTyping();
            }
        });
    }

    finishTyping() {
        if (this.typeTimer) { this.typeTimer.remove(); this.typeTimer = null; }
        this.storyTxt.setText(this.fullText);
        this.typing = false;
        this.nextPrompt.setVisible(true);
    }

    startMission() {
        audioEngine.playSprayClick();
        this.cameras.main.fadeOut(280, 224, 242, 254);
        this.time.delayedCall(330, () => this.scene.start('PlayScene'));
    }
}
