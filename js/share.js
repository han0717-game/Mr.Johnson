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
        const cjk = `搭訕大師強生門下社死實戰班結業證書最終學分對象難度倍率${info.rankTitle}${t.name}${t.difficultyLabel}`;
        const fontsReady = document.fonts && document.fonts.load
            ? Promise.all([700, 900].flatMap(w => [
                document.fonts.load(`${w} 30px "Noto Serif TC"`, cjk),
                document.fonts.load(`${w} 30px "Noto Serif"`, 'Mr. Johnson 0123456789.xNT$')
            ])).catch(() => { })
            : Promise.resolve();

        const portraitReady = IS_LOCAL_FILE
            ? Promise.resolve(null)
            : new Promise((resolve) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = withVersion(`./images/avatar_${t.id}.webp`);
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

        // 1. Background: Obsidian & amber noir comic style matching True Hobo I
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#161c27');
        bg.addColorStop(0.5, '#0b0e14');
        bg.addColorStop(1, '#05070a');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Halftone dots
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let y = 20; y < H; y += 34) {
            for (let x = 20; x < W; x += 34) {
                ctx.beginPath();
                ctx.arc(x + ((y / 34) % 2) * 17, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Gold comic border
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 14;
        ctx.strokeRect(28, 28, W - 56, H - 56);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 6;
        ctx.strokeRect(42, 42, W - 84, H - 84);

        // Title header
        ShareKit.text(ctx, '大台北街頭魅力實戰班・官方結業證明', W / 2, 118, { size: 34, weight: 700, color: '#fde68a', stroke: 6 });
        ShareKit.text(ctx, '搭訕大師', W / 2, 224, { size: 126, color: '#f59e0b', stroke: 18, shadow: 10 });
        ShareKit.text(ctx, 'Mr. Johnson: Pickup Master', W / 2, 314, { size: 42, color: '#fde68a', stroke: 8, shadow: 5 });

        // Draw target portrait in circular frame (real comic WebP on HTTP(S), vector fallback on file://)
        const px = W / 2;
        const py = 580;
        const r = 195;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.clip();
        if (portraitImg) {
            ctx.drawImage(portraitImg, px - r, py - r, r * 2, r * 2);
        } else {
            ctx.translate(px - 270, py - 400);
            ComicArtGenerator.drawTargetPortrait(ctx, t.id, 'joy');
        }
        ctx.restore();
        ctx.strokeStyle = t.badgeColor;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py, r + 6, 0, Math.PI * 2);
        ctx.stroke();

        // Stamp seal
        ctx.save();
        ctx.translate(px + 235, py - 125);
        ctx.rotate(-0.22);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-102, -46, 204, 92);
        ctx.strokeStyle = '#fef2f2';
        ctx.lineWidth = 4;
        ctx.strokeRect(-94, -38, 188, 76);
        ShareKit.text(ctx, '學費不退', 0, -10, { size: 34, color: '#fef2f2' });
        ShareKit.text(ctx, 'NT$9,980', 0, 24, { size: 22, weight: 700, color: '#fde68a' });
        ctx.restore();

        // Rank & Target panel
        ctx.fillStyle = 'rgba(11,13,23,0.92)';
        ctx.fillRect(76, 815, W - 152, 420);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.strokeRect(76, 815, W - 152, 420);

        ShareKit.text(ctx, info.rankTitle, W / 2, 882, { size: 50, color: info.rankColor, stroke: 8, shadow: 4, maxW: W - 210 });
        ShareKit.text(ctx, `扮演學生：【${t.name}】  ${t.difficultyLabel} ${t.stars}  (x${t.scoreMultiplier.toFixed(1)})`, W / 2, 950, {
            size: 30, weight: 700, color: '#e7e5e4', maxW: W - 200
        });

        ShareKit.text(ctx, '最終實戰總學分', W / 2, 1020, { size: 28, weight: 700, color: '#9ca3af' });
        ShareKit.text(ctx, `${info.score}`, W / 2, 1110, { size: 124, color: '#fef08a', stroke: 14, shadow: 8, maxW: W - 220 });

        ShareKit.text(ctx, `搭訕進度 ${info.talkCount ?? 0}/${TALK_GOAL} 位  ｜  黃金區 ${info.goldenTime}s  ｜  社死 ${info.burnCount} 次`, W / 2, 1192, {
            size: 25, weight: 700, color: '#fbbf24', maxW: W - 200
        });

        ShareKit.text(ctx, '※ 虛構黑色幽默諷刺小遊戲，切勿模仿任何擾民行為', W / 2, 1278, {
            size: 22, weight: 700, color: '#a8a29e'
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
            ctx.fillStyle = '#000';
            ctx.strokeStyle = '#000';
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
