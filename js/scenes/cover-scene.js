// ----------------------------------------------------------------------------
// SCENE B: COVER SCENE (乾淨明亮捷運站 × 百貨商圈封面)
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

        this.coverImg = addArtImage(this, 'bg-cover');
        kenBurns(this, this.coverImg, { x: W / 2, y: 290 }, 1.05, 9500, true);

        // 都會百貨招牌柔和陽光反光（取代暗巷霓虹閃爍）
        this.artFx = addNeonGlow(this, [
            { x: 89, y: 155, w: 142, h: 42, color: 0x38bdf8 },
            { x: 454, y: 142, w: 136, h: 36, color: 0xfbbf24 }
        ], 2);

        // 強生老師漫畫大頭像徽章（裁自原創黑框眼鏡插圖，不含暗巷背景）
        if (this.textures.exists('img-avatar-johnson')) {
            const badgeX = 434;
            const badgeY = 472;
            const bgShadow = this.add.rectangle(badgeX + 5, badgeY + 5, 114, 114, 0x000000, 0.85).setAngle(6).setDepth(6);
            const bgFrame = this.add.rectangle(badgeX, badgeY, 114, 114, 0xf59e0b, 1).setStrokeStyle(4, 0x000000).setAngle(6).setDepth(6);
            const av = this.add.image(badgeX, badgeY, 'img-avatar-johnson').setDisplaySize(102, 102).setAngle(6).setDepth(7);
            const badgeLbl = addTagLabel(this, badgeX, badgeY + 58, '師父特寫', { fontSize: '12px', fill: 0xb91c1c, angle: -4, padX: 8, padY: 2, depth: 8 });
            this.tweens.add({ targets: [bgShadow, bgFrame, av, badgeLbl], y: '-=6', duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }

        addDaylightMotes(this, { density: 1.0 });
        addFilmFinish(this, { vignette: 0.22, grain: 0.12 });

        // 底部柔和暗漸層只用於墊高標題對比，讓上半部保持陽光百貨廣場的乾淨明亮
        this.add.image(W / 2, H, shadeKey(this, '8,12,20', 0, 0.94)).setOrigin(0.5, 1).setDisplaySize(W, 430).setDepth(10);

        const tagTxt = this.add.text(W / 2, 588, '【 都會捷運站・百貨商圈實戰班 虛構諷刺作 】', {
            fontFamily: FONT_UI,
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#fbbf24'
        }).setOrigin(0.5).setShadow(2, 2, '#000', 4).setDepth(12);

        const titleMain = this.add.text(W / 2, 648, '搭訕大師', {
            fontFamily: FONT_TITLE,
            fontSize: '84px',
            fontStyle: '900',
            color: '#f59e0b',
            stroke: '#000000',
            strokeThickness: 10
        }).setOrigin(0.5).setAngle(-3).setShadow(6, 6, '#000000', 0, true, false).setDepth(12);
        const grad = titleMain.context.createLinearGradient(0, 0, 0, titleMain.height);
        grad.addColorStop(0, '#fff3b0');
        grad.addColorStop(0.45, '#fbbf24');
        grad.addColorStop(1, '#ea580c');
        titleMain.setFill(grad);

        const subTag = addTagLabel(this, W / 2, 716, '強生門下・社死實戰班', {
            fontFamily: FONT_TITLE,
            fontSize: '23px',
            fill: 0xb91c1c,
            color: '#fef2f2',
            angle: 1.5,
            padX: 20,
            padY: 3,
            depth: 12
        });

        const titleEn = this.add.text(W / 2, 760, 'Mr. Johnson: Pickup Master', {
            fontFamily: FONT_TITLE,
            fontSize: '24px',
            fontStyle: '900',
            color: '#fde68a',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5).setShadow(3, 3, '#000000', 0, true, false).setDepth(12);

        const blurb = this.add.text(W / 2, 808, '「欸，哈囉，等一下，我沒有要推銷喔！」\n在明亮的百貨廣場壓住輸出話術、適時閉嘴防社死！', {
            fontFamily: FONT_UI,
            fontSize: '14px',
            color: '#f5f5f4',
            align: 'center',
            lineSpacing: 6
        }).setOrigin(0.5).setShadow(1, 2, '#000', 3).setDepth(12);

        const btnStart = createComicButton(this, W / 2, 870, 290, 60, '🔥 點擊進入遊戲', { fontSize: '24px', depth: 13 });
        this.tweens.add({
            targets: btnStart,
            scale: 1.05,
            duration: 650,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        titleMain.setScale(1.7).setAlpha(0);
        [tagTxt, subTag, titleEn, blurb].forEach(o => o.setAlpha(0));
        this.tweens.add({
            targets: titleMain,
            scale: 1,
            alpha: 1,
            delay: 200,
            duration: 380,
            ease: 'Back.easeOut',
            onComplete: () => this.cameras.main.shake(140, 0.006)
        });
        this.tweens.add({ targets: [tagTxt, subTag, titleEn, blurb], alpha: 1, delay: 560, duration: 480 });

        let entering = false;
        const handleStart = () => {
            if (entering) return;
            entering = true;
            audioEngine.playSprayClick();
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.time.delayedCall(410, () => {
                this.scene.start('SelectTargetScene');
            });
        };

        this.input.once('pointerdown', handleStart);
        btnStart.once('pointerdown', handleStart);
    }

    update() {
        syncToArt(this.coverImg, this.artFx);
    }
}
