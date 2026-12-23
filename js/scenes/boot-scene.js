// ----------------------------------------------------------------------------
// SCENE A: BOOT & PRELOAD SCENE
// 僅載入乾淨原創資產（墨鏡鴿王震撼特寫 4.webp 與各角色漫畫頭像 avatar_*.webp）；
// 場景統一採用原創明亮「捷運站 × 百貨商圈」漫畫背景，完全不沿用《街友本色 I》暗巷圖。
// ----------------------------------------------------------------------------
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        setupView(this);
        this.loadingTxt = this.add.text(GAME_W / 2, GAME_H / 2, '正在召集捷運百貨廣場的宅男與怪人們...', {
            fontFamily: FONT_UI,
            fontSize: '18px',
            color: '#f59e0b',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.load.image('img4', withVersion('./images/4.webp'));
        this.load.image('img-avatar-johnson', withVersion('./images/avatar_johnson.webp'));

        WEIRD_TARGETS.forEach(t => {
            this.load.image(`img-avatar-${t.id}`, withVersion(`./images/avatar_${t.id}.webp`));
        });

        this.load.on('progress', p => {
            if (this.loadingTxt && this.loadingTxt.active) {
                this.loadingTxt.setText(`正在載入漫畫角色與商圈場景... ${Math.round(p * 100)}%`);
            }
        });
    }

    create() {
        if (this.loadingTxt && this.loadingTxt.active) {
            this.loadingTxt.setText('正在準備漫畫字型與網點...');
        }
        loadWebFonts().then(() => {
            FxTextures.generate(this);
            ComicArtGenerator.generateAllTextures(this);
            ComicSprites.generateAll(this);
            if (this.loadingTxt && this.loadingTxt.active) this.loadingTxt.destroy();
            this.showTapToStart();
        });
    }

    showTapToStart() {
        const W = GAME_W;
        addArtImage(this, 'bg-cover').setAlpha(0.38);
        addFilmFinish(this, { vignette: 0.35, grain: 0.14 });

        this.add.image(W / 2, 316, 'icon-shades').setScale(1.8).setDepth(12);

        this.add.text(W / 2, 390, '搭訕大師', {
            fontFamily: FONT_TITLE,
            fontSize: '60px',
            fontStyle: '900',
            color: '#f59e0b',
            stroke: '#000000',
            strokeThickness: 8
        }).setOrigin(0.5).setDepth(12);

        this.add.text(W / 2, 444, '強生門下・社死實戰班 · Mr. Johnson', {
            fontFamily: FONT_UI,
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#fde68a'
        }).setOrigin(0.5).setShadow(2, 2, '#000', 3).setDepth(12);

        const btn = createComicButton(this, W / 2, 526, 250, 62, '點一下開始', { fontSize: '25px', depth: 13 });
        this.tweens.add({ targets: btn, scale: 1.05, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        this.add.text(W / 2, 592, '※ 虛構黑色幽默諷刺作品，請勿模仿擾民行為', {
            fontFamily: FONT_UI,
            fontSize: '12px',
            color: '#f5f5f4'
        }).setOrigin(0.5).setShadow(1, 1, '#000', 3).setDepth(12);
        this.add.text(W / 2, 614, `v${APP_VERSION}`, {
            fontFamily: FONT_UI,
            fontSize: '12px',
            color: '#d6d3d1'
        }).setOrigin(0.5).setShadow(1, 1, '#000', 3).setDepth(12);

        this.input.once('pointerup', () => {
            audioEngine.init();
            audioEngine.playSprayClick();
            this.scene.start('CoverScene');
        });
    }
}
