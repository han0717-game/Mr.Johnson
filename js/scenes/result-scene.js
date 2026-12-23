// ----------------------------------------------------------------------------
// SCENE F: RESULT SCENE（陽光綜藝官方結業證書 — 晴空奶油紙 × 珊瑚印章，告別暗黑風）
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

        this.cameras.main.fadeIn(320, 224, 242, 254);

        const bg = addArtImage(this, 'bg-play');
        kenBurns(this, bg, { x: W / 2, y: 380 }, 1.04, 10000, true);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.08, grain: 0.03 });
        this.add.rectangle(W / 2, H / 2, W, H, 0xbae6fd, 0.36).setDepth(10);

        let rankTitle = '【未滿十人・學費照扣菜鳥】';
        let rankQuote = '「Mr. Johnson：十個都沒搭到？助教先把這段剪成下期反面教材！想退費？門都沒有！」';
        let rankColor = '#475569';

        if (passed && res.score >= 16000) {
            rankTitle = '【達標神級・搭訕大師】';
            rankQuote = '「十人輕鬆破關、全程零冷場！助教拍到手痠，老師現在反而想拜你為師！」';
            rankColor = '#d97706';
        } else if (passed) {
            rankTitle = '【順利達標・實戰班合格】';
            rankQuote = '「恭喜成功搭訕十位以上！雖然被側拍到幾次僵硬微笑，總算對得起學費了！」';
            rankColor = '#059669';
        } else if ((res.talkCount || 0) >= 5) {
            rankTitle = '【差一點達標・禮貌退場王】';
            rankQuote = '「雖然還沒湊滿十個，至少都有禮貌退開換下一位，下次控溫再穩一點！」';
            rankColor = '#0284c7';
        }

        this.shareResult = { ...res, rankTitle, rankColor };
        this.makeShareImage();

        drawComicPanel(this, 18, 90, W - 36, 788, {
            fill: PAPER, alpha: 0.98, accent: 0x0284c7, accentAlpha: 0.9, shadow: 8, halftone: true, depth: 20
        });
        addTagLabel(this, W / 2, 90, '● ON AIR・60 秒下課結業證書', {
            fontSize: '13.5px', fill: 0x0284c7, color: '#ffffff', angle: -1.5, padX: 16, padY: 4, depth: 24
        });

        const rankTxt = this.add.text(W / 2, 158, rankTitle, {
            fontFamily: FONT_UI, fontSize: '25px', fontStyle: '900', color: rankColor, stroke: '#ffffff', strokeThickness: 5
        }).setOrigin(0.5).setDepth(21);

        this.add.text(W / 2, 206, '最終實戰總學分', {
            fontFamily: FONT_UI, fontSize: '14px', fontStyle: '900', color: '#475569'
        }).setOrigin(0.5).setDepth(21);

        const scoreNum = this.add.text(W / 2, 260, '0', {
            fontFamily: FONT_NUM, fontSize: '70px', fontStyle: '800', color: '#e11d48', stroke: '#0f172a', strokeThickness: 6
        }).setOrigin(0.5).setDepth(21).setShadow(4, 4, '#0f172a', 0, true, false);

        // Target card
        const targetCard = this.createTargetCard(W, 322, res.target);

        // Stats rows (pale sky cards with crisp navy ink)
        const statY = 442;
        const stats = [
            { label: '🎯 完成搭訕人數（目標 10 位）', val: `${res.talkCount || 0} / ${TALK_GOAL} 位 ${passed ? '✅' : '❌'}` },
            { label: '✨ 黃金聊得來區停留', val: `${res.goldenTime} 秒` },
            { label: '💥 被側拍社死次數', val: `${res.burnCount} 次` }
        ];
        const statRows = stats.map((st, i) => {
            const y = statY + i * 46;
            return [
                this.add.rectangle(W / 2, y, W - 84, 38, 0xf0f9ff, 1).setStrokeStyle(2.5, 0x0f172a).setDepth(21),
                this.add.text(56, y, st.label, { fontFamily: FONT_UI, fontSize: '13.5px', fontStyle: 'bold', color: '#0f172a' }).setOrigin(0, 0.5).setDepth(22),
                this.add.text(W - 56, y, st.val, { fontFamily: FONT_NUM, fontSize: '15px', fontStyle: '800', color: '#0284c7' }).setOrigin(1, 0.5).setDepth(22)
            ];
        });
        statRows.unshift(targetCard);

        // Quote panel (sunny yellow comic note)
        const quoteFont = `bold 13.5px ${FONT_UI}`;
        drawComicPanel(this, 42, 570, W - 84, 74, { fill: 0xfef9c3, alpha: 1, shadow: 4, border: 2.5, depth: 21 });
        this.add.text(W / 2, 607, wrapCJK(rankQuote, quoteFont, W - 114), {
            fontFamily: FONT_UI, fontSize: '13.5px', fontStyle: 'bold', color: INK, align: 'center', lineSpacing: 4
        }).setOrigin(0.5).setDepth(22);

        // Share diploma button
        const btnShare = createComicButton(this, W / 2, 692, W - 84, 46, '📣 分享戰績（下載結業證書）', {
            fill: 0xe11d48, color: '#ffffff', fontSize: '18px', shadow: 4, border: 3, shine: 0.14, depth: 25
        });
        btnShare.on('pointerup', () => this.downloadShareImage());

        // Action buttons
        const btnRetry = createComicButton(this, W / 2, 766, W - 84, 52, '再選怪人挑戰十個', {
            fill: 0xffd60a, color: '#0f172a', fontSize: '19.5px', icon: true, iconScale: 1.0
        });
        btnRetry.on('pointerdown', () => {
            audioEngine.playSprayClick();
            this.scene.start('SelectTargetScene');
        });

        const btnHome = createComicButton(this, W / 2, 832, W - 84, 44, '🎬 回到遊戲封面', {
            fill: 0x0284c7, color: '#ffffff', fontSize: '16px', shadow: 4, shine: 0.14
        });
        btnHome.on('pointerdown', () => this.scene.start('CoverScene'));

        // Entrance animations
        rankTxt.setScale(1.8).setAlpha(0);
        this.tweens.add({
            targets: rankTxt, scale: 1, alpha: 1, delay: 200, duration: 340, ease: 'Back.easeOut',
            onComplete: () => this.cameras.main.shake(110, 0.005)
        });
        this.tweens.addCounter({
            from: 0, to: res.score, delay: 260, duration: 1100, ease: 'Cubic.easeOut',
            onUpdate: tw => scoreNum.setText(`${Math.floor(tw.getValue())}`)
        });
        statRows.forEach((row, i) => {
            row.forEach(o => {
                const tx = o.x;
                o.setAlpha(0).setX(tx + 34);
                this.tweens.add({ targets: o, alpha: 1, x: tx, delay: 440 + i * 95, duration: 250, ease: 'Quad.easeOut' });
            });
        });
    }

    createTargetCard(W, top, target) {
        const x = 42;
        const w = W - 84;
        const h = 92;
        const color = target.accentHex;
        const parts = drawComicPanel(this, x, top, w, h, {
            fill: 0xffffff, alpha: 1, shadow: 4, border: 2.5, accent: color, accentAlpha: 0.75, depth: 21
        });
        const avKey = this.textures.exists(`img-avatar-${target.id}`) ? `img-avatar-${target.id}` : `avatar-${target.id}`;
        const avScale = this.textures.exists(`img-avatar-${target.id}`) ? 0.41 : 0.49;
        parts.push(
            this.add.rectangle(x, top + h / 2, 9, h, color, 1).setOrigin(0, 0.5).setDepth(22),
            this.add.rectangle(x + 48, top + h / 2, 68, 68, 0xe0f2fe, 1).setStrokeStyle(3, color).setDepth(22),
            this.add.image(x + 48, top + h / 2, avKey).setScale(avScale).setDepth(22),
            this.add.text(x + 92, top + 20, '本次扮演學員', {
                fontFamily: FONT_UI, fontSize: '12px', fontStyle: 'bold', color: '#475569'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + w - 16, top + 20, `${target.difficultyLabel} ${target.stars}`, {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#0f172a',
                backgroundColor: target.badgeColor, padding: { x: 5, y: 1 }
            }).setOrigin(1, 0.5).setDepth(22),
            this.add.text(x + 92, top + 48, `【${target.name}】`, {
                fontFamily: FONT_UI, fontSize: '18px', fontStyle: '900', color: '#0f172a'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + 92, top + 74, `學分倍率 x${target.scoreMultiplier.toFixed(1)} · 聊得來區 ${target.sweetMax - target.sweetMin}%`, {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#0284c7'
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
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#0f172a', align: 'center', lineSpacing: 3
        }).setOrigin(0.5);
        const bg = this.add.rectangle(0, 0, text.width + 28, text.height + 14, 0xfef9c3, 1).setStrokeStyle(3, 0x0f172a, 1);
        this.toast = this.add.container(GAME_W / 2, 916, [bg, text]).setDepth(60).setAlpha(0);
        this.tweens.add({ targets: this.toast, alpha: 1, duration: 160 });
        this.tweens.add({ targets: this.toast, alpha: 0, delay: duration, duration: 400 });
    }
}
