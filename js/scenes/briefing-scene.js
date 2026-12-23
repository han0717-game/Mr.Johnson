// ----------------------------------------------------------------------------
// SCENE C: BRIEFING SCENE (選完角色後，與其他怪人集合於捷運站前聽強生訓話)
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
        this.cameras.main.fadeIn(320, 0, 0, 0);

        // Clean bright MRT station & department store plaza
        addArtImage(this, 'bg-plaza', 0);
        addDaylightMotes(this, { density: 0.9 });
        addFilmFinish(this, { vignette: 0.18, grain: 0.1 });

        // Top: Mr. Johnson & Cameraman standing in front of MRT Exit
        const jAvKey = this.textures.exists('img-avatar-johnson') ? 'img-avatar-johnson' : 'avatar-johnson';
        const jScale = this.textures.exists('img-avatar-johnson') ? 0.86 : 1.05;
        const jGroup = this.add.container(220, 290, [
            this.add.rectangle(6, 6, 152, 152, 0x000000, 0.72),
            this.add.rectangle(0, 0, 152, 152, PAPER, 1).setStrokeStyle(4, 0x000000),
            this.add.image(0, 0, jAvKey).setScale(jScale),
            this.add.rectangle(0, 0, 140, 140).setStrokeStyle(3, 0xf59e0b),
            addTagLabel(this, 0, -82, '強生老師', { fontSize: '14px', fill: 0xb91c1c, angle: -3, padX: 12, padY: 3 })
        ]).setDepth(12);
        this.tweens.add({ targets: jGroup, y: 282, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // Assistant cameraman filming on the right side!
        const camGroup = this.add.container(422, 318, [
            this.add.rectangle(5, 5, 108, 108, 0x000000, 0.7),
            this.add.rectangle(0, 0, 108, 108, 0x0b0e14, 1).setStrokeStyle(3.5, 0xef4444),
            this.add.image(0, 0, 'avatar-cameraman').setScale(0.76),
            addTagLabel(this, 0, -60, '● REC 助教側拍', { fontSize: '11px', fill: 0xdc2626, angle: 3, padX: 8, padY: 2 })
        ]).setDepth(12);
        this.recDot = this.add.circle(468, 258, 5, 0xff2222, 1).setDepth(15);
        this.tweens.add({ targets: this.recDot, alpha: 0.15, duration: 500, yoyo: true, repeat: -1 });
        this.tweens.add({ targets: camGroup, y: 312, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        // Lineup of YOU + the other 5 weird students in front of the MRT station!
        const others = WEIRD_TARGETS.filter(t => t.id !== me.id);
        const squad = [me, ...others];
        const slots = [
            { x: 74, y: 556, s: 1.0 },
            { x: 162, y: 562, s: 0.84 },
            { x: 244, y: 562, s: 0.84 },
            { x: 326, y: 562, s: 0.84 },
            { x: 408, y: 562, s: 0.84 },
            { x: 478, y: 562, s: 0.78 }
        ];
        squad.forEach((stu, i) => {
            const p = slots[i];
            const isMe = stu.id === me.id;
            const avKey = this.textures.exists(`img-avatar-${stu.id}`) ? `img-avatar-${stu.id}` : `avatar-${stu.id}`;
            const size = isMe ? 88 : 70;
            const c = this.add.container(p.x, p.y, [
                this.add.rectangle(4, 4, size, size, 0x000000, 0.7),
                this.add.rectangle(0, 0, size, size, isMe ? 0xfbbf24 : 0x0b0e14, 1).setStrokeStyle(3.5, isMe ? 0x000000 : stu.accentHex),
                this.add.image(0, 0, avKey).setDisplaySize(size - 8, size - 8),
                isMe
                    ? addTagLabel(this, 0, -size / 2 - 14, '你', { fontSize: '12px', fill: 0xf59e0b, color: '#0b0b0b', padX: 8, padY: 1 })
                    : this.add.rectangle(0, 0, 1, 1, 0x000000, 0),
                this.add.text(0, size / 2 + 12, stu.shortName, {
                    fontFamily: FONT_UI, fontSize: isMe ? '11.5px' : '10px', fontStyle: '900',
                    color: isMe ? '#fde047' : '#ffffff', stroke: '#000', strokeThickness: 3.5
                }).setOrigin(0.5)
            ]).setDepth(isMe ? 14 : 11);
            this.tweens.add({
                targets: c,
                y: p.y - (isMe ? 6 : 3),
                duration: 1000 + i * 160,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        // Mission speech slides from Mr. Johnson
        this.slides = [
            {
                speaker: '強生老師・集合訓話',
                text: `「好！${me.shortName} 跟其他五位都到齊啦！\n我們現在站在乾淨明亮的捷運百貨商圈前，\n旁邊助教已經架好手機全程側拍了！」`
            },
            {
                speaker: '今日任務：至少搭訕十個！',
                text: `「今天要帶你們去搭訕女生！\n每個人在 60 秒內『至少給我搭訕十個』！\n開口別忘了招牌台詞：『我沒有要推銷喔！』」`
            },
            {
                speaker: '實戰規則提醒',
                text: `「我會在旁邊即時指導！尬度太高前快閉嘴降溫，\n破百當場大社死（而且助教會拉近特寫喔）！\n對方若趕時間說沒興趣，立刻禮貌退開換下一位！」`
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
            fill: PAPER, alpha: 0.97, shadow: 7, border: 3.5, halftone: true, depth: 20
        });

        this.speakerTag = null;
        this.storyTxt = this.add.text(this.boxX + 20, this.boxY + 34, '', {
            fontFamily: FONT_UI, fontSize: '16px', fontStyle: 'bold', color: INK, lineSpacing: 9
        }).setDepth(22);

        this.nextPrompt = this.add.text(this.boxX + this.boxW - 18, this.boxY + this.boxH - 20, '點擊繼續 ▶', {
            fontFamily: FONT_UI, fontSize: '14px', fontStyle: '900', color: '#b91c1c'
        }).setOrigin(1, 0.5).setDepth(22);
        this.tweens.add({ targets: this.nextPrompt, alpha: 0.35, duration: 550, yoyo: true, repeat: -1 });

        this.progressDots = this.slides.map((_, i) =>
            this.add.circle(this.boxX + 26 + i * 18, this.boxY + this.boxH - 20, 5, 0xb91c1c, 1)
                .setStrokeStyle(2, 0x000000).setDepth(22)
        );

        // Quick skip button
        const skipBtn = createComicButton(this, 78, 50, 118, 34, '直接開拍 ⏭', {
            fill: 0x111827, color: '#e5e7eb', fontSize: '13px', shadow: 4, border: 2.5, shine: 0.06, depth: 30
        });
        skipBtn.on('pointerdown', (pointer, x, y, event) => {
            event.stopPropagation();
            this.startMission();
        });

        this.showSlide(0);

        this.input.on('pointerdown', () => {
            if (this.typing) {
                this.finishTyping();
                return;
            }
            this.slideIdx++;
            if (this.slideIdx < this.slides.length) {
                this.showSlide(this.slideIdx);
            } else {
                this.startMission();
            }
        });
    }

    showSlide(idx) {
        const s = this.slides[idx];
        audioEngine.playSprayClick();
        if (this.speakerTag) this.speakerTag.destroy();
        this.speakerTag = addTagLabel(this, 0, this.boxY, s.speaker, { fontSize: '15px', fill: 0xb91c1c, angle: -2, depth: 23 });
        this.speakerTag.x = this.boxX + 14 + this.speakerTag.boxW / 2;
        this.progressDots.forEach((dot, i) => dot.setFillStyle(i === idx ? 0xb91c1c : 0xd6cdb4, 1));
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
            delay: 26,
            loop: true,
            callback: () => {
                this.typedLen++;
                this.storyTxt.setText(this.fullText.slice(0, this.typedLen));
                if (this.typedLen >= this.fullText.length) this.finishTyping();
            }
        });
    }

    finishTyping() {
        if (this.typeTimer) {
            this.typeTimer.remove();
            this.typeTimer = null;
        }
        this.storyTxt.setText(this.fullText);
        this.typing = false;
        this.nextPrompt.setVisible(true);
    }

    startMission() {
        audioEngine.playSprayClick();
        this.cameras.main.fadeOut(320, 0, 0, 0);
        this.time.delayedCall(330, () => this.scene.start('PlayScene'));
    }
}
