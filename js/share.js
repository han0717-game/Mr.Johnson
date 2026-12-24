/**
 * ============================================================================
 * 5. 戰績分享圖產生器（1080x1350 結業證書風漫畫戰績卡）
 * ============================================================================
 * 完全由瀏覽器 Canvas 即時繪製，離線或雙擊 file:// 都能直接下載 JPG，不會有跨域錯誤。
 */
const SHARE_W = 1080;
const SHARE_H = 1350;

const ShareKit = {
    isMobile() {
        const ua = navigator.userAgent;
        return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    },

    makeImage(info) {
        const t = info.target;
        const cjk = `搭訕大師社死實戰班翻車慘案結算單強生頻道炎上總流量警局公審素材${info.rankTitle}${t.name}${t.difficultyLabel}`;
        const fontsReady = document.fonts && document.fonts.load
            ? Promise.all([700, 900].flatMap(w => [
                document.fonts.load(`${w} 30px "Noto Sans TC"`, cjk),
                document.fonts.load(`${w === 900 ? 800 : 700} 30px "Plus Jakarta Sans"`, 'Mr. Johnson 0123456789.xNT$')
            ])).catch(() => { })
            : Promise.resolve();

        const portraitReady = IS_LOCAL_FILE
            ? Promise.resolve(null)
            : new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = withVersion(`./images/avatar_stu_${t.id}.png`);
            });

        return Promise.all([fontsReady, portraitReady]).then(([, portraitImg]) => {
            const canvas = document.createElement('canvas');
            canvas.width = SHARE_W;
            canvas.height = SHARE_H;
            const ctx = canvas.getContext('2d');
            ShareKit.renderCard(ctx, info, portraitImg);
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

    renderCard(ctx, info, portraitImg = null) {
        const W = SHARE_W;
        const H = SHARE_H;
        const t = info.target;

        // 1. Background: Bright sunlit sky-blue & cream pop-variety comic certificate
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#38bdf8');
        bg.addColorStop(0.55, '#bae6fd');
        bg.addColorStop(1, '#fffdf7');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // White Ben-Day comic halftone dots
        ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
        for (let y = 22; y < H; y += 34) {
            for (let x = 22; x < W; x += 34) {
                ctx.beginPath();
                ctx.arc(x + ((y / 34) % 2) * 17, y, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Cream diploma sheet with thick navy comic border & offset shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(44, 44, W - 64, H - 64);
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(30, 30, W - 64, H - 64);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.strokeRect(30, 30, W - 64, H - 64);
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 5;
        ctx.strokeRect(48, 48, W - 100, H - 100);

        // Header banner
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(68, 72, W - 140, 62);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.strokeRect(68, 72, W - 140, 62);
        ShareKit.text(ctx, 'ON AIR ● 西門町搭訕實戰班・翻車慘案結算單', W / 2, 103, { size: 30, weight: 900, color: '#ffffff' });

        ShareKit.text(ctx, '搭訕大師', W / 2, 224, { size: 122, color: '#e11d48', stroke: 18, strokeColor: '#0f172a', shadow: 10 });
        ShareKit.text(ctx, 'Mr. Johnson: Pickup Master', W / 2, 310, { size: 38, color: '#0284c7', stroke: 6, strokeColor: '#ffffff' });

        // Draw target portrait in circular comic frame
        const px = W / 2;
        const py = 568;
        const r = 186;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px + 8, py + 8, r + 8, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.clip();
        if (portraitImg) {
            ctx.drawImage(portraitImg, px - r, py - r, r * 2, r * 2);
        } else if (typeof CharacterArt !== 'undefined') {
            ctx.translate(px - 180, py - 180);
            ctx.scale(360 / 140, 360 / 140);
            CharacterArt.drawStudentAvatar(ctx, t, 140);
        } else {
            ctx.translate(px - 270, py - 400);
            ComicArtGenerator.drawTargetPortrait(ctx, t.id, 'joy');
        }
        ctx.restore();
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(px, py, r + 6, 0, Math.PI * 2);
        ctx.stroke();

        // Rubber stamp seal
        ctx.save();
        ctx.translate(px + 230, py - 118);
        ctx.rotate(-0.2);
        ctx.fillStyle = '#e11d48';
        ctx.fillRect(-102, -46, 204, 92);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.strokeRect(-102, -46, 204, 92);
        ctx.strokeStyle = '#fffdf7';
        ctx.lineWidth = 3;
        ctx.strokeRect(-92, -36, 184, 72);
        ShareKit.text(ctx, '學費不退', 0, -10, { size: 34, color: '#ffffff' });
        ShareKit.text(ctx, 'NT$9,980', 0, 24, { size: 22, weight: 700, color: '#ffd60a' });
        ctx.restore();

        // Rank & Target panel (bright sky-pale card)
        ctx.fillStyle = '#f0f9ff';
        ctx.fillRect(76, 804, W - 156, 424);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.strokeRect(76, 804, W - 156, 424);

        ShareKit.text(ctx, info.rankTitle, W / 2, 874, { size: 44, color: '#dc2626', stroke: 8, strokeColor: '#ffffff', shadow: 4, maxW: W - 210 });
        ShareKit.text(ctx, `受害學員：【${t.name}】  ${t.difficultyLabel} ${t.stars}  (炎上倍率 x${t.scoreMultiplier.toFixed(1)})`, W / 2, 944, {
            size: 28, weight: 900, color: '#0f172a', maxW: W - 200
        });

        ShareKit.text(ctx, '幫強生頻道貢獻炎上總流量（觀看數）', W / 2, 1016, { size: 26, weight: 700, color: '#475569' });
        ShareKit.text(ctx, `${Number(info.score || 0).toLocaleString()}`, W / 2, 1106, { size: 112, color: '#e11d48', stroke: 14, strokeColor: '#0f172a', shadow: 8, maxW: W - 220 });

        ShareKit.text(ctx, `被警察抓 ${info.policeCount ?? 0} 次  ｜  PO網公審 ${info.shameCount ?? 0} 次  ｜  淪強生素材 ${info.fodderCount ?? 0} 次`, W / 2, 1188, {
            size: 24, weight: 900, color: '#0f172a', maxW: W - 200
        });

        ShareKit.text(ctx, '※ 虛構搞笑綜藝諷刺小遊戲，切勿模仿任何擾民行為', W / 2, 1272, {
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
