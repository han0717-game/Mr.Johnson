// ----------------------------------------------------------------------------
// SCENE B: COVER SCENE（陽光都會綜藝雜誌風封面 — 延續粗黑墨線畫風，徹底區隔暗巷黑金風格）
// ----------------------------------------------------------------------------
class CoverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'CoverScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;

        audioEngine.startContinuousBGM();

        this.coverImg = addArtImage(this, 'bg-plaza');
        kenBurns(this, this.coverImg, { x: W / 2, y: 290 }, 1.04, 9500, true);

        // 都會實境節目取景框四角標記 + 左上角閃爍 ON AIR 錄影貼紙
        drawViewfinderCorners(this, 18, 18, W - 36, H - 36, { len: 30, color: 0xffffff, depth: 9 });
        const onAir = addTagLabel(this, 108, 42, '● ON AIR  街拍實境', {
            fontSize: '12.5px', fill: 0xe11d48, color: '#ffffff', angle: -1.5, padX: 12, padY: 4, depth: 12
        });
        this.tweens.add({ targets: onAir, alpha: 0.72, duration: 680, yoyo: true, repeat: -1 });

        // Mr. Johnson 全身漫畫立繪（神韻參考：蓬鬆微捲短髮、無眼鏡、深藍 T＋銀項鍊）
        const jk = ComicSprites.johnsonKey(this, 'coach');
        const jScale = ComicSprites.scaleForHeight(this, jk.key, jk.isReal, 430);
        this.add.ellipse(W / 2 + 10, 566, 178, 28, 0x0f172a, 0.28).setDepth(5);
        const heroJohnson = this.add.image(W / 2 + 10, 578, jk.key)
            .setOrigin(0.5, jk.isReal ? 1 : FULL_SIZE.footY / FULL_SIZE.h)
            .setScale(jScale).setDepth(6);
        this.tweens.add({
            targets: heroJohnson, scaleY: jScale * 1.015, y: 574,
            duration: 1450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 兩側小跟班學員（咕咕帝在右下角偷搶鏡頭！）
        const pk = ComicSprites.studentKey(this, 'pigeon_king', 'idle');
        if (pk.isReal) {
            const ps = ComicSprites.scaleForHeight(this, pk.key, true, 128);
            this.add.ellipse(446, 564, 92, 16, 0x0f172a, 0.24).setDepth(12);
            const pigeon = this.add.image(446, 566, pk.key).setOrigin(0.5, 1).setScale(ps).setDepth(13);
            this.tweens.add({ targets: pigeon, y: 558, angle: 2, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }

        addDaylightMotes(this, { density: 0.9 });
        addFilmFinish(this, { vignette: 0.06, grain: 0.03 });

        // 底部清爽奶油白漫畫標題主卡（徹底告別黑色漸層遮蓋！）
        const cardX = 24, cardY = 556, cardW = W - 48, cardH = 354;
        const cardParts = drawComicPanel(this, cardX, cardY, cardW, cardH, {
            fill: PAPER, alpha: 0.96, accent: 0x0284c7, accentAlpha: 0.9, shadow: 8, halftone: true, depth: 11
        });

        const tagTxt = addTagLabel(this, W / 2, cardY + 2, '都會捷運站 × 百貨商圈・虛構搞笑諷刺作', {
            fontSize: '12.5px', fill: 0x0284c7, color: '#ffffff', angle: -1.5, padX: 16, padY: 4, depth: 13
        });

        const titleMain = this.add.text(W / 2, 646, '搭訕大師', {
            fontFamily: FONT_TITLE,
            fontSize: '82px',
            fontStyle: '900',
            color: '#e11d48',
            stroke: '#0f172a',
            strokeThickness: 10
        }).setOrigin(0.5).setAngle(-2.5).setShadow(6, 6, '#0f172a', 0, true, false).setDepth(13);

        const subTag = addTagLabel(this, W / 2, 718, 'Mr. Johnson・社死實戰班', {
            fontFamily: FONT_TITLE,
            fontSize: '21px',
            fill: 0xffd60a,
            color: '#0f172a',
            angle: 1.2,
            padX: 18,
            padY: 4,
            depth: 13
        });

        const titleEn = this.add.text(W / 2, 760, 'Mr. Johnson: Pickup Master', {
            fontFamily: FONT_NUM,
            fontSize: '21px',
            fontStyle: '800',
            color: '#0284c7'
        }).setOrigin(0.5).setDepth(13);

        const blurb = this.add.text(W / 2, 804, '「欸，哈囉，等一下，我沒有要推銷喔！」\n60 秒在陽光百貨廣場搭訕滿 10 位，別被助教拍到大社死！', {
            fontFamily: FONT_UI,
            fontSize: '13.5px',
            fontStyle: 'bold',
            color: '#334155',
            align: 'center',
            lineSpacing: 6
        }).setOrigin(0.5).setDepth(13);

        const btnStart = createComicButton(this, W / 2, 868, 290, 56, '▶ 立刻開拍挑戰！', {
            fill: 0xe11d48, color: '#ffffff', fontSize: '23px', shadow: 6, depth: 14
        });
        this.tweens.add({
            targets: btnStart,
            scale: 1.045,
            duration: 650,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        titleMain.setScale(1.55).setAlpha(0);
        [...cardParts, tagTxt, subTag, titleEn, blurb].forEach(o => o.setAlpha(0));
        this.tweens.add({ targets: cardParts, alpha: 1, duration: 260 });
        this.tweens.add({
            targets: titleMain,
            scale: 1,
            alpha: 1,
            delay: 160,
            duration: 360,
            ease: 'Back.easeOut',
            onComplete: () => this.cameras.main.shake(120, 0.005)
        });
        this.tweens.add({ targets: [tagTxt, subTag, titleEn, blurb], alpha: 1, delay: 420, duration: 360 });

        let entering = false;
        const handleStart = () => {
            if (entering) return;
            entering = true;
            audioEngine.playSprayClick();
            this.cameras.main.fadeOut(320, 224, 242, 254);
            this.time.delayedCall(330, () => {
                this.scene.start('SelectTargetScene');
            });
        };

        this.input.once('pointerdown', handleStart);
        btnStart.once('pointerdown', handleStart);
    }

    update() { }
}
