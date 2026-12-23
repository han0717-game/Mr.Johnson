// ----------------------------------------------------------------------------
// SCENE F: RESULT SCENE (結業證書與社死戰績結算)
// ----------------------------------------------------------------------------
class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ResultScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;
        const res = GAME_STATE.lastResult || {
            score: 0,
            target: WEIRD_TARGETS[0],
            talkCount: 0,
            burnCount: 0,
            maxCombo: 0,
            goldenTime: '0.0'
        };
        const passed = (res.talkCount || 0) >= TALK_GOAL;

        this.cameras.main.fadeIn(380, 0, 0, 0);

        const bg = addArtImage(this, 'bg-play');
        kenBurns(this, bg, { x: W / 2, y: 380 }, 1.05, 10000, true);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.38, grain: 0.12 });
        this.add.rectangle(W / 2, H / 2, W, H, 0x0b1220, 0.42).setDepth(10);

        let rankTitle = '【未滿十人・學費照扣菜鳥】';
        let rankQuote = '「強生老師：十個都沒搭到？助教先把這段剪成下期反面教材！想退費？門都沒有！」';
        let rankColor = '#94a3b8';

        if (passed && res.score >= 16000) {
            rankTitle = '【達標神級・搭訕大師】';
            rankQuote = '「十人輕鬆破關、全程零冷場！助教拍到手痠，老師現在反而想拜你為師！」';
            rankColor = '#fbbf24';
        } else if (passed) {
            rankTitle = '【順利達標・實戰班合格】';
            rankQuote = '「恭喜成功搭訕十位以上！雖然被側拍到幾次僵硬微笑，總算對得起學費了！」';
            rankColor = '#4ade80';
        } else if ((res.talkCount || 0) >= 5) {
            rankTitle = '【差一點達標・禮貌退場王】';
            rankQuote = '「雖然還沒湊滿十個，至少都有禮貌退開換下一位，下次控溫再穩一點！」';
            rankColor = '#38bdf8';
        }

        this.shareResult = { ...res, rankTitle, rankColor };
        this.makeShareImage();

        drawComicPanel(this, 18, 90, W - 36, 788, { fill: 0x0b0e14, alpha: 0.92, accent: 0xd97706, accentAlpha: 0.8, shadow: 8, depth: 20 });

        this.add.text(W / 2, 128, '⏱ 60 秒下課・街頭實戰結業證書', {
            fontFamily: FONT_UI, fontSize: '16px', fontStyle: 'bold', color: '#f59e0b'
        }).setOrigin(0.5).setDepth(21);

        const rankTxt = this.add.text(W / 2, 168, rankTitle, {
            fontFamily: FONT_UI, fontSize: '25px', fontStyle: '900', color: rankColor, stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setDepth(21).setShadow(4, 4, '#000', 0, true, false);

        this.add.text(W / 2, 212, '最終實戰總學分', {
            fontFamily: FONT_UI, fontSize: '14px', color: '#a8a29e'
        }).setOrigin(0.5).setDepth(21);

        const scoreNum = this.add.text(W / 2, 266, '0', {
            fontFamily: FONT_NUM, fontSize: '72px', fontStyle: '900', color: '#fef08a', stroke: '#000', strokeThickness: 7
        }).setOrigin(0.5).setDepth(21).setShadow(5, 5, '#000', 0, true, false);

        // Target card
        const targetCard = this.createTargetCard(W, 326, res.target);

        // Stats rows
        const statY = 446;
        const stats = [
            { label: '🎯 完成搭訕人數（目標 10 位）', val: `${res.talkCount || 0} / ${TALK_GOAL} 位 ${passed ? '✅' : '❌'}` },
            { label: '✨ 黃金聊得來區停留', val: `${res.goldenTime} 秒` },
            { label: '💥 被側拍社死次數', val: `${res.burnCount} 次` }
        ];
        const statRows = stats.map((st, i) => {
            const y = statY + i * 46;
            return [
                this.add.rectangle(W / 2, y, W - 84, 38, 0x161b26, 0.92).setStrokeStyle(2, 0x000000).setDepth(21),
                this.add.text(56, y, st.label, { fontFamily: FONT_UI, fontSize: '14px', color: '#d6d3d1' }).setOrigin(0, 0.5).setDepth(22),
                this.add.text(W - 56, y, st.val, { fontFamily: FONT_UI, fontSize: '15px', fontStyle: 'bold', color: '#fbbf24' }).setOrigin(1, 0.5).setDepth(22)
            ];
        });
        statRows.unshift(targetCard);

        // Quote panel
        const quoteFont = `italic bold 13.5px ${FONT_UI}`;
        drawComicPanel(this, 42, 574, W - 84, 72, { fill: PAPER, alpha: 0.97, shadow: 5, halftone: true, depth: 21 });
        this.add.text(W / 2, 610, wrapCJK(rankQuote, quoteFont, W - 114), {
            fontFamily: FONT_UI, fontSize: '13.5px', fontStyle: 'italic bold', color: INK, align: 'center', lineSpacing: 4
        }).setOrigin(0.5).setDepth(22);

        // Share diploma button（對齊《街友本色 I》暗紅分享按鈕）
        const btnShare = createComicButton(this, W / 2, 694, W - 84, 46, '📣 分享戰績（下載結業證書）', {
            fill: 0xb91c1c, color: '#ffffff', fontSize: '18.5px', shadow: 4, border: 2.5, shine: 0.12, depth: 25
        });
        btnShare.on('pointerup', () => this.downloadShareImage());

        // Action buttons
        const btnRetry = createComicButton(this, W / 2, 768, W - 84, 52, '再選怪人挑戰十個', { fontSize: '19.5px', icon: true, iconScale: 1.0 });
        btnRetry.on('pointerdown', () => {
            audioEngine.playSprayClick();
            this.scene.start('SelectTargetScene');
        });

        const btnHome = createComicButton(this, W / 2, 834, W - 84, 44, '🎬 回到遊戲封面', {
            fill: 0x1f2937, color: '#e5e7eb', fontSize: '16px', shadow: 5, shine: 0.06
        });
        btnHome.on('pointerdown', () => this.scene.start('CoverScene'));

        // Entrance animations
        rankTxt.setScale(2.0).setAlpha(0);
        this.tweens.add({
            targets: rankTxt, scale: 1, alpha: 1, delay: 220, duration: 360, ease: 'Back.easeOut',
            onComplete: () => this.cameras.main.shake(130, 0.006)
        });
        this.tweens.addCounter({
            from: 0, to: res.score, delay: 280, duration: 1150, ease: 'Cubic.easeOut',
            onUpdate: tw => scoreNum.setText(`${Math.floor(tw.getValue())}`)
        });
        statRows.forEach((row, i) => {
            row.forEach(o => {
                const tx = o.x;
                o.setAlpha(0).setX(tx + 38);
                this.tweens.add({ targets: o, alpha: 1, x: tx, delay: 480 + i * 100, duration: 260, ease: 'Quad.easeOut' });
            });
        });
    }

    createTargetCard(W, top, target) {
        const x = 42;
        const w = W - 84;
        const h = 92;
        const color = target.accentHex;
        const parts = drawComicPanel(this, x, top, w, h, {
            fill: 0x161b26, alpha: 0.95, shadow: 5, border: 2.5, accent: color, accentAlpha: 0.55, depth: 21
        });
        const avKey = this.textures.exists(`img-avatar-${target.id}`) ? `img-avatar-${target.id}` : `avatar-${target.id}`;
        const avScale = this.textures.exists(`img-avatar-${target.id}`) ? 0.41 : 0.49;
        parts.push(
            this.add.rectangle(x, top + h / 2, 8, h, color, 1).setOrigin(0, 0.5).setDepth(22),
            this.add.rectangle(x + 48, top + h / 2, 68, 68, 0x0b0e14, 1).setStrokeStyle(2.5, color).setDepth(22),
            this.add.image(x + 48, top + h / 2, avKey).setScale(avScale).setDepth(22),
            this.add.text(x + 92, top + 20, '本次扮演學生', {
                fontFamily: FONT_UI, fontSize: '12px', fontStyle: 'bold', color: '#a8a29e'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + w - 16, top + 20, `${target.difficultyLabel} ${target.stars}`, {
                fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: target.badgeColor
            }).setOrigin(1, 0.5).setDepth(22),
            this.add.text(x + 92, top + 48, `【${target.name}】`, {
                fontFamily: FONT_UI, fontSize: '18px', fontStyle: '900', color: target.badgeColor, stroke: '#000', strokeThickness: 4
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + 92, top + 74, `學分倍率 x${target.scoreMultiplier.toFixed(1)} · 聊得來區 ${target.sweetMax - target.sweetMin}%`, {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#fbbf24'
            }).setOrigin(0, 0.5).setDepth(22)
        );
        return parts;
    }

    makeShareImage() {
        this.shareImage = null;
        ShareKit.makeImage(this.shareResult)
            .then(file => { this.shareImage = file; })
            .catch(() => { this.shareImage = false; });
    }

    downloadShareImage() {
        if (!this.shareImage) {
            this.showToast(this.shareImage === false ? '戰績圖產生失敗，請稍後重試' : '戰績圖正在產生中，請再按一次');
            if (this.shareImage === false) this.makeShareImage();
            return;
        }
        ShareKit.download(this.shareImage);
        this.showToast(ShareKit.isMobile()
            ? '結業證書已下載！\niPhone 可於「檔案」App 查看並分享'
            : '結業證書已下載！快傳給朋友笑一下！', 5000);
    }

    showToast(msg, duration = 3800) {
        if (this.toast) this.toast.destroy();
        const text = this.add.text(0, 0, msg, {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: 'bold', color: '#fef3c7', align: 'center', lineSpacing: 3
        }).setOrigin(0.5);
        const bg = this.add.rectangle(0, 0, text.width + 28, text.height + 14, 0x0b0e14, 0.94).setStrokeStyle(2, 0xf59e0b, 0.9);
        this.toast = this.add.container(GAME_W / 2, 916, [bg, text]).setDepth(60).setAlpha(0);
        this.tweens.add({ targets: this.toast, alpha: 1, duration: 160 });
        this.tweens.add({ targets: this.toast, alpha: 0, delay: duration, duration: 400 });
    }
}
