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
        this.loadingTxt = this.add.text(GAME_W / 2, GAME_H / 2, '正在召集西門町 6 號出口的母胎單身魯蛇學員們...', {
            fontFamily: FONT_UI,
            fontSize: '18px',
            color: '#0f172a',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.load.image('bg-plaza', withVersion('./images/bg_plaza_real.jpg'));
        this.load.image('bg-play', withVersion('./images/bg_play_real.jpg'));
        this.load.image('img-avatar-johnson', withVersion('./images/avatar_johnson_real.png'));
        this.load.image('cut-johnson', withVersion('./images/cut_johnson_real.png'));
        this.load.image('cut-johnson-coach', withVersion('./images/cut_johnson_shock.png'));
        this.load.image('img-avatar-cameraman', withVersion('./images/avatar_cameraman_real.png'));
        this.load.image('cut-cameraman', withVersion('./images/cut_cameraman_real.png'));

        WEIRD_TARGETS.forEach(t => {
            this.load.image(`img-avatar-${t.id}`, withVersion(`./images/avatar_stu_${t.id}.png`));
            this.load.image(`cut-stu-${t.id}`, withVersion(`./images/cut_stu_${t.id}.png`));
        });

        XIMENDING_GIRLS.forEach(g => {
            this.load.image(`img-avatar-girl-${g.id}`, withVersion(`./images/avatar_girl_${g.id}.png`));
            this.load.image(`cut-girl-${g.id}`, withVersion(`./images/cut_girl_${g.id}.png`));
        });

        this.load.on('progress', p => {
            if (this.loadingTxt && this.loadingTxt.active) {
                this.loadingTxt.setText(`正在載入西門町實景與互動劇情... ${Math.round(p * 100)}%`);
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
        const H = GAME_H;
        addArtImage(this, 'bg-plaza').setAlpha(0.95);
        this.add.rectangle(W / 2, H / 2, W, H, 0xe0f2fe, 0.28).setDepth(2);
        const jk = ComicSprites.johnsonKey(this, 'coach');
        const js = ComicSprites.scaleForHeight(this, jk.key, jk.isReal, 345);
        this.add.image(W / 2 + 6, 420, jk.key).setOrigin(0.5, jk.isReal ? 1 : FULL_SIZE.footY / FULL_SIZE.h).setScale(js).setAlpha(0.98).setDepth(3);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.08, grain: 0.03 });
        drawViewfinderCorners(this, 22, 22, W - 44, H - 44, { len: 28, color: 0xffffff, depth: 11 });

        // 明亮綜藝實境啟動卡（延續粗黑墨線漫畫畫風，告別黑底橘金風格）
        drawComicPanel(this, 42, 310, W - 84, 344, {
            fill: PAPER, alpha: 0.96, accent: 0x0284c7, accentAlpha: 0.85, shadow: 8, halftone: true, depth: 11
        });
        addTagLabel(this, W / 2, 310, '● ON AIR・都會街拍實境秀', {
            fontSize: '13.5px', fill: 0xe11d48, color: '#ffffff', angle: -2, padX: 16, padY: 4, depth: 13
        });

        this.add.image(W / 2, 366, 'icon-shades').setScale(1.65).setDepth(12);

        this.add.text(W / 2, 428, '搭訕大師', {
            fontFamily: FONT_TITLE,
            fontSize: '62px',
            fontStyle: '900',
            color: '#e11d48',
            stroke: '#0f172a',
            strokeThickness: 8
        }).setOrigin(0.5).setShadow(4, 4, '#0f172a', 0, true, false).setDepth(12);

        this.add.text(W / 2, 480, 'Mr. Johnson・社死實戰班', {
            fontFamily: FONT_UI,
            fontSize: '15px',
            fontStyle: '900',
            color: '#0284c7'
        }).setOrigin(0.5).setDepth(12);

        const btn = createComicButton(this, W / 2, 548, 256, 58, '▶ 點一下開錄！', {
            fill: 0xffd60a, color: '#0f172a', fontSize: '24px', depth: 13
        });
        this.tweens.add({ targets: btn, scale: 1.05, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

        this.add.text(W / 2, 608, '※ 純屬虛構搞笑喜劇創作，無涉真實人物與事件', {
            fontFamily: FONT_UI,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#475569'
        }).setOrigin(0.5).setDepth(12);
        this.add.text(W / 2, 630, `v${APP_VERSION}`, {
            fontFamily: FONT_NUM,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#64748b'
        }).setOrigin(0.5).setDepth(12);

        this.input.once('pointerup', () => {
            audioEngine.init();
            audioEngine.playSprayClick();
            this.scene.start('CoverScene');
        });
    }
}
