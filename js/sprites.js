/**
 * ============================================================================
 * FULL-BODY IN-SCENE CHARACTER SPRITE GENERATOR（仿《街友本色 II》多人物透明立繪）
 * ============================================================================
 * 所有角色皆為全身站立、粗黑墨線 + 漸層水彩陰影的透明背景精靈（腳底對齊底緣，方便加地面陰影與走路起伏）。
 * 之後生圖額度恢復時，也可直接放入 images/stu-*.png、images/npc-*.png、images/pb-*.png 無痛替換！
 */
const SPRITE_RES = 3; // 3x 超採樣繪製，確保五官睫毛與髮絲銳利不潦草
const FULL_SIZE = { w: 200, h: 310, footY: 298 };

const ComicSprites = {
    generateAll(scene) {
        const make = (key, w, h, draw) => {
            if (scene.textures.exists(key)) return;
            const ct = scene.textures.createCanvas(key, w * SPRITE_RES, h * SPRITE_RES);
            const ctx = ct.getContext();
            ctx.scale(SPRITE_RES, SPRITE_RES);
            draw(ctx, w, h);
            ct.refresh();
        };

        // 1. Mr. Johnson（若未載入寫實立繪 PNG 時才動態繪製備援精靈）
        if (!ComicSprites.hasValidTex(scene, 'cut-johnson')) {
            ['coach', 'facepalm'].forEach(pose => {
                make(`spr-johnson-${pose}`, FULL_SIZE.w, FULL_SIZE.h, (ctx) => {
                    ComicSprites.drawJohnson(ctx, 100, FULL_SIZE.footY, pose);
                });
            });
        }

        // 2. 攝影助教（僅於外部寫實立繪 PNG 未載入時生成備援精靈）
        if (!ComicSprites.hasValidTex(scene, 'cut-cameraman')) {
            make('spr-cameraman', FULL_SIZE.w, FULL_SIZE.h, (ctx) => {
                ComicSprites.drawCameraman(ctx, 100, FULL_SIZE.footY);
            });
        }

        // 3. 6 位可扮演母胎單身魯蛇學員（僅於外部 PNG 未載入時生成備援精靈，大幅加速啟動！）
        WEIRD_TARGETS.forEach(t => {
            if (ComicSprites.hasValidTex(scene, `cut-stu-${t.id}`)) return;
            ['idle', 'talk', 'cringe'].forEach(pose => {
                make(`spr-stu-${t.id}-${pose}`, FULL_SIZE.w, FULL_SIZE.h, (ctx) => {
                    if (typeof CharacterArt !== 'undefined') {
                        CharacterArt.drawLoserStudent(ctx, t, 100, FULL_SIZE.footY, pose);
                    } else {
                        ComicSprites.drawStudent(ctx, t.id, 100, FULL_SIZE.footY, pose);
                    }
                });
            });
        });

        // 4. 6 位西門町精緻漂亮女生（僅於外部 PNG 未載入時生成備援精靈）
        const girlMoods = ['idle', 'smile', 'curious', 'shy', 'tease', 'awkward', 'annoyed', 'explode', 'leave'];
        XIMENDING_GIRLS.forEach(g => {
            const hasCut = ComicSprites.hasValidTex(scene, `cut-girl-${g.id}`);
            const hasAv = ComicSprites.hasValidTex(scene, `img-avatar-girl-${g.id}`);
            if (hasCut && hasAv) return;
            girlMoods.forEach(mood => {
                if (!hasCut) {
                    make(`spr-pb-${g.id}-${mood}`, FULL_SIZE.w, FULL_SIZE.h, (ctx) => {
                        if (typeof CharacterArt !== 'undefined') {
                            ctx.save();
                            if (mood === 'leave') {
                                ctx.scale(-1, 1);
                                ctx.translate(-200, 0);
                            }
                            CharacterArt.drawPrettyGirl(ctx, g, 100, FULL_SIZE.footY, mood === 'leave' ? 'annoyed' : mood);
                            ctx.restore();
                        } else {
                            ComicSprites.drawPasserby(ctx, g, 100, FULL_SIZE.footY, mood);
                        }
                    });
                }
                if (!hasAv && !scene.textures.exists(`avatar-girl-${g.id}-${mood}`)) {
                    const ct = scene.textures.createCanvas(`avatar-girl-${g.id}-${mood}`, 180, 180);
                    if (typeof CharacterArt !== 'undefined') {
                        CharacterArt.drawGirlAvatar(ct.getContext(), g, 180, mood === 'leave' ? 'annoyed' : mood);
                    }
                    ct.refresh();
                }
            });
        });

        // 5. 背景西門町徒步區逛街路人（3 種真實穿搭層次：連帽外套潮男、手搖飲提袋逛街族、背包通勤客）
        [
            { top: '#334155', pant: '#1e293b', hair: '#0f172a', bag: '#e11d48' },
            { top: '#e2e8f0', pant: '#3b82f6', hair: '#451a03', cup: true },
            { top: '#b45309', pant: '#27272a', hair: '#18181b', pack: true }
        ].forEach((cfg, i) => {
            make(`spr-bg-walker-${i}`, 64, 128, (ctx) => {
                ctx.globalAlpha = 0.84;
                // 地面微影
                ctx.fillStyle = 'rgba(15,23,42,0.28)';
                ctx.beginPath(); ctx.ellipse(32, 123, 14, 3.5, 0, 0, Math.PI * 2); ctx.fill();
                // 雙腿與球鞋
                ctx.fillStyle = cfg.pant;
                ctx.beginPath(); ctx.roundRect(21, 76, 9, 41, 3); ctx.fill();
                ctx.beginPath(); ctx.roundRect(34, 76, 9, 41, 3); ctx.fill();
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(20, 116, 11, 5);
                ctx.fillRect(33, 116, 11, 5);
                // 外套／上衣
                ctx.fillStyle = cfg.top;
                ctx.beginPath(); ctx.roundRect(17, 34, 30, 45, 7); ctx.fill();
                if (cfg.pack) {
                    ctx.fillStyle = '#1e293b';
                    ctx.beginPath(); ctx.roundRect(14, 39, 10, 28, 4); ctx.fill();
                }
                if (cfg.bag) {
                    ctx.fillStyle = cfg.bag;
                    ctx.fillRect(45, 68, 12, 18);
                }
                if (cfg.cup) {
                    ctx.fillStyle = '#fef3c7';
                    ctx.fillRect(46, 54, 7, 12);
                }
                // 頭部與髮型
                ctx.fillStyle = '#eab696';
                ctx.beginPath(); ctx.arc(32, 22, 9.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = cfg.hair;
                ctx.beginPath(); ctx.arc(32, 19, 10, Math.PI * 0.95, Math.PI * 0.05); ctx.fill();
            });
        });

        // 6. 攝影機柔光取景錐（類似《街友本色 II》手電筒光束 fx-beam）
        if (!scene.textures.exists('fx-cam-beam')) {
            const ct = scene.textures.createCanvas('fx-cam-beam', 256, 128);
            const ctx = ct.getContext();
            const g = ctx.createLinearGradient(0, 64, 256, 64);
            g.addColorStop(0, 'rgba(239, 68, 68, 0.42)');
            g.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
            g.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, 58);
            ctx.lineTo(256, 2);
            ctx.lineTo(256, 126);
            ctx.lineTo(0, 70);
            ctx.closePath();
            ctx.fill();
            ct.refresh();
        }
    },

    // 共用筆觸
    ink(ctx, w = 3) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    },

    // 優先使用真正高精細手繪透明立繪（cut-*.png / .webp），若未載入則自動使用高採樣精靈
    hasValidTex(scene, key) {
        return scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING';
    },

    studentKey(scene, id, pose = 'idle') {
        const real = `cut-stu-${id}`;
        if (ComicSprites.hasValidTex(scene, real)) return { key: real, isReal: true };
        return { key: `spr-stu-${id}-${pose}`, isReal: false };
    },

    girlKey(scene, id, mood = 'idle') {
        const real = `cut-girl-${id}`;
        if (ComicSprites.hasValidTex(scene, real)) return { key: real, isReal: true };
        return { key: `spr-pb-${id}-${mood}`, isReal: false };
    },

    girlAvatarKey(scene, id, mood = 'idle') {
        const real = `img-avatar-girl-${id}`;
        if (ComicSprites.hasValidTex(scene, real)) return { key: real, isReal: true };
        return { key: `avatar-girl-${id}-${mood}`, isReal: false };
    },

    cameramanKey(scene) {
        if (ComicSprites.hasValidTex(scene, 'cut-cameraman')) {
            return { key: 'cut-cameraman', isReal: true };
        }
        return { key: 'spr-cameraman', isReal: false };
    },

    johnsonKey(scene, pose = 'coach') {
        if (pose === 'facepalm' && ComicSprites.hasValidTex(scene, 'cut-johnson-coach')) {
            return { key: 'cut-johnson-coach', isReal: true };
        }
        if (ComicSprites.hasValidTex(scene, 'cut-johnson')) return { key: 'cut-johnson', isReal: true };
        return { key: `spr-johnson-${pose}`, isReal: false };
    },

    targetHeight(id, baseH) {
        return baseH;
    },

    scaleForHeight(scene, key, isReal, targetH) {
        if (!isReal) return (targetH / 260) / SPRITE_RES;
        const tex = scene.textures.get(key);
        const h = tex && tex.getSourceImage ? (tex.getSourceImage().height || tex.frame?.height || 420) : 420;
        return targetH / h;
    },

    // 手繪鋼筆墨線排線陰影（延續《街友本色》手繪水彩排線畫風）
    hatch(ctx, x, y, w, h, step = 5, col = 'rgba(15,23,42,0.18)') {
        ctx.save();
        ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
        ctx.strokeStyle = col; ctx.lineWidth = 1.05;
        for (let ix = x - h; ix < x + w + h; ix += step) {
            ctx.beginPath(); ctx.moveTo(ix, y); ctx.lineTo(ix + h * 0.55, y + h); ctx.stroke();
        }
        ctx.restore();
    },

    drawShoesAndLegs(ctx, cx, footY, pantColor, shoeColor, width = 18, spread = 14, wide = false) {
        ComicSprites.ink(ctx, 2.8);
        const legH = 92;
        const hipY = footY - legH;
        const legW = wide ? 24 : width;
        // Left & right legs with watercolor vertical wash & cross-hatch shadow
        [cx - spread - legW / 2, cx + spread - legW / 2].forEach((lx) => {
            ctx.fillStyle = pantColor;
            ctx.beginPath(); ctx.roundRect(lx, hipY, legW, legH - 12, 6); ctx.fill();
            const wg = ctx.createLinearGradient(lx, hipY, lx + legW, hipY);
            wg.addColorStop(0, 'rgba(255,252,235,0.14)');
            wg.addColorStop(0.55, 'rgba(0,0,0,0)');
            wg.addColorStop(1, 'rgba(15,23,42,0.22)');
            ctx.fillStyle = wg;
            ctx.beginPath(); ctx.roundRect(lx, hipY, legW, legH - 12, 6); ctx.fill();
            ComicSprites.hatch(ctx, lx + legW * 0.52, hipY + 8, legW * 0.48, legH - 22, 5.5, 'rgba(15,23,42,0.22)');
            ComicSprites.ink(ctx, 2.8);
            ctx.beginPath(); ctx.roundRect(lx, hipY, legW, legH - 12, 6); ctx.stroke();
        });
        // Pants knee crease ink ticks
        ctx.strokeStyle = 'rgba(15,23,42,0.34)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(cx - spread - 4, hipY + 34); ctx.lineTo(cx - spread + 5, hipY + 42); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - spread - 2, hipY + 44); ctx.lineTo(cx - spread + 6, hipY + 52); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + spread + 4, hipY + 36); ctx.lineTo(cx + spread - 5, hipY + 44); ctx.stroke();
        // Shoes
        ComicSprites.ink(ctx, 2.6);
        ctx.fillStyle = shoeColor;
        ctx.beginPath(); ctx.roundRect(cx - spread - legW / 2 - 4, footY - 16, legW + 14, 15, [6, 8, 4, 4]); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx + spread - legW / 2 - 4, footY - 16, legW + 14, 15, [6, 8, 4, 4]); ctx.fill(); ctx.stroke();
        // White sole stripe
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(cx - spread - legW / 2 - 2, footY - 5, legW + 10, 3);
        ctx.fillRect(cx + spread - legW / 2 - 2, footY - 5, legW + 10, 3);
        return hipY;
    },

    drawHeadBase(ctx, cx, hy, rx = 28, ry = 31, skin = '#ecc0a1') {
        ComicSprites.ink(ctx, 2.8);
        // Neck with soft cast shadow under chin
        ctx.fillStyle = '#d9a788';
        ctx.fillRect(cx - 9, hy + ry - 8, 18, 22);
        ComicSprites.hatch(ctx, cx - 9, hy + ry - 8, 18, 11, 4, 'rgba(90,45,30,0.28)');
        ctx.strokeRect(cx - 9, hy + ry - 8, 18, 22);
        // Ears
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.arc(cx - rx + 1, hy + 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + rx - 1, hy + 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Face contour with warm watercolor cheek blush & right-side ink shade
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.ellipse(cx, hy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(225, 115, 95, 0.14)';
        ctx.beginPath(); ctx.ellipse(cx - rx * 0.42, hy + 6, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + rx * 0.42, hy + 6, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(110, 62, 42, 0.13)';
        ctx.beginPath(); ctx.arc(cx + 6, hy + 8, rx * 0.58, 0, Math.PI * 0.9); ctx.fill();
        ComicSprites.ink(ctx, 2.8);
        ctx.beginPath(); ctx.ellipse(cx, hy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    },

    drawGlasses(ctx, cx, ey, thick = 3.2, frame = '#0f172a', tint = 'rgba(224,242,254,0.52)', round = false) {
        ctx.save();
        ctx.fillStyle = tint;
        ctx.strokeStyle = frame;
        ctx.lineWidth = thick;
        if (round) {
            ctx.beginPath(); ctx.arc(cx - 12, ey, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 12, ey, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx - 2.5, ey); ctx.lineTo(cx + 2.5, ey); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.roundRect(cx - 22, ey - 7, 19, 14, 3); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(cx + 3, ey - 7, 19, 14, 3); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx - 3, ey - 1); ctx.lineTo(cx + 3, ey - 1); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(cx - 17, ey - 4); ctx.lineTo(cx - 11, ey + 5); ctx.moveTo(cx + 8, ey - 4); ctx.lineTo(cx + 14, ey + 5); ctx.stroke();
        }
        ctx.restore();
    },

    // ========================================================================
    // 1. Mr. Johnson（寫實青年漫畫風：蓬鬆黑碎瀏海、淺灰米白立領騎士拉鍊夾克、黑T＋粗銀鍊、雙手抱胸）
    // ========================================================================
    drawJohnson(ctx, cx, footY, pose = 'coach') {
        if (typeof RealisticJohnsonArt !== 'undefined') {
            RealisticJohnsonArt.drawFullBody(ctx, cx, footY, pose);
            return;
        }
        ctx.save();
        if (pose === 'facepalm') ctx.translate(0, 4);
        const hipY = ComicSprites.drawShoesAndLegs(ctx, cx, footY, '#1f2937', '#e5e7eb', 18, 15, false);

        // Torso: relaxed dark navy crewneck tee
        ComicSprites.ink(ctx, 2.8);
        ctx.fillStyle = '#1e2f4a';
        ctx.beginPath();
        ctx.moveTo(cx - 34, hipY + 8);
        ctx.lineTo(cx - 38, hipY - 96);
        ctx.quadraticCurveTo(cx, hipY - 110, cx + 38, hipY - 96);
        ctx.lineTo(cx + 34, hipY + 8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ComicSprites.hatch(ctx, cx + 8, hipY - 92, 26, 98, 6, 'rgba(15,23,42,0.28)');
        ComicSprites.ink(ctx, 2.8);
        ctx.beginPath();
        ctx.moveTo(cx - 34, hipY + 8);
        ctx.lineTo(cx - 38, hipY - 96);
        ctx.quadraticCurveTo(cx, hipY - 110, cx + 38, hipY - 96);
        ctx.lineTo(cx + 34, hipY + 8);
        ctx.closePath();
        ctx.stroke();

        // Crew neckline + subtle silver chain necklace
        ctx.fillStyle = '#e5b899';
        ctx.beginPath(); ctx.ellipse(cx, hipY - 101, 14, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(cx, hipY - 100, 15, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.setLineDash([2.5, 2.5]);
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, hipY - 100, 15, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.setLineDash([]);

        // Left arm holding whiteboard
        ComicSprites.ink(ctx, 2.8);
        ctx.fillStyle = '#e5b899';
        ctx.beginPath(); ctx.roundRect(cx - 56, hipY - 68, 18, 46, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e2f4a';
        ctx.beginPath(); ctx.roundRect(cx - 58, hipY - 96, 22, 34, 9); ctx.fill(); ctx.stroke();
        ctx.save();
        ctx.translate(cx - 56, hipY - 40);
        ctx.rotate(pose === 'facepalm' ? 0.14 : -0.1);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
        ctx.fillRect(-38, -32, 76, 62); ctx.strokeRect(-38, -32, 76, 62);
        ctx.fillStyle = '#e11d48'; ctx.font = `900 11px ${FONT_SERIF}`; ctx.textAlign = 'center';
        ctx.fillText('我沒有要', 0, -10);
        ctx.fillText('推銷喔!', 0, 6);
        ctx.fillStyle = '#0f172a'; ctx.font = `bold 9px ${FONT_SERIF}`;
        ctx.fillText('至少十個!', 0, 22);
        ctx.restore();

        // Head (no glasses, relaxed clean jawline)
        const hy = hipY - 134;
        ComicSprites.drawHeadBase(ctx, cx, hy, 26, 29, '#ebb995');

        // Fluffy messy curly dark-brown hair (layered curls, distinct silhouette)
        ComicSprites.ink(ctx, 2.6);
        const curls = [
            [-22, -20, 12], [-10, -28, 13], [4, -30, 14], [18, -24, 13], [26, -12, 11],
            [-27, -10, 10], [-14, -18, 11], [0, -20, 12], [14, -16, 11], [22, -6, 9],
            [-6, -34, 10], [10, -35, 10], [-18, -11, 8], [2, -13, 9], [16, -9, 8]
        ];
        curls.forEach(([dx, dy, r], i) => {
            ctx.fillStyle = i % 3 === 0 ? '#4a3525' : (i % 2 === 0 ? '#3a281d' : '#2a1d16');
            ctx.beginPath(); ctx.arc(cx + dx, hy + dy, r, 0, Math.PI * 2); ctx.fill();
            ctx.stroke();
        });
        // Warm curly highlights
        ctx.strokeStyle = 'rgba(180, 135, 95, 0.45)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx - 8, hy - 28, 6, Math.PI, Math.PI * 1.7); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 8, hy - 29, 7, Math.PI * 1.1, Math.PI * 1.8); ctx.stroke();

        // Thick relaxed brows + calm eyes (NO glasses!)
        ComicSprites.ink(ctx, 3.0);
        ctx.beginPath(); ctx.moveTo(cx - 18, hy - 7); ctx.lineTo(cx - 6, hy - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 6, hy - 8); ctx.lineTo(cx + 18, hy - 7); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.ellipse(cx - 11, hy - 1, 2.8, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 11, hy - 1, 2.8, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        // Subtle nose shadow
        ctx.strokeStyle = 'rgba(90, 50, 35, 0.45)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(cx, hy + 1); ctx.lineTo(cx + 2, hy + 8); ctx.lineTo(cx - 2, hy + 9); ctx.stroke();

        ComicSprites.ink(ctx, 2.4);
        if (pose === 'facepalm') {
            ctx.beginPath(); ctx.arc(cx, hy + 17, 6, Math.PI + 0.3, -0.3); ctx.stroke();
            ctx.fillStyle = '#1e2f4a';
            ctx.beginPath(); ctx.roundRect(cx + 28, hipY - 96, 22, 34, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ebb995';
            ctx.beginPath(); ctx.moveTo(cx + 34, hipY - 84); ctx.lineTo(cx + 52, hipY - 118); ctx.lineTo(cx + 18, hy - 4); ctx.lineTo(cx + 6, hy + 4); ctx.lineTo(cx + 36, hipY - 104); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
            // Relaxed confident half-smirk
            ctx.beginPath(); ctx.moveTo(cx - 7, hy + 15); ctx.quadraticCurveTo(cx + 2, hy + 19, cx + 10, hy + 13); ctx.stroke();
            // Right arm pointing forward coaching!
            ctx.fillStyle = '#1e2f4a';
            ctx.beginPath(); ctx.roundRect(cx + 28, hipY - 96, 22, 34, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ebb995';
            ctx.beginPath(); ctx.roundRect(cx + 38, hipY - 92, 42, 18, 8); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(cx + 74, hipY - 110, 9, 26, 4); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
    },

    // ========================================================================
    // 2. 助教攝影師（手持穩定器手機拍攝）
    // ========================================================================
    drawCameraman(ctx, cx, footY) {
        const hipY = ComicSprites.drawShoesAndLegs(ctx, cx, footY, '#1e293b', '#0f172a', 17, 13, false);
        ComicSprites.ink(ctx, 3);
        // Dark hoodie
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(cx - 32, hipY + 8); ctx.lineTo(cx - 36, hipY - 92);
        ctx.quadraticCurveTo(cx, hipY - 108, cx + 36, hipY - 92);
        ctx.lineTo(cx + 32, hipY + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Head + red cap facing left toward the student
        const hy = hipY - 128;
        ComicSprites.drawHeadBase(ctx, cx, hy, 24, 27, '#ecc0a1');
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath(); ctx.arc(cx, hy - 8, 26, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillRect(cx - 36, hy - 11, 46, 7); ctx.strokeRect(cx - 36, hy - 11, 46, 7);
        // Eyes focused left
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(cx - 12, hy, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 4, hy, 2.8, 0, Math.PI * 2); ctx.fill();
        // Arms holding smartphone gimbal aiming left
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.roundRect(cx - 58, hipY - 86, 44, 20, 9); ctx.fill(); ctx.stroke();
        // Gimbal & phone
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 72, hipY - 90, 8, 36);
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
        ctx.fillRect(cx - 84, hipY - 112, 22, 34); ctx.strokeRect(cx - 84, hipY - 112, 22, 34);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(cx - 78, hipY - 98, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(cx - 67, hipY - 106, 3.2, 0, Math.PI * 2); ctx.fill();
    },

    // ========================================================================
    // 3. 6 位可扮演怪人學生（全身站立）
    // ========================================================================
    drawStudent(ctx, id, cx, footY, pose = 'idle') {
        ctx.save();
        if (pose === 'talk') ctx.translate(6, -2);
        if (pose === 'cringe') ctx.translate(-6, 4);

        if (id === 'pigeon_king') {
            ComicSprites.drawStudentPigeon(ctx, cx, footY, pose);
            ctx.restore();
            return;
        }

        const cfg = {
            plaid_otaku: { pant: '#4b5563', shoe: '#e5e7eb', wide: true, shirt: '#a8926d', skin: '#ecc0a1' },
            li_zhang: { pant: '#57534e', shoe: '#78350f', wide: false, shirt: '#16a34a', skin: '#e0ab89' },
            tarot_mystic: { pant: '#1e1b2e', shoe: '#18181b', wide: false, shirt: '#4c1d95', skin: '#e2be9e' },
            store_clerk: { pant: '#1e3a8a', shoe: '#cbd5e1', wide: false, shirt: '#ea580c', skin: '#e5d4c8' },
            iron_guard: { pant: '#172554', shoe: '#0f172a', wide: true, shirt: '#1e3a8a', skin: '#d69e7a' }
        }[id] || { pant: '#4b5563', shoe: '#e5e7eb', wide: false, shirt: '#64748b', skin: '#ecc0a1' };

        const hipY = ComicSprites.drawShoesAndLegs(ctx, cx, footY, cfg.pant, cfg.shoe, 18, 15, cfg.wide);
        ComicSprites.ink(ctx, 3);

        // Body & distinctive outfit
        const tw = cfg.wide ? 44 : 36;
        ctx.fillStyle = cfg.shirt;
        if (id === 'tarot_mystic') {
            ctx.beginPath();
            ctx.moveTo(cx - 46, footY - 12); ctx.lineTo(cx - 38, hipY - 104);
            ctx.quadraticCurveTo(cx, hipY - 118, cx + 38, hipY - 104);
            ctx.lineTo(cx + 46, footY - 12); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(cx - tw, hipY + 8); ctx.lineTo(cx - tw - 2, hipY - 96);
            ctx.quadraticCurveTo(cx, hipY - 112, cx + tw + 2, hipY - 96);
            ctx.lineTo(cx + tw, hipY + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // Outfit details
        if (id === 'plaid_otaku') {
            ctx.strokeStyle = 'rgba(40,30,20,0.45)'; ctx.lineWidth = 2.5;
            for (let x = cx - 34; x <= cx + 34; x += 14) { ctx.beginPath(); ctx.moveTo(x, hipY - 98); ctx.lineTo(x, hipY + 6); ctx.stroke(); }
            for (let y = hipY - 88; y <= hipY; y += 16) { ctx.beginPath(); ctx.moveTo(cx - 40, y); ctx.lineTo(cx + 40, y); ctx.stroke(); }
            // Canvas tote bag on shoulder
            ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(cx - 26, hipY - 96); ctx.lineTo(cx + 26, hipY - 14); ctx.stroke();
            ComicSprites.ink(ctx, 2.8);
            ctx.fillStyle = '#e7e5e4';
            ctx.fillRect(cx + 12, hipY - 22, 34, 42); ctx.strokeRect(cx + 12, hipY - 22, 34, 42);
        } else if (id === 'li_zhang') {
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 12, hipY - 102, 24, 108); ctx.strokeRect(cx - 12, hipY - 102, 24, 108);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(cx - 32, hipY - 78, 20, 28); ctx.strokeRect(cx - 32, hipY - 78, 20, 28);
            // Megaphone in right hand
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.moveTo(cx + 30, hipY - 58); ctx.lineTo(cx + 68, hipY - 74); ctx.lineTo(cx + 68, hipY - 38); ctx.lineTo(cx + 30, hipY - 50); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626'; ctx.fillRect(cx + 24, hipY - 60, 10, 18); ctx.strokeRect(cx + 24, hipY - 60, 10, 18);
        } else if (id === 'tarot_mystic') {
            // Glowing crystal ball in front!
            const glow = ctx.createRadialGradient(cx + 18, hipY - 46, 4, cx + 18, hipY - 46, 36);
            glow.addColorStop(0, 'rgba(125,211,252,0.9)'); glow.addColorStop(1, 'rgba(125,211,252,0)');
            ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx + 18, hipY - 46, 36, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.arc(cx + 18, hipY - 46, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (id === 'store_clerk') {
            ctx.fillStyle = '#15803d'; ctx.fillRect(cx - 36, hipY - 52, 72, 10);
            ctx.fillStyle = '#facc15'; ctx.fillRect(cx - 36, hipY - 42, 72, 8);
            // Tea-egg ladle
            ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(cx + 28, hipY - 30); ctx.lineTo(cx + 56, hipY - 92); ctx.stroke();
            ComicSprites.ink(ctx, 2.5); ctx.fillStyle = '#cbd5e1';
            ctx.beginPath(); ctx.arc(cx + 58, hipY - 96, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (id === 'iron_guard') {
            ctx.fillStyle = '#fbbf24'; ctx.fillRect(cx - 42, hipY - 96, 22, 9); ctx.strokeRect(cx - 42, hipY - 96, 22, 9);
            ctx.fillRect(cx + 20, hipY - 96, 22, 9); ctx.strokeRect(cx + 20, hipY - 96, 22, 9);
            ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx - 10, hipY - 96); ctx.lineTo(cx, hipY - 58); ctx.lineTo(cx + 10, hipY - 96); ctx.stroke();
            ComicSprites.ink(ctx, 2.5); ctx.fillStyle = '#e2e8f0';
            ctx.beginPath(); ctx.arc(cx, hipY - 55, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Muscular crossed arms
            ctx.fillStyle = '#1e3a8a';
            ctx.beginPath(); ctx.roundRect(cx - 42, hipY - 62, 84, 24, 10); ctx.fill(); ctx.stroke();
        }

        // Head
        const hy = hipY - 134;
        ComicSprites.drawHeadBase(ctx, cx, hy, id === 'plaid_otaku' ? 30 : 27, 30, cfg.skin);

        // Hair / hat
        ctx.fillStyle = id === 'li_zhang' ? '#d1d5db' : '#18181b';
        if (id === 'iron_guard') {
            ctx.fillStyle = '#172554';
            ctx.beginPath(); ctx.roundRect(cx - 32, hy - 44, 64, 24, 6); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(cx, hy - 20, 36, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(cx, hy - 34, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (id === 'store_clerk') {
            ctx.beginPath(); ctx.arc(cx, hy - 12, 29, Math.PI, 0); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 28, hy - 26, 56, 12); ctx.strokeRect(cx - 28, hy - 26, 56, 12);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - 12, hy - 16, 44, 6);
            // Eyebags
            ctx.fillStyle = 'rgba(88,28,135,0.45)';
            ctx.beginPath(); ctx.ellipse(cx - 10, hy + 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + 10, hy + 2, 7, 3.5, 0, 0, Math.PI * 2); ctx.fill();
        } else if (id === 'tarot_mystic') {
            ctx.fillStyle = '#3b1d68';
            ctx.beginPath(); ctx.arc(cx, hy - 8, 35, Math.PI * 0.9, Math.PI * 0.1); ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.arc(cx, hy - 12, 29, Math.PI, 0); ctx.fill(); ctx.stroke();
        }

        // Glasses / eyes
        if (id === 'plaid_otaku') ComicSprites.drawGlasses(ctx, cx, hy - 4, 3.5, '#0f172a');
        if (id === 'tarot_mystic') ComicSprites.drawGlasses(ctx, cx, hy - 4, 3, '#fbbf24', '#0f172a', true);
        if (id !== 'tarot_mystic') {
            ctx.fillStyle = '#0f172a';
            const r = pose === 'cringe' ? 2 : 3;
            ctx.beginPath(); ctx.arc(cx - 11, hy - 4, r, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 11, hy - 4, r, 0, Math.PI * 2); ctx.fill();
        }

        // Mouth by pose
        ComicSprites.ink(ctx, 2.4);
        if (pose === 'cringe') {
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath(); ctx.ellipse(cx, hy + 15, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (pose === 'talk') {
            ctx.fillStyle = '#991b1b';
            ctx.beginPath(); ctx.ellipse(cx + 2, hy + 13, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.arc(cx, hy + 10, 7, 0.3, Math.PI - 0.3); ctx.stroke();
        }

        if (pose === 'cringe') {
            ctx.fillStyle = '#7dd3fc';
            ctx.beginPath(); ctx.moveTo(cx - 22, hy - 18); ctx.quadraticCurveTo(cx - 16, hy - 4, cx - 22, hy + 1); ctx.quadraticCurveTo(cx - 28, hy - 4, cx - 22, hy - 18); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
    },

    drawStudentPigeon(ctx, cx, footY, pose) {
        ComicSprites.ink(ctx, 3.2);
        // Crumpled fried-chicken bag perch
        ctx.fillStyle = '#d4a373';
        ctx.beginPath(); ctx.moveTo(cx - 48, footY - 40); ctx.lineTo(cx + 48, footY - 44); ctx.lineTo(cx + 58, footY - 2); ctx.lineTo(cx - 58, footY - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b91c1c'; ctx.font = `900 16px ${FONT_SERIF}`; ctx.textAlign = 'center';
        ctx.fillText('鹹酥雞', cx, footY - 18);
        // Legs
        ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx - 18, footY - 62); ctx.lineTo(cx - 22, footY - 42); ctx.moveTo(cx + 18, footY - 62); ctx.lineTo(cx + 22, footY - 42); ctx.stroke();
        ComicSprites.ink(ctx, 3.2);
        // Plump body
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.ellipse(cx, footY - 118, 52, 62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Flapping wings when cringe!
        if (pose === 'cringe') {
            ctx.fillStyle = '#475569';
            ctx.beginPath(); ctx.moveTo(cx - 38, footY - 135); ctx.lineTo(cx - 90, footY - 190); ctx.lineTo(cx - 52, footY - 96); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + 38, footY - 135); ctx.lineTo(cx + 90, footY - 190); ctx.lineTo(cx + 52, footY - 96); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        // Iridescent neck + gold chain
        const ng = ctx.createLinearGradient(cx - 30, footY - 185, cx + 30, footY - 135);
        ng.addColorStop(0, '#7c3aed'); ng.addColorStop(0.5, '#10b981'); ng.addColorStop(1, '#06b6d4');
        ctx.fillStyle = ng; ctx.beginPath(); ctx.ellipse(cx, footY - 156, 30, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, footY - 152, 26, 0.15, Math.PI - 0.15); ctx.stroke();
        ComicSprites.ink(ctx, 3.2);
        // Head + aviator shades + beak
        const hy = footY - 196;
        ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, hy, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ComicSprites.drawGlasses(ctx, cx, hy - 4, 3.2, '#fbbf24', '#0f172a', false);
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.moveTo(cx - 10, hy + 8); ctx.lineTo(cx + 10, hy + 8); ctx.lineTo(cx, pose === 'cringe' ? hy + 28 : hy + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    },

    // ========================================================================
    // 4. 捷運 × 百貨商圈虛構成年路人（全身站立，道具鮮明）
    // ========================================================================
    drawPasserby(ctx, p, cx, footY, mood = 'idle') {
        ctx.save();
        if (mood === 'leave') {
            ctx.scale(-1, 1);
            ctx.translate(-2 * cx, 0);
        }
        const hipY = ComicSprites.drawShoesAndLegs(ctx, cx, footY, '#334155', '#1e293b', 14, 12, false);
        ComicSprites.ink(ctx, 3);

        // Stylish modern coat / jacket
        ctx.fillStyle = p.coatColor;
        ctx.beginPath();
        ctx.moveTo(cx - 34, hipY + 18);
        ctx.lineTo(cx - 28, hipY - 94);
        ctx.quadraticCurveTo(cx, hipY - 108, cx + 28, hipY - 94);
        ctx.lineTo(cx + 34, hipY + 18);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ComicSprites.hatch(ctx, cx + 8, hipY - 92, 24, 106, 6, 'rgba(15,23,42,0.18)');
        ComicSprites.ink(ctx, 3);
        ctx.beginPath();
        ctx.moveTo(cx - 34, hipY + 18);
        ctx.lineTo(cx - 28, hipY - 94);
        ctx.quadraticCurveTo(cx, hipY - 108, cx + 28, hipY - 94);
        ctx.lineTo(cx + 34, hipY + 18);
        ctx.closePath();
        ctx.stroke();

        // Inner blouse & accent scarf
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(cx - 10, hipY - 98); ctx.lineTo(cx + 10, hipY - 98); ctx.lineTo(cx + 8, hipY - 30); ctx.lineTo(cx - 8, hipY - 30); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.accent;
        ctx.beginPath(); ctx.roundRect(cx - 14, hipY - 100, 28, 10, 4); ctx.fill(); ctx.stroke();

        // Back hair
        const hy = hipY - 134;
        ctx.fillStyle = p.hairColor;
        ctx.beginPath(); ctx.ellipse(cx, hy + 8, 32, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Face
        ComicSprites.drawHeadBase(ctx, cx, hy, 23, 27, '#f7dac6');
        // Front bangs
        ctx.fillStyle = p.hairColor;
        ctx.beginPath();
        ctx.moveTo(cx - 25, hy - 2);
        ctx.quadraticCurveTo(cx - 24, hy - 34, cx, hy - 34);
        ctx.quadraticCurveTo(cx + 24, hy - 34, cx + 25, hy - 2);
        ctx.lineTo(cx + 16, hy - 14); ctx.lineTo(cx - 4, hy - 10); ctx.lineTo(cx - 16, hy - 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Eyes & mouth
        if (mood === 'smile') {
            ComicSprites.ink(ctx, 2.5);
            ctx.beginPath(); ctx.arc(cx - 9, hy - 2, 5, Math.PI, 0); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 9, hy - 2, 5, Math.PI, 0); ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, hy + 10, 8, 0.1, Math.PI - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx - 9, hy - 2, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 9, hy - 2, 2.8, 0, Math.PI * 2); ctx.fill();
            ComicSprites.ink(ctx, 2.3);
            if (mood === 'leave') {
                ctx.beginPath(); ctx.moveTo(cx - 6, hy + 13); ctx.quadraticCurveTo(cx, hy + 10, cx + 6, hy + 13); ctx.stroke();
            } else {
                ctx.beginPath(); ctx.arc(cx, hy + 9, 6, 0.3, Math.PI - 0.3); ctx.stroke();
            }
        }

        // Prop
        ComicSprites.ink(ctx, 2.5);
        if (p.prop === 'boba') {
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(cx - 44, hipY - 56, 18, 28); ctx.strokeRect(cx - 44, hipY - 56, 18, 28);
            ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 43, hipY - 38, 16, 9);
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(cx - 35, hipY - 56); ctx.lineTo(cx - 32, hipY - 72); ctx.stroke();
        } else if (p.prop === 'bags') {
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(cx + 26, hipY - 22, 28, 38); ctx.strokeRect(cx + 26, hipY - 22, 28, 38);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(cx - 52, hipY - 18, 24, 34); ctx.strokeRect(cx - 52, hipY - 18, 24, 34);
        } else if (p.prop === 'coffee') {
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 44, hipY - 54, 16, 26); ctx.strokeRect(cx - 44, hipY - 54, 16, 26);
            ctx.fillStyle = '#78350f'; ctx.fillRect(cx - 44, hipY - 46, 16, 9);
        } else if (p.prop === 'cake') {
            ctx.fillStyle = '#fce7f3'; ctx.fillRect(cx - 26, hipY - 46, 52, 28); ctx.strokeRect(cx - 26, hipY - 46, 52, 28);
            ctx.strokeStyle = '#db2777'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(cx, hipY - 46); ctx.lineTo(cx, hipY - 18); ctx.stroke();
        } else if (p.prop === 'briefcase') {
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(cx + 24, hipY - 12, 34, 28, 5); ctx.fill(); ctx.stroke();
        } else if (p.prop === 'phone') {
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(cx - 42, hipY - 56, 14, 24, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(cx - 40, hipY - 53, 10, 18);
        }

        ctx.restore();
    }
};
