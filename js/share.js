/**
 * ============================================================================
 * 5. 戰績分享圖產生器（1080x1350 廣告封面風 × 新聞社群結算卡）
 * ============================================================================
 * - HTTP/HTTPS 直接載入實繪人物頭像（對應學員 + Mr.Johnson + 西門町海報底圖）
 * - 雙擊 file:// 本機開檔自動改讀 share-portraits-data.js 內的 data URI，確保頭像完整呈現且不汙染畫布
 */
const SHARE_W = 1080;
const SHARE_H = 1350;

const ShareKit = {
    isMobile() {
        const ua = navigator.userAgent;
        return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    },

    loadImgSrc(src) {
        if (!src) return Promise.resolve(null);
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
        });
    },

    loadLocalPortraitsData() {
        if (window.SHARE_PORTRAITS_DATA) return Promise.resolve(window.SHARE_PORTRAITS_DATA);
        if (!ShareKit.localDataPromise) {
            ShareKit.localDataPromise = new Promise((resolve) => {
                const script = document.createElement('script');
                script.src = withVersion('./js/share-portraits-data.js');
                script.onload = () => resolve(window.SHARE_PORTRAITS_DATA || null);
                script.onerror = () => resolve(null);
                document.head.appendChild(script);
            });
        }
        return ShareKit.localDataPromise;
    },

    loadAssets(studentId) {
        if (IS_LOCAL_FILE) {
            return ShareKit.loadLocalPortraitsData().then((pack) => {
                if (!pack) return { studentImg: null, johnsonImg: null, bgImg: null };
                return Promise.all([
                    ShareKit.loadImgSrc(pack[studentId] || pack.johnson),
                    ShareKit.loadImgSrc(pack.johnson),
                    ShareKit.loadImgSrc(pack.bg)
                ]).then(([studentImg, johnsonImg, bgImg]) => ({
                    studentImg: studentImg || johnsonImg,
                    johnsonImg,
                    bgImg
                }));
            });
        }
        return Promise.all([
            ShareKit.loadImgSrc(withVersion(`./images/avatar_stu_${studentId}.png`)),
            ShareKit.loadImgSrc(withVersion('./images/avatar_johnson_card.png')),
            ShareKit.loadImgSrc(withVersion('./images/bg_plaza_real.jpg'))
        ]).then(([studentImg, johnsonImg, bgImg]) => ({
            studentImg: studentImg || johnsonImg,
            johnsonImg,
            bgImg
        }));
    },

    makeImage(info) {
        const t = info.target;
        const cjk = `搭訕大師社死實戰班翻車喜劇結算單節目搞笑熱度社群總讚新聞頭條置頂開噴${info.rankTitle}${t.name}${t.difficultyLabel}`;
        const fontsReady = document.fonts && document.fonts.load
            ? Promise.all([700, 900].flatMap(w => [
                document.fonts.load(`${w} 30px "Noto Sans TC"`, cjk),
                document.fonts.load(`${w === 900 ? 800 : 700} 30px "Plus Jakarta Sans"`, 'Mr. Johnson: Pickup Master 0123456789.x%')
            ])).catch(() => { })
            : Promise.resolve();

        return Promise.all([fontsReady, ShareKit.loadAssets(t.id)]).then(([, assets]) => {
            const canvas = document.createElement('canvas');
            canvas.width = SHARE_W;
            canvas.height = SHARE_H;
            const ctx = canvas.getContext('2d');
            ShareKit.renderCard(ctx, info, assets);
            return new Promise((resolve, reject) => {
                try {
                    canvas.toBlob(blob => {
                        if (blob) resolve(new File([blob], `pickup-master-${info.score}.jpg`, { type: 'image/jpeg' }));
                        else reject(new Error('toBlob failed'));
                    }, 'image/jpeg', 0.92);
                } catch (e) {
                    reject(e);
                }
            });
        });
    },

    drawCircularImage(ctx, img, cx, cy, r, fallbackDrawer) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.clip();
        if (img) {
            const iw = img.naturalWidth || img.width || 1;
            const ih = img.naturalHeight || img.height || 1;
            const sc = Math.max((r * 2) / iw, (r * 2) / ih);
            ctx.drawImage(img, cx - (iw * sc) / 2, cy - (ih * sc) / 2, iw * sc, ih * sc);
        } else if (fallbackDrawer) {
            fallbackDrawer(ctx);
        }
        ctx.restore();
    },

    renderCard(ctx, info, assets = {}) {
        const W = SHARE_W;
        const H = SHARE_H;
        const t = info.target;
        const { studentImg = null, johnsonImg = null, bgImg = null } = assets || {};

        // 1. 海報外框漸層與漫畫網點
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#38bdf8');
        bg.addColorStop(0.55, '#bae6fd');
        bg.addColorStop(1, '#fffdf7');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // 奶油白主結算紙板＋粗墨黑陰影框
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(42, 42, W - 64, H - 64);
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(28, 28, W - 64, H - 64);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.strokeRect(28, 28, W - 64, H - 64);

        // 2. 上半部：西門町廣告封面海報舞台 (x: 48..W-56, y: 48..792)
        const stageX = 48, stageY = 48, stageW = W - 104, stageH = 744;
        ctx.save();
        ctx.beginPath();
        ctx.rect(stageX, stageY, stageW, stageH);
        ctx.clip();

        if (bgImg) {
            const bw = bgImg.naturalWidth || bgImg.width || 1;
            const bh = bgImg.naturalHeight || bgImg.height || 1;
            const sc = Math.max(stageW / bw, stageH / bh) * 1.06;
            const dw = bw * sc, dh = bh * sc;
            ctx.drawImage(bgImg, stageX + (stageW - dw) / 2, stageY + (stageH - dh) * 0.42, dw, dh);
        } else {
            const sg = ctx.createLinearGradient(0, stageY, 0, stageY + stageH);
            sg.addColorStop(0, '#0284c7');
            sg.addColorStop(1, '#bae6fd');
            ctx.fillStyle = sg;
            ctx.fillRect(stageX, stageY, stageW, stageH);
        }

        // 上下海報壓暗漸層，讓「搭訕大師」大標題與人像對比超強
        const topShade = ctx.createLinearGradient(0, stageY, 0, stageY + 290);
        topShade.addColorStop(0, 'rgba(8, 12, 24, 0.84)');
        topShade.addColorStop(1, 'rgba(8, 12, 24, 0)');
        ctx.fillStyle = topShade;
        ctx.fillRect(stageX, stageY, stageW, 290);

        const botShade = ctx.createLinearGradient(0, stageY + stageH - 180, 0, stageY + stageH);
        botShade.addColorStop(0, 'rgba(8, 12, 24, 0)');
        botShade.addColorStop(1, 'rgba(8, 12, 24, 0.72)');
        ctx.fillStyle = botShade;
        ctx.fillRect(stageX, stageY + stageH - 180, stageW, 180);

        // 輕微漫畫網點質感
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        for (let y = stageY + 14; y < stageY + stageH; y += 28) {
            for (let x = stageX + 14; x < stageX + stageW; x += 28) {
                ctx.beginPath();
                ctx.arc(x + ((y / 28) % 2) * 14, y, 2.8, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.strokeRect(stageX, stageY, stageW, stageH);

        // 海報頂部 ON AIR 橫條
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(66, 66, W - 140, 56);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4.5;
        ctx.strokeRect(66, 66, W - 140, 56);
        ShareKit.text(ctx, 'ON AIR ● 街頭喜劇實戰班・新聞 × 社群社死結算單', W / 2, 94, { size: 28, weight: 900, color: '#ffffff' });

        // 封面大標題
        ShareKit.text(ctx, '搭訕大師', W / 2, 200, { size: 118, color: '#ffd60a', stroke: 18, strokeColor: '#0f172a', shadow: 9 });

        // 斜角黃色副標條
        ctx.save();
        ctx.translate(W / 2, 286);
        ctx.rotate(-0.025);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-235, -24, 470, 48);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4.5;
        ctx.strokeRect(-235, -24, 470, 48);
        ShareKit.text(ctx, '社死實戰班 · Mr.Johnson', 0, 1, { size: 27, weight: 900, color: '#ffffff' });
        ctx.restore();

        // 3. 中央對應角色寫實人物頭像 (若本地載不到則回退為 Mr.Johnson 寫實頭像，不再用簡筆圓臉)
        const px = W / 2 + 46;
        const py = 546;
        const r = 178;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(px + 9, py + 9, r + 9, 0, Math.PI * 2); ctx.fill();

        const heroFallback = (c) => {
            if (typeof RealisticJohnsonArt !== 'undefined') {
                c.translate(px - r, py - r);
                c.scale((r * 2) / 128, (r * 2) / 128);
                RealisticJohnsonArt.drawAvatar(c, 128);
            }
        };
        ShareKit.drawCircularImage(ctx, studentImg || johnsonImg, px, py, r, heroFallback);

        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(px, py, r + 6, 0, Math.PI * 2); ctx.stroke();

        // 左側搭檔圓章：講師 Mr.Johnson 頭像（永遠跟玩家學員同框出鏡！）
        const jx = 198, jy = 626, jr = 78;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(jx + 6, jy + 6, jr + 6, 0, Math.PI * 2); ctx.fill();
        ShareKit.drawCircularImage(ctx, johnsonImg, jx, jy, jr, (c) => {
            if (typeof RealisticJohnsonArt !== 'undefined') {
                c.translate(jx - jr, jy - jr);
                c.scale((jr * 2) / 128, (jr * 2) / 128);
                RealisticJohnsonArt.drawAvatar(c, 128);
            }
        });
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(jx, jy, jr, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(jx, jy, jr + 4, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = '#0284c7';
        ctx.fillRect(jx - 74, jy + jr - 18, 148, 34);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        ctx.strokeRect(jx - 74, jy + jr - 18, 148, 34);
        ShareKit.text(ctx, '講師 Mr.Johnson', jx, jy + jr - 1, { size: 19, weight: 900, color: '#ffffff' });

        // 右上角「純屬虛構 / 社死認證」印章
        ctx.save();
        ctx.translate(W - 178, 396);
        ctx.rotate(-0.18);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-98, -44, 196, 88);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.strokeRect(-98, -44, 196, 88);
        ctx.strokeStyle = '#fffdf7';
        ctx.lineWidth = 3;
        ctx.strokeRect(-88, -34, 176, 68);
        ShareKit.text(ctx, '純屬虛構', 0, -10, { size: 32, color: '#ffffff' });
        ShareKit.text(ctx, '社死認證', 0, 23, { size: 21, weight: 700, color: '#ffd60a' });
        ctx.restore();

        // 主角腳底名稱標籤條
        ShareKit.text(ctx, `主角：【${t.name}】  ${t.difficultyLabel} ${t.stars}`, W / 2, 756, {
            size: 27, color: '#ffffff', stroke: 8, strokeColor: '#0f172a', maxW: 580
        });

        // 4. 下半部：新聞 × 社群社死結算數據卡 (y: 806..1242)
        ctx.fillStyle = '#f0f9ff';
        ctx.fillRect(68, 806, W - 144, 434);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.strokeRect(68, 806, W - 144, 434);

        const totalLikes = (info.feed && info.feed.metrics)
            ? info.feed.metrics.totalLikes
            : Math.round((info.score || 0) * 0.145);
        const headline = (info.feed && info.feed.headline)
            ? info.feed.headline
            : '【快訊】西門廣場現爆笑社死男！路人看傻狂吐槽';
        const topRoast = (info.feed && info.feed.comments && info.feed.comments[0])
            ? info.feed.comments[0]
            : { user: '@ximen_cleaner', text: '拜託別出來污染市容，尷尬到腳趾摳出三房兩廳！', likes: Math.round(totalLikes * 0.3) };

        ShareKit.text(ctx, info.rankTitle, W / 2, 854, { size: 38, color: '#dc2626', stroke: 8, strokeColor: '#ffffff', shadow: 4, maxW: W - 190 });
        ShareKit.text(ctx, `挑戰學員：【${t.name}】  ·  炎上熱度倍率 x${t.scoreMultiplier.toFixed(1)}`, W / 2, 902, {
            size: 24, weight: 900, color: '#0f172a', maxW: W - 190
        });

        // 雙指標：總炎上熱度 vs 社群總讚數
        ShareKit.text(ctx, '🔥 總炎上熱度值', W * 0.31, 954, { size: 22, weight: 700, color: '#475569' });
        ShareKit.text(ctx, `${Number(info.score || 0).toLocaleString()}`, W * 0.31, 1006, {
            size: 62, color: '#e11d48', stroke: 10, strokeColor: '#0f172a', shadow: 5, maxW: 360
        });

        ShareKit.text(ctx, '❤️ 社群總讚數', W * 0.69, 954, { size: 22, weight: 700, color: '#475569' });
        ShareKit.text(ctx, `${Number(totalLikes).toLocaleString()}`, W * 0.69, 1006, {
            size: 62, color: '#9333ea', stroke: 10, strokeColor: '#0f172a', shadow: 5, maxW: 360
        });

        // 新聞頭條紅條
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(92, 1054, W - 192, 44);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeRect(92, 1054, W - 192, 44);
        ShareKit.text(ctx, `📺 ${headline}`, W / 2, 1076, { size: 22, weight: 900, color: '#fef08a', maxW: W - 220 });

        // 網友高讚神噴留言框
        ctx.fillStyle = '#fff1f2';
        ctx.fillRect(92, 1110, W - 192, 68);
        ctx.strokeStyle = '#e11d48';
        ctx.lineWidth = 3;
        ctx.strokeRect(92, 1110, W - 192, 68);
        ShareKit.text(ctx, `💬 ${topRoast.user}（❤️ ${Number(topRoast.likes).toLocaleString()}）：${topRoast.text}`, W / 2, 1144, {
            size: 21, weight: 900, color: '#0f172a', maxW: W - 220
        });

        ShareKit.text(ctx, `員警勸導 ${info.policeCount ?? 0} 次  ｜  變迷因 ${info.shameCount ?? 0} 次  ｜  NG精華 ${info.fodderCount ?? 0} 次`, W / 2, 1210, {
            size: 22, weight: 900, color: '#0f172a', maxW: W - 190
        });

        ShareKit.text(ctx, '※ 純屬虛構搞笑喜劇創作，無涉真實人物與事件，切勿模仿擾民', W / 2, 1272, {
            size: 22, weight: 700, color: '#475569'
        });
    },

    text(ctx, str, x, y, opts) {
        let size = opts.size;
        const font = s => `${opts.weight ?? 900} ${s}px ${FONT_SERIF}`;
        ctx.font = font(size);
        if (opts.maxW) {
            while (size > 14 && ctx.measureText(str).width > opts.maxW) ctx.font = font(--size);
        }
        ctx.textAlign = opts.align ?? 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        if (opts.shadow) {
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = opts.stroke || 0.01;
            if (opts.stroke) ctx.strokeText(str, x + opts.shadow, y + opts.shadow);
            ctx.fillText(str, x + opts.shadow, y + opts.shadow);
        }
        if (opts.stroke) {
            ctx.lineWidth = opts.stroke;
            ctx.strokeStyle = opts.strokeColor ?? '#000';
            ctx.strokeText(str, x, y);
        }
        ctx.fillStyle = opts.color ?? '#fff';
        ctx.fillText(str, x, y);
    },

    download(file) {
        const url = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
};
