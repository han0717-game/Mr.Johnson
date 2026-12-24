// ----------------------------------------------------------------------------
// SCENE F: RESULT SCENE（西門町搭訕翻車慘案結算單 ＋ 警局／公審／強生素材實錄）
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
            policeCount: 0,
            shameCount: 0,
            fodderCount: 0,
            storyLogs: []
        };

        const pCnt = res.policeCount || 0;
        const sCnt = res.shameCount || 0;
        const fCnt = res.fodderCount || 0;

        this.cameras.main.fadeIn(320, 224, 242, 254);

        const bg = addArtImage(this, 'bg-play');
        kenBurns(this, bg, { x: W / 2, y: 380 }, 1.04, 10000, true);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.08, grain: 0.03 });
        this.add.rectangle(W / 2, H / 2, W, H, 0xfecaca, 0.28).setDepth(10);

        let rankTitle = '【強生頻道最佳 9980 韭菜反面教材】';
        let rankQuote = '「強生：感謝你的犧牲！你被西門町女生洗臉的鬼畜精華已經破百萬點閱，想雪恥請再刷 29,800 報名高階心態班！」';
        let rankColor = '#b45309';

        if (pCnt >= 1 && sCnt >= 1 && fCnt >= 1) {
            rankTitle = '【警局×公審×素材・身敗名裂大滿貫】';
            rankQuote = '「強生：太神啦！一天之內進派出所做筆錄、上 Threads 萬人公審又幫我賺滿素材流量，9,980 學費不退但送你一包面紙！」';
            rankColor = '#dc2626';
        } else if (pCnt >= 2 && pCnt >= sCnt) {
            rankTitle = '【萬華分局漢中街派出所 VIP 常客】';
            rankQuote = '「員警：又是你？！一個下午被西門町女生報警抓進來幾次了？那個叫強生的早就跑路了，別再盲信搭訕話術啦！」';
            rankColor = '#1d4ed8';
        } else if (sCnt >= 2) {
            rankTitle = '【Threads × Dcard 年度百大公審紅人】';
            rankQuote = '「網友留言：笑死這男的在西門町到處背同一套爛話術騷擾路人，連國中同學跟親戚都在底下留言認親社死了！」';
            rankColor = '#9333ea';
        }

        this.shareResult = { ...res, rankTitle, rankColor };
        this.makeShareImage();

        drawComicPanel(this, 16, 54, W - 32, 852, {
            fill: PAPER, alpha: 0.98, accent: 0xdc2626, accentAlpha: 0.9, shadow: 8, halftone: true, depth: 20
        });
        addTagLabel(this, W / 2, 54, '● ON AIR・西門町搭訕翻車慘案結算單', {
            fontSize: '13px', fill: 0xdc2626, color: '#ffffff', angle: -1.5, padX: 16, padY: 4, depth: 24
        });

        const rankTxt = this.add.text(W / 2, 108, rankTitle, {
            fontFamily: FONT_UI, fontSize: '21.5px', fontStyle: '900', color: rankColor, stroke: '#ffffff', strokeThickness: 5
        }).setOrigin(0.5).setDepth(21);

        this.add.text(W / 2, 145, '🔥 幫強生頻道貢獻炎上總流量（觀看數）', {
            fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#475569'
        }).setOrigin(0.5).setDepth(21);

        const scoreNum = this.add.text(W / 2, 194, '0', {
            fontFamily: FONT_NUM, fontSize: '52px', fontStyle: '800', color: '#e11d48', stroke: '#0f172a', strokeThickness: 5.5
        }).setOrigin(0.5).setDepth(21).setShadow(4, 4, '#0f172a', 0, true, false);

        // 扮演魯蛇學員卡片
        this.createTargetCard(W, 242, res.target);

        // 三大慘劇戰績統計列（無好感度！100% 爆炸翻車！）
        const statY = 348;
        const stats = [
            {
                label: '🚓 驚動警方被抓走　｜　📱 被反拍 PO 網公審',
                val: `進警局 ${pCnt} 次 ｜ 網路公審 ${sCnt} 次`,
                col: '#1d4ed8'
            },
            {
                label: '🎬 淪為強生頻道素材 ｜ 💢 女生嫌棄爆炸率',
                val: `淪素材 ${fCnt} 次 ｜ 爆炸率 100%`,
                col: '#dc2626'
            }
        ];
        stats.forEach((st, i) => {
            const y = statY + i * 38;
            this.add.rectangle(W / 2, y, W - 76, 32, 0xfef2f2, 1).setStrokeStyle(2, 0x0f172a).setDepth(21);
            this.add.text(50, y, st.label, { fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#0f172a' }).setOrigin(0, 0.5).setDepth(22);
            this.add.text(W - 50, y, st.val, { fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: st.col }).setOrigin(1, 0.5).setDepth(22);
        });

        // 本輪西門町 5 位女生爆炸慘案實錄清單！
        const logTop = 416, logH = 192;
        this.add.rectangle(W / 2, logTop + logH / 2, W - 76, logH, 0xfffbeb, 1).setStrokeStyle(2.5, 0x0f172a).setDepth(21);
        this.add.text(52, logTop + 16, '📖 本輪西門町惹毛 5 位女生的社死慘案實錄：', {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#b91c1c'
        }).setOrigin(0, 0.5).setDepth(22);

        const logs = (res.storyLogs && res.storyLogs.length)
            ? res.storyLogs
            : [{ girlName: '西門町', type: 'johnson_fodder', title: '《尚未觸發任何慘案紀錄》' }];

        logs.slice(0, 5).forEach((item, idx) => {
            const ly = logTop + 42 + idx * 29;
            const icon = item.type === 'police_arrest' ? '🚓' : (item.type === 'internet_shame' ? '📱' : '🎬');
            const col = item.type === 'police_arrest' ? '#1d4ed8' : (item.type === 'internet_shame' ? '#9333ea' : '#b45309');
            const lineStr = `${icon} 【${item.girlName}】 ${item.title}`;
            this.add.text(52, ly, lineStr.length > 29 ? lineStr.slice(0, 28) + '…' : lineStr, {
                fontFamily: FONT_UI, fontSize: '11.8px', fontStyle: '900', color: col
            }).setOrigin(0, 0.5).setDepth(22);
        });

        // 強生／員警／網友諷刺總評小卡
        const quoteFont = `bold 12.2px ${FONT_UI}`;
        drawComicPanel(this, 38, 618, W - 76, 62, { fill: 0xfef9c3, alpha: 1, shadow: 3, border: 2.2, depth: 21 });
        this.add.text(W / 2, 649, wrapCJK(rankQuote, quoteFont, W - 102), {
            fontFamily: FONT_UI, fontSize: '12.2px', fontStyle: 'bold', color: INK, align: 'center', lineSpacing: 3
        }).setOrigin(0.5).setDepth(22);

        // 下方操作按鈕
        const btnShare = createComicButton(this, W / 2, 718, W - 76, 44, '📣 下載社死慘案結算單（分享給朋友笑）', {
            fill: 0xe11d48, color: '#ffffff', fontSize: '16.5px', shadow: 4, border: 3, shine: 0.14, depth: 25
        });
        btnShare.on('pointerup', () => this.downloadShareImage());

        const btnRetry = createComicButton(this, W / 2, 782, W - 76, 48, '換個魯蛇解鎖其他爆炸慘案', {
            fill: 0xffd60a, color: '#0f172a', fontSize: '18px', icon: true, iconScale: 0.95
        });
        btnRetry.on('pointerdown', () => {
            audioEngine.playSprayClick();
            this.scene.start('SelectTargetScene');
        });

        const btnHome = createComicButton(this, W / 2, 844, W - 76, 40, '🎬 回到遊戲封面', {
            fill: 0x0284c7, color: '#ffffff', fontSize: '15.5px', shadow: 4, shine: 0.14
        });
        btnHome.on('pointerdown', () => this.scene.start('CoverScene'));

        rankTxt.setScale(1.6).setAlpha(0);
        this.tweens.add({
            targets: rankTxt, scale: 1, alpha: 1, delay: 180, duration: 320, ease: 'Back.easeOut'
        });
        this.tweens.addCounter({
            from: 0, to: res.score, delay: 240, duration: 950, ease: 'Cubic.easeOut',
            onUpdate: tw => scoreNum.setText(Math.floor(tw.getValue()).toLocaleString())
        });
    }

    createTargetCard(W, top, target) {
        const x = 38;
        const w = W - 76;
        const h = 80;
        const color = target.accentHex;
        const parts = drawComicPanel(this, x, top, w, h, {
            fill: 0xffffff, alpha: 1, shadow: 4, border: 2.5, accent: color, accentAlpha: 0.75, depth: 21
        });
        const hasRealAv = ComicSprites.hasValidTex(this, `img-avatar-${target.id}`);
        const avKey = hasRealAv ? `img-avatar-${target.id}` : `avatar-${target.id}`;
        const avImg = this.textures.get(avKey).getSourceImage();
        const avScale = 58 / Math.max(1, (avImg && avImg.width) ? avImg.width : 140);

        parts.push(
            this.add.rectangle(x, top + h / 2, 9, h, color, 1).setOrigin(0, 0.5).setDepth(22),
            this.add.rectangle(x + 44, top + h / 2, 60, 60, 0xfef2f2, 1).setStrokeStyle(3, color).setDepth(22),
            this.add.image(x + 44, top + h / 2, avKey).setScale(avScale).setDepth(22),
            this.add.text(x + 84, top + 18, '本次受害母胎魯蛇學員', {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#475569'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + w - 14, top + 18, `${target.difficultyLabel} ${target.stars}`, {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#0f172a',
                backgroundColor: target.badgeColor, padding: { x: 5, y: 1 }
            }).setOrigin(1, 0.5).setDepth(22),
            this.add.text(x + 84, top + 43, `【${target.name}】`, {
                fontFamily: FONT_UI, fontSize: '17px', fontStyle: '900', color: '#0f172a'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + 84, top + 65, `特性：${target.quirkTag || '母胎單身'} · 炎上流量倍率 x${target.scoreMultiplier.toFixed(1)}`, {
                fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#dc2626'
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
            ? '社死慘案結算單已下載！\niPhone 可於「檔案」App 查看並分享'
            : '社死慘案結算單已下載！快傳給朋友笑一下！', 5000);
    }

    showToast(msg, duration = 3800) {
        if (this.toast) this.toast.destroy();
        const text = this.add.text(0, 0, msg, {
            fontFamily: FONT_UI, fontSize: '12px', fontStyle: '900', color: '#0f172a', align: 'center', lineSpacing: 3
        }).setOrigin(0.5);
        const bg = this.add.rectangle(0, 0, text.width + 28, text.height + 14, 0xfef9c3, 1).setStrokeStyle(3, 0x0f172a, 1);
        this.toast = this.add.container(GAME_W / 2, 926, [bg, text]).setDepth(60).setAlpha(0);
        this.tweens.add({ targets: this.toast, alpha: 1, duration: 160 });
        this.tweens.add({ targets: this.toast, alpha: 0, delay: duration, duration: 400 });
    }
}
