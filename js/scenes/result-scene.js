// ----------------------------------------------------------------------------
// SCENE F: RESULT SCENE（街頭社死新聞直播 ＋ Threads 爆文與辱罵留言結算）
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
        const feed = SOCIAL_FEED.buildFinalFeed(res);
        const metrics = feed.metrics;

        this.cameras.main.fadeIn(320, 224, 242, 254);

        const bg = addArtImage(this, 'bg-play');
        kenBurns(this, bg, { x: W / 2, y: 380 }, 1.04, 10000, true);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.08, grain: 0.03 });
        this.add.rectangle(W / 2, H / 2, W, H, 0xfecaca, 0.28).setDepth(10);

        let rankTitle = '【節目組最佳綜藝 NG 精華 MVP】';
        let rankColor = '#b45309';

        if (metrics.tier >= 3 && pCnt >= 1 && sCnt >= 1) {
            rankTitle = '【全網封神・新聞×Threads 社死大滿貫】';
            rankColor = '#dc2626';
        } else if (pCnt >= 1 && sCnt >= 1 && fCnt >= 1) {
            rankTitle = '【勸導×迷因×NG片・喜劇社死大滿貫】';
            rankColor = '#dc2626';
        } else if (pCnt >= 2 && pCnt >= sCnt) {
            rankTitle = '【巡邏員警最關心的禮貌宣導模範生】';
            rankColor = '#1d4ed8';
        } else if (sCnt >= 2 || metrics.totalLikes >= 120000) {
            rankTitle = '【Threads 萬讚爆紅・社群社死常客】';
            rankColor = '#9333ea';
        }

        this.shareResult = { ...res, rankTitle, rankColor, feed };
        this.makeShareImage();

        // 主結算底板 (y = 42..904)
        drawComicPanel(this, 16, 42, W - 32, 862, {
            fill: PAPER, alpha: 0.98, accent: 0xdc2626, accentAlpha: 0.9, shadow: 8, halftone: true, depth: 20
        });
        addTagLabel(this, W / 2, 42, '● ON AIR・社死新聞 × Threads 炎上結算單', {
            fontSize: '12.5px', fill: 0xdc2626, color: '#ffffff', angle: -1.3, padX: 16, padY: 4, depth: 28
        });

        const rankTxt = this.add.text(W / 2, 74, rankTitle, {
            fontFamily: FONT_UI, fontSize: '19px', fontStyle: '900', color: rankColor, stroke: '#ffffff', strokeThickness: 4
        }).setOrigin(0.5).setDepth(22);

        // 雙指標並排：左「🔥 節目總炎上值」 ｜ 右「❤️ Threads 累計總讚數」（值越高、讚數越多！）
        drawComicPanel(this, 30, 96, 234, 52, { fill: 0xfff1f2, alpha: 1, shadow: 3, border: 2.2, accent: 0xe11d48, depth: 21 });
        this.add.text(147, 108, '🔥 總炎上熱度值（點閱）', {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#475569'
        }).setOrigin(0.5).setDepth(22);
        const scoreNum = this.add.text(147, 131, '0', {
            fontFamily: FONT_NUM, fontSize: '23px', fontStyle: '800', color: '#e11d48', stroke: '#0f172a', strokeThickness: 2.5
        }).setOrigin(0.5).setDepth(22);

        drawComicPanel(this, 276, 96, 234, 52, { fill: 0xfdf2f8, alpha: 1, shadow: 3, border: 2.2, accent: 0x9333ea, depth: 21 });
        this.add.text(393, 108, '❤️ Threads 累計總讚數', {
            fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#475569'
        }).setOrigin(0.5).setDepth(22);
        const likesNum = this.add.text(393, 131, '0', {
            fontFamily: FONT_NUM, fontSize: '23px', fontStyle: '800', color: '#be123c', stroke: '#0f172a', strokeThickness: 2.5
        }).setOrigin(0.5).setDepth(22);

        // 精簡學員卡 + 戰績條
        this.createTargetCard(W, 154, res.target, metrics);
        this.add.rectangle(W / 2, 233, W - 60, 22, 0xfef2f2, 1).setStrokeStyle(1.8, 0x0f172a).setDepth(21);
        this.add.text(W / 2, 233,
            `🚓 員警勸導 ${pCnt} 次   ｜   📱 路人迷因 ${sCnt} 次   ｜   🎬 NG精華 ${fCnt} 次   ｜   📺 收視 ${metrics.tvRating}%`, {
            fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: '900', color: '#0f172a'
        }).setOrigin(0.5).setDepth(22);

        // 中上區：📺 LIVE 新聞突發快訊框（含動態黃字跑馬燈）
        const newsContainer = this.add.container(0, 0).setDepth(23);
        const stuAvKey = ComicSprites.hasValidTex(this, `img-avatar-${res.target.id}`)
            ? `img-avatar-${res.target.id}`
            : `avatar-${res.target.id}`;
        SocialCardKit.drawNewsScreen(this, newsContainer, {
            x: 30, y: 250, w: W - 60, h: 110,
            station: feed.station,
            rightStat: `收視 ${metrics.tvRating}% ｜ ${metrics.badge}`,
            headline: feed.headline,
            ticker: feed.ticker,
            thumbKey: stuAvKey,
            badgeText: '頭條社死',
            depth: 24
        });

        // 中下區：互動切換分頁（🧵 Threads 爆文與辱罵留言 ／ 📖 本輪 5 場名場面）
        this.activeTab = 'threads';
        this.commentPage = 0;
        this.tabContainer = this.add.container(0, 0).setDepth(25);
        this.threadPostLikesRef = null;

        const tabDefs = [
            { id: 'threads', x: 147, label: `🧵 Threads 爆文與開罵 (${SOCIAL_FEED.formatCompact(metrics.totalLikes)} 讚)` },
            { id: 'logs', x: 393, label: '📖 本輪 5 場名場面實錄' }
        ];
        this.tabButtons = {};

        const renderActiveTab = () => {
            this.tabContainer.removeAll(true);
            this.threadPostLikesRef = null;

            Object.entries(this.tabButtons).forEach(([id, obj]) => {
                const active = id === this.activeTab;
                obj.bg.setFillStyle(active ? 0x0f172a : 0xf1f5f9, 1);
                obj.txt.setColor(active ? '#fde047' : '#334155');
            });

            if (this.activeTab === 'threads') {
                const post = SocialCardKit.drawThreadsPost(this, this.tabContainer, {
                    x: 30, y: 408, w: W - 60, h: 100,
                    author: feed.threadAuthor,
                    timeLabel: '全網熱搜 #1',
                    body: feed.threadBody,
                    avatarKey: stuAvKey,
                    badgeText: `🔥 ${metrics.badge}`,
                    likes: metrics.totalLikes,
                    reposts: metrics.totalReposts,
                    replies: metrics.totalReplies,
                    extraStat: `值:${SOCIAL_FEED.formatCompact(metrics.score)}`,
                    depth: 26
                });
                this.threadPostLikesRef = post.likesPill;

                // 留言標題與手機友善換頁按鈕（加大觸控高度）
                const totalPages = Math.max(1, Math.ceil(feed.comments.length / 3));
                const pageComments = feed.comments.slice(this.commentPage * 3, this.commentPage * 3 + 3);

                this.tabContainer.add(
                    this.add.text(32, 524, '🤬 脆友開噴留言（值越高讚越多）', {
                        fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#be123c'
                    }).setOrigin(0, 0.5).setDepth(27)
                );

                if (totalPages > 1) {
                    const swapBg = this.add.rectangle(W - 30, 524, 160, 28, 0xfef9c3, 1)
                        .setOrigin(1, 0.5).setStrokeStyle(2, 0x0f172a).setDepth(27)
                        .setInteractive({ useHandCursor: true });
                    const swapHit = this.add.zone(W - 110, 524, 176, 36)
                        .setInteractive({ useHandCursor: true }).setDepth(29);
                    const swapTxt = this.add.text(W - 110, 524, `🔄 換看罵聲 (${this.commentPage + 1}/${totalPages})`, {
                        fontFamily: FONT_UI, fontSize: '10.8px', fontStyle: '900', color: '#0f172a'
                    }).setOrigin(0.5).setDepth(28);
                    const onSwap = () => {
                        audioEngine.playSprayClick();
                        this.commentPage = (this.commentPage + 1) % totalPages;
                        renderActiveTab();
                    };
                    swapBg.on('pointerdown', onSwap);
                    swapHit.on('pointerdown', onSwap);
                    this.tabContainer.add([swapBg, swapTxt, swapHit]);
                }

                SocialCardKit.drawRoastComments(this, this.tabContainer, {
                    x: 30, y: 542, w: W - 60, rowH: 50, gap: 4,
                    comments: pageComments,
                    depth: 26
                });
            } else {
                const logY = 408, logH = 286;
                this.tabContainer.add([
                    this.add.rectangle(W / 2, logY + logH / 2, W - 60, logH, 0xfffbeb, 1).setStrokeStyle(2.2, 0x0f172a).setDepth(26),
                    this.add.text(44, logY + 16, '📖 本輪 5 場街頭社死名場面與各篇讚數明細：', {
                        fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#b91c1c'
                    }).setOrigin(0, 0.5).setDepth(27)
                ]);

                const logs = (res.storyLogs && res.storyLogs.length)
                    ? res.storyLogs
                    : [{ girlName: '西門町', type: 'johnson_fodder', title: '《尚未觸發任何慘案紀錄》', likes: 0, views: 0 }];

                logs.slice(0, 5).forEach((item, idx) => {
                    const rowY = logY + 34 + idx * 48;
                    const icon = item.type === 'police_arrest' ? '🚓' : (item.type === 'internet_shame' ? '📱' : '🎬');
                    const col = item.type === 'police_arrest' ? '#1d4ed8' : (item.type === 'internet_shame' ? '#9333ea' : '#b45309');
                    const rowBg = this.add.rectangle(W / 2, rowY + 21, W - 80, 42, 0xffffff, 1)
                        .setStrokeStyle(1.6, 0x0f172a).setDepth(27);
                    const headStr = `${icon} 【${item.girlName}】 ${item.title}`;
                    const headTxt = this.add.text(48, rowY + 13, headStr.length > 26 ? headStr.slice(0, 25) + '…' : headStr, {
                        fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: col
                    }).setOrigin(0, 0.5).setDepth(28);
                    const subTxt = this.add.text(48, rowY + 30,
                        `🔥 熱度 +${(item.views || 0).toLocaleString()} ｜ 尷尬 ${item.rawAnger || 100}%`, {
                        fontFamily: FONT_UI, fontSize: '10px', fontStyle: 'bold', color: '#475569'
                    }).setOrigin(0, 0.5).setDepth(28);
                    const likePill = this.add.text(W - 48, rowY + 21, `❤️ ${(item.likes || 0).toLocaleString()} 讚`, {
                        fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#e11d48',
                        backgroundColor: '#ffe4e6', padding: { x: 6, y: 2 }
                    }).setOrigin(1, 0.5).setDepth(28);
                    this.tabContainer.add([rowBg, headTxt, subTxt, likePill]);
                });
            }
        };

        tabDefs.forEach(td => {
            const bgBtn = this.add.rectangle(td.x, 383, 234, 36, 0x0f172a, 1)
                .setStrokeStyle(2.2, 0x0f172a).setDepth(24)
                .setInteractive({ useHandCursor: true });
            const hitTab = this.add.zone(td.x, 383, 236, 48)
                .setInteractive({ useHandCursor: true }).setDepth(26);
            const lbl = this.add.text(td.x, 383, td.label, {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#fde047'
            }).setOrigin(0.5).setDepth(25);
            const switchTab = () => {
                if (this.activeTab === td.id) return;
                audioEngine.playSprayClick();
                this.activeTab = td.id;
                renderActiveTab();
            };
            bgBtn.on('pointerdown', switchTab);
            hitTab.on('pointerdown', switchTab);
            this.tabButtons[td.id] = { bg: bgBtn, txt: lbl };
        });

        renderActiveTab();

        // 下方操作按鈕（手機友善 >= 46px 觸控高度）
        const btnShare = createComicButton(this, W / 2, 728, W - 64, 48, '📣 下載新聞×Threads 社死結算單', {
            fill: 0xe11d48, color: '#ffffff', fontSize: '16.5px', shadow: 4, border: 3, shine: 0.14, depth: 28
        });
        btnShare.on('pointerup', () => this.downloadShareImage());

        const btnRetry = createComicButton(this, W / 2, 786, W - 64, 48, '換個角色解鎖其他搞笑名場面', {
            fill: 0xffd60a, color: '#0f172a', fontSize: '17px', icon: true, iconScale: 0.9, depth: 28
        });
        btnRetry.on('pointerdown', () => {
            audioEngine.playSprayClick();
            this.scene.start('SelectTargetScene');
        });

        const btnHome = createComicButton(this, W / 2, 842, W - 64, 44, '🎬 回到遊戲封面', {
            fill: 0x0284c7, color: '#ffffff', fontSize: '15.5px', shadow: 4, shine: 0.14, depth: 28
        });
        btnHome.on('pointerdown', () => this.scene.start('CoverScene'));

        this.add.text(W / 2, 876, '※ 純屬虛構黑色幽默創作，無涉真實人物與事件，現實互動請尊重他人界線', {
            fontFamily: FONT_UI, fontSize: '10.2px', fontStyle: 'bold', color: '#64748b'
        }).setOrigin(0.5).setDepth(22);

        // 進場數字跳動動畫：熱度值 & Threads 總讚數同步狂飆！
        rankTxt.setScale(1.5).setAlpha(0);
        this.tweens.add({
            targets: rankTxt, scale: 1, alpha: 1, delay: 160, duration: 300, ease: 'Back.easeOut'
        });
        this.tweens.addCounter({
            from: 0, to: metrics.score, delay: 200, duration: 920, ease: 'Cubic.easeOut',
            onUpdate: tw => scoreNum.setText(Math.floor(tw.getValue()).toLocaleString())
        });
        this.tweens.addCounter({
            from: 0, to: metrics.totalLikes, delay: 220, duration: 980, ease: 'Cubic.easeOut',
            onUpdate: tw => {
                const v = Math.floor(tw.getValue());
                likesNum.setText(`${v.toLocaleString()} 讚`);
                if (this.threadPostLikesRef && this.threadPostLikesRef.active) {
                    this.threadPostLikesRef.setText(`❤️ ${v.toLocaleString()} 讚`);
                }
            }
        });
    }

    createTargetCard(W, top, target, metrics) {
        const x = 30;
        const w = W - 60;
        const h = 62;
        const color = target.accentHex;
        const parts = drawComicPanel(this, x, top, w, h, {
            fill: 0xffffff, alpha: 1, shadow: 3, border: 2.2, accent: color, accentAlpha: 0.75, depth: 21
        });
        const hasRealAv = ComicSprites.hasValidTex(this, `img-avatar-${target.id}`);
        const avKey = hasRealAv ? `img-avatar-${target.id}` : `avatar-${target.id}`;
        const avImg = this.textures.get(avKey).getSourceImage();
        const avScale = 46 / Math.max(1, (avImg && avImg.width) ? avImg.width : 140);

        parts.push(
            this.add.rectangle(x, top + h / 2, 8, h, color, 1).setOrigin(0, 0.5).setDepth(22),
            this.add.rectangle(x + 34, top + h / 2, 48, 48, 0xfef2f2, 1).setStrokeStyle(2.5, color).setDepth(22),
            this.add.image(x + 34, top + h / 2, avKey).setScale(avScale).setDepth(22),
            this.add.text(x + 68, top + 18, `挑戰學員：【${target.name}】`, {
                fontFamily: FONT_UI, fontSize: '14px', fontStyle: '900', color: '#0f172a'
            }).setOrigin(0, 0.5).setDepth(22),
            this.add.text(x + w - 10, top + 18, `${target.difficultyLabel} ${target.stars}`, {
                fontFamily: FONT_UI, fontSize: '10.5px', fontStyle: '900', color: '#0f172a',
                backgroundColor: target.badgeColor, padding: { x: 5, y: 1 }
            }).setOrigin(1, 0.5).setDepth(22),
            this.add.text(x + 68, top + 43, `🔥 熱度倍率 x${target.scoreMultiplier.toFixed(1)}   ｜   🏆 社群定調：${metrics.badge}`, {
                fontFamily: FONT_UI, fontSize: '11px', fontStyle: '900', color: '#dc2626'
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
        this.toast = this.add.container(GAME_W / 2, 932, [bg, text]).setDepth(60).setAlpha(0);
        this.tweens.add({ targets: this.toast, alpha: 1, duration: 160 });
        this.tweens.add({ targets: this.toast, alpha: 0, delay: duration, duration: 400 });
    }
}
