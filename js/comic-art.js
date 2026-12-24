/**
 * ============================================================================
 * 6. HIGH-DETAIL PROCEDURAL TAIWANESE COMIC-NOIR ARTWORK GENERATOR
 * ============================================================================
 * 仿《街友本色 I》厚黑墨線 + 霓虹水彩網點漫畫風格，將場景移至「淡水捷運站廣場」。
 * 包含：封面、4 張劇情分鏡、選角廣場、對戰背景，以及 6 位奇怪實戰對象的
 * 多表情半身立繪（idle / talk / burn / joy），離線與 file:// 模式皆可完整呈現。
 */
class ComicArtGenerator {
    static generateAllTextures(scene) {
        const W = GAME_W;
        const H = GAME_H;
        const makeTex = (key, w, h, fn) => {
            if (scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING') return;
            const ct = scene.textures.createCanvas(key, w, h);
            fn(ct.getContext(), w, h);
            ct.refresh();
        };

        const makeHiResTex = (key, w, h, fn) => {
            if (scene.textures.exists(key) && scene.textures.get(key).key !== '__MISSING') return;
            const scale = typeof RENDER_SCALE === 'number' ? RENDER_SCALE : 2;
            const ct = scene.textures.createCanvas(key, w * scale, h * scale);
            const ctx = ct.getContext();
            ctx.save();
            ctx.scale(scale, scale);
            fn(ctx, w, h);
            ctx.restore();
            ct.refresh();
        };

        makeHiResTex('bg-plaza', W, H, (ctx) => ComicArtGenerator.drawPlazaBackdrop(ctx, W, H));
        makeHiResTex('bg-play', W, H, (ctx) => ComicArtGenerator.drawPlayBackdrop(ctx, W, H));

        // 6 位母胎單身魯蛇學員選角小頭像（140x140）與結算立繪備援
        WEIRD_TARGETS.forEach(t => {
            makeTex(`avatar-${t.id}`, 140, 140, (ctx) => {
                if (typeof CharacterArt !== 'undefined') {
                    CharacterArt.drawStudentAvatar(ctx, t, 140);
                    return;
                }
                ctx.fillStyle = '#14172b';
                ctx.beginPath(); ctx.arc(70, 70, 64, 0, Math.PI * 2); ctx.fill();
            });
            ['idle', 'joy'].forEach(mood => {
                makeTex(`portrait-${t.id}-${mood}`, W, H, (ctx) => {
                    if (typeof CharacterArt !== 'undefined') {
                        ctx.save();
                        ctx.translate(270, 740);
                        ctx.scale(2.1, 2.1);
                        CharacterArt.drawLoserStudent(ctx, t, 0, 0, 'idle');
                        ctx.restore();
                    }
                });
            });
        });

        // Mr. Johnson 場邊小頭像（128x128 寫實青年漫畫風，含白板講堂背景）
        makeTex('avatar-johnson', 128, 128, (ctx) => {
            if (typeof RealisticJohnsonArt !== 'undefined') {
                RealisticJohnsonArt.drawAvatar(ctx, 128);
                return;
            }
            ctx.save();
            ctx.beginPath();
            ctx.arc(64, 64, 58, 0, Math.PI * 2);
            ctx.fillStyle = '#e2e8f0';
            ctx.fill();
            ctx.clip();
            ctx.translate(64, 82);
            ctx.scale(0.45, 0.45);
            ComicArtGenerator.drawMrJohnson(ctx, 0, 10, 1.0, false);
            ctx.restore();
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(64, 64, 58, 0, Math.PI * 2);
            ctx.stroke();
        });

        // 助教攝影師頭像（手持穩定器手機拍攝中）
        makeTex('avatar-cameraman', 128, 128, (ctx) => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(64, 64, 58, 0, Math.PI * 2);
            ctx.fillStyle = '#1e293b';
            ctx.fill();
            ctx.clip();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 3.5;
            // Hoodie shoulders
            ctx.fillStyle = '#334155';
            ctx.beginPath(); ctx.roundRect(18, 76, 92, 60, 18); ctx.fill(); ctx.stroke();
            // Head & baseball cap
            ctx.fillStyle = '#ecc0a1';
            ctx.beginPath(); ctx.arc(64, 58, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626';
            ctx.beginPath(); ctx.arc(64, 50, 25, Math.PI, 0); ctx.fill(); ctx.stroke();
            ctx.fillRect(38, 46, 56, 8); ctx.strokeRect(38, 46, 56, 8);
            // Smartphone gimbal in front of face
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(72, 42, 34, 50);
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
            ctx.strokeRect(72, 42, 34, 50);
            // Camera lens + red REC dot
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.arc(89, 58, 7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(98, 49, 4, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.stroke();
        });

        // 女生立繪已統一由 ComicSprites + CharacterArt 生成高精細版本
    }

    static drawPasserby(ctx, p, mood = 'idle') {
        const cx = 140;
        ctx.save();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Subtle sunlit rim aura behind character
        const bg = ctx.createRadialGradient(cx, 150, 20, cx, 150, 140);
        bg.addColorStop(0, 'rgba(255,255,255,0.65)');
        bg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(cx, 150, 140, 0, Math.PI * 2); ctx.fill();

        // Back hair silhouette
        ctx.fillStyle = p.hairColor;
        ctx.beginPath();
        ctx.ellipse(cx, 128, 62, 74, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Stylish modern coat / blazer / cardigan shoulders
        ctx.fillStyle = p.coatColor;
        ctx.beginPath();
        ctx.moveTo(52, 355);
        ctx.lineTo(66, 208);
        ctx.quadraticCurveTo(cx, 182, 214, 208);
        ctx.lineTo(228, 355);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Inner top + collar scarf accent
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(116, 194); ctx.lineTo(164, 194); ctx.lineTo(154, 272); ctx.lineTo(126, 272);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = p.accent;
        ctx.beginPath(); ctx.roundRect(114, 190, 52, 16, 6); ctx.fill(); ctx.stroke();

        // Neck & head
        ctx.fillStyle = '#f3d2bc';
        ctx.fillRect(cx - 14, 166, 28, 30); ctx.strokeRect(cx - 14, 166, 28, 30);
        ctx.fillStyle = '#f7dac6';
        ctx.beginPath(); ctx.ellipse(cx, 120, 48, 56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Bangs & sleek side hair
        ctx.fillStyle = p.hairColor;
        ctx.beginPath();
        ctx.moveTo(cx - 50, 120);
        ctx.quadraticCurveTo(cx - 48, 56, cx, 56);
        ctx.quadraticCurveTo(cx + 48, 56, cx + 50, 120);
        ctx.lineTo(cx + 38, 92);
        ctx.lineTo(cx + 10, 84);
        ctx.lineTo(cx - 18, 96);
        ctx.lineTo(cx - 38, 86);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Eyes
        if (mood === 'smile') {
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(cx - 18, 118, 9, Math.PI, 0); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 18, 118, 9, Math.PI, 0); ctx.stroke();
            ctx.fillStyle = 'rgba(244,63,94,0.28)';
            ctx.beginPath(); ctx.arc(cx - 28, 132, 9, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 28, 132, 9, 0, Math.PI * 2); ctx.fill();
        } else if (mood === 'leave') {
            // Polite awkward side-eye / sweat drop
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx - 18, 118, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + 18, 118, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx - 14, 118, 3.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 22, 118, 3.5, 0, Math.PI * 2); ctx.fill();
            // Sweat drop
            ctx.fillStyle = '#7dd3fc';
            ctx.beginPath(); ctx.moveTo(cx + 38, 88); ctx.quadraticCurveTo(cx + 46, 102, cx + 38, 108); ctx.quadraticCurveTo(cx + 30, 102, cx + 38, 88); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.arc(cx - 18, 118, 5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 18, 118, 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx - 19, 116, 1.8, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 17, 116, 1.8, 0, Math.PI * 2); ctx.fill();
        }

        // Brows & mouth
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
        if (mood === 'smile') {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, 144, 13, 0.1, Math.PI - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (mood === 'leave') {
            ctx.beginPath(); ctx.moveTo(cx - 11, 148); ctx.quadraticCurveTo(cx, 144, cx + 11, 148); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.arc(cx, 142, 10, 0.3, Math.PI - 0.3); ctx.stroke();
        }

        // Distinct everyday shopping prop
        if (p.prop === 'boba') {
            ctx.fillStyle = '#fef3c7'; ctx.fillRect(192, 232, 30, 44); ctx.strokeRect(192, 232, 30, 44);
            ctx.fillStyle = '#92400e'; ctx.fillRect(194, 260, 26, 14);
            ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(207, 232); ctx.lineTo(212, 206); ctx.stroke();
        } else if (p.prop === 'bags') {
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(184, 252, 42, 56); ctx.strokeRect(184, 252, 42, 56);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(54, 260, 38, 50); ctx.strokeRect(54, 260, 38, 50);
        } else if (p.prop === 'coffee') {
            ctx.fillStyle = '#f8fafc'; ctx.fillRect(190, 236, 26, 40); ctx.strokeRect(190, 236, 26, 40);
            ctx.fillStyle = '#78350f'; ctx.fillRect(190, 250, 26, 14);
        } else if (p.prop === 'cake') {
            ctx.fillStyle = '#fce7f3'; ctx.fillRect(102, 266, 76, 44); ctx.strokeRect(102, 266, 76, 44);
            ctx.strokeStyle = '#db2777'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(140, 266); ctx.lineTo(140, 310); ctx.stroke();
        } else if (p.prop === 'briefcase') {
            ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(178, 272, 56, 42, 6); ctx.fill(); ctx.stroke();
        } else if (p.prop === 'phone') {
            ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(186, 232, 24, 42, 4); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(190, 238, 16, 30);
        }

        ctx.restore();
    }

    // ========================================================================
    // 手繪鋼筆墨線 × 淡彩水彩 × 排線陰影 共用工具（延續《街友本色》手繪畫風，全新陽光都會場景風格）
    // ========================================================================
    static rand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
    }

    static sketchLine(ctx, x1, y1, x2, y2, seed = 1, jitter = 1.1) {
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const steps = Math.max(2, Math.round(dist / 22));
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const n = (ComicArtGenerator.rand(seed + i * 7.3) - 0.5) * 2 * jitter;
            const nx = -(y2 - y1) / (dist || 1);
            const ny = (x2 - x1) / (dist || 1);
            ctx.lineTo(x1 + (x2 - x1) * t + nx * n, y1 + (y2 - y1) * t + ny * n);
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    static sketchRect(ctx, x, y, w, h, seed = 1, jitter = 0.9) {
        ComicArtGenerator.sketchLine(ctx, x, y, x + w, y, seed + 1, jitter);
        ComicArtGenerator.sketchLine(ctx, x + w, y, x + w, y + h, seed + 2, jitter);
        ComicArtGenerator.sketchLine(ctx, x + w, y + h, x, y + h, seed + 3, jitter);
        ComicArtGenerator.sketchLine(ctx, x, y + h, x, y, seed + 4, jitter);
    }

    static hatchRect(ctx, x, y, w, h, spacing = 6, color = 'rgba(15, 23, 42, 0.14)', slope = 0.65) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.9;
        for (let ix = x - h; ix < x + w + h; ix += spacing) {
            ctx.beginPath();
            ctx.moveTo(ix, y);
            ctx.lineTo(ix + h * slope, y + h);
            ctx.stroke();
        }
        ctx.restore();
    }

    static watercolorWash(ctx, x, y, w, h, c1, c2, blobs = 4, seed = 1) {
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, c1);
        g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, h);
        for (let i = 0; i < blobs; i++) {
            const bx = x + ComicArtGenerator.rand(seed + i * 3.1) * w;
            const by = y + ComicArtGenerator.rand(seed + i * 5.7) * h;
            const br = Math.max(24, Math.min(w, h) * (0.35 + ComicArtGenerator.rand(seed + i * 9.3) * 0.45));
            const rg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
            rg.addColorStop(0, i % 2 === 0 ? 'rgba(255,252,235,0.16)' : 'rgba(56,189,248,0.08)');
            rg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    static drawPaperTexture(ctx, W, H) {
        ctx.save();
        // 細緻冷壓水彩紙纖維紋理（延續手繪原畫紙感，明亮乾淨不顯髒）
        ctx.fillStyle = 'rgba(255, 250, 236, 0.08)';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.045)';
        ctx.lineWidth = 0.8;
        for (let i = 0; i < 190; i++) {
            const x = ComicArtGenerator.rand(i * 1.3 + 9) * W;
            const y = ComicArtGenerator.rand(i * 2.7 + 3) * H;
            const len = 8 + ComicArtGenerator.rand(i * 4.1) * 26;
            const a = ComicArtGenerator.rand(i * 6.3) * Math.PI;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
            ctx.stroke();
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.032)';
        for (let i = 0; i < 240; i++) {
            const x = ComicArtGenerator.rand(i * 7.1 + 4) * W;
            const y = ComicArtGenerator.rand(i * 3.9 + 11) * H;
            ctx.fillRect(x, y, 1.4, 1.4);
        }
        ctx.restore();
    }

    static applyComicFinish(ctx, W, H, vigAlpha = 0.14) {
        ComicArtGenerator.drawPaperTexture(ctx, W, H);
        ctx.save();
        // 四周細緻鋼筆淡排線，保留手繪漫畫原稿的筆觸呼吸感
        ctx.strokeStyle = 'rgba(30, 58, 95, 0.07)';
        ctx.lineWidth = 0.9;
        for (let i = 0; i < 42; i++) {
            const x = ComicArtGenerator.rand(i * 11.1) * W;
            const y = ComicArtGenerator.rand(i * 13.7) * H;
            if (x > 58 && x < W - 58 && y > 68 && y < H - 78) continue;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 7, y + 15);
            ctx.stroke();
        }
        const vig = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.46, W / 2, H * 0.5, H * 0.76);
        vig.addColorStop(0, 'rgba(255,255,255,0)');
        vig.addColorStop(1, `rgba(14,116,144,${Math.min(0.14, vigAlpha * 0.75)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
    }

    static drawInkedTree(ctx, tx, ty, s, seed = 1) {
        ctx.save();
        // 樹幹與分枝（粗細自然的鋼筆手繪）
        ctx.fillStyle = '#8b6f52';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(tx - 9 * s, ty + 112 * s);
        ctx.quadraticCurveTo(tx - 6 * s, ty + 55 * s, tx - 7 * s, ty + 14 * s);
        ctx.lineTo(tx + 7 * s, ty + 14 * s);
        ctx.quadraticCurveTo(tx + 6 * s, ty + 55 * s, tx + 11 * s, ty + 112 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 樹皮垂直排線
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
        ctx.lineWidth = 1.1;
        for (let b = -3; b <= 3; b += 2) {
            ComicArtGenerator.sketchLine(ctx, tx + b * 2 * s, ty + 20 * s, tx + b * 2.2 * s, ty + 108 * s, seed + b, 0.9);
        }
        // 分枝伸入樹冠
        ctx.strokeStyle = '#5c4632';
        ctx.lineWidth = 3 * s;
        ComicArtGenerator.sketchLine(ctx, tx - 2 * s, ty + 26 * s, tx - 28 * s, ty - 4 * s, seed + 11, 1.2);
        ComicArtGenerator.sketchLine(ctx, tx + 2 * s, ty + 22 * s, tx + 26 * s, ty - 8 * s, seed + 12, 1.2);

        // 多層水彩樹冠團塊（背光藍綠 → 中調翠綠 → 向陽嫩黃綠）
        const clusters = [
            { dx: -26, dy: 8, r: 30, col: '#2f855a' },
            { dx: 24, dy: 10, r: 28, col: '#276749' },
            { dx: 0, dy: 12, r: 32, col: '#2f855a' },
            { dx: -18, dy: -16, r: 32, col: '#48bb78' },
            { dx: 18, dy: -14, r: 29, col: '#38a169' },
            { dx: 0, dy: -26, r: 30, col: '#68d391' },
            { dx: -14, dy: -24, r: 20, col: '#9ae6b4' }
        ];
        clusters.forEach((cl, i) => {
            const cx = tx + cl.dx * s;
            const cy = ty + cl.dy * s;
            const r = cl.r * s;
            ctx.fillStyle = cl.col;
            ctx.beginPath();
            for (let a = 0; a <= 12; a++) {
                const ang = (a / 12) * Math.PI * 2;
                const rr = r * (0.86 + ComicArtGenerator.rand(seed + i * 17 + a * 3) * 0.22);
                const px = cx + Math.cos(ang) * rr;
                const py = cy + Math.sin(ang) * rr;
                if (a === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = i < 3 ? 2.0 : 1.5;
            ctx.stroke();
        });
        // 葉簇背光面手繪斜排線
        ctx.strokeStyle = 'rgba(20, 83, 45, 0.3)';
        ctx.lineWidth = 0.9;
        for (let k = 0; k < 22; k++) {
            const lx = tx + (ComicArtGenerator.rand(seed + k * 5.2) - 0.5) * 76 * s;
            const ly = ty + (ComicArtGenerator.rand(seed + k * 8.1) - 0.15) * 42 * s;
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + 4 * s, ly + 8 * s);
            ctx.stroke();
        }
        ctx.restore();
    }

    static drawNeonSign(ctx, x, y, w, h, bg, border, text, textColor = '#fff', vertical = true) {
        ctx.save();
        // 手繪街景商店看板（淡彩水彩底＋鋼筆外框，取代暗巷發光霓虹燈）
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.fillRect(x + 3, y + 4, w, h);
        ctx.fillStyle = bg;
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fillRect(x, y, w, h * 0.38);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.6;
        ComicArtGenerator.sketchRect(ctx, x, y, w, h, x + y, 0.65);
        ctx.strokeStyle = border;
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
        ctx.fillStyle = textColor;
        ctx.font = `900 ${vertical ? Math.floor(w * 0.58) : Math.floor(h * 0.52)}px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (vertical) {
            const chars = text.split('');
            const step = h / (chars.length + 0.6);
            chars.forEach((ch, idx) => ctx.fillText(ch, x + w / 2, y + step * (idx + 0.8)));
        } else {
            ctx.fillText(text, x + w / 2, y + h / 2 + 1);
        }
        ctx.restore();
    }

    static drawPottedPlant(ctx, x, y, s = 1, seed = 1) {
        ctx.save();
        // Soft ground shadow
        ctx.fillStyle = 'rgba(30, 58, 95, 0.16)';
        ctx.beginPath(); ctx.ellipse(x + 5 * s, y + 2 * s, 20 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
        // Cream ceramic planter
        ctx.fillStyle = '#e7e0d2';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 14 * s, y - 22 * s);
        ctx.lineTo(x + 14 * s, y - 22 * s);
        ctx.lineTo(x + 10 * s, y);
        ctx.lineTo(x - 10 * s, y);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ComicArtGenerator.hatchRect(ctx, x + 1 * s, y - 21 * s, 12 * s, 20 * s, 4, 'rgba(30,41,59,0.2)');
        // Leaves
        const leafCols = ['#2f855a', '#48bb78', '#68d391'];
        for (let i = 0; i < 6; i++) {
            const ang = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7 + (ComicArtGenerator.rand(seed + i) - 0.5) * 0.15;
            const len = (24 + ComicArtGenerator.rand(seed + i * 3) * 14) * s;
            ctx.fillStyle = leafCols[i % leafCols.length];
            ctx.beginPath();
            ctx.ellipse(x + Math.cos(ang) * len * 0.55, y - 22 * s + Math.sin(ang) * len * 0.55, len * 0.5, 5.5 * s, ang, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }
        ctx.restore();
    }

    static drawTamsuiSkyAndStation(ctx, W, H, variant = 'plaza') {
        const isPlay = variant === 'play';

        // 1. 台北西門町午後微暖真實天空（晴朗天藍 → 傍晚微金暖白地平線）
        ComicArtGenerator.watercolorWash(ctx, 0, 0, W, 495, isPlay ? '#3b82c4' : '#4a90ce', '#f7efe1', 6, isPlay ? 21 : 7);

        // 柔和層積雲
        const drawCloud = (cx, cy, r, sd) => {
            ctx.save();
            ctx.fillStyle = 'rgba(203, 222, 240, 0.65)';
            ctx.beginPath();
            ctx.arc(cx, cy + 5, r * 0.92, 0, Math.PI * 2);
            ctx.arc(cx - r * 0.58, cy + 12, r * 0.6, 0, Math.PI * 2);
            ctx.arc(cx + r * 0.6, cy + 10, r * 0.62, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 252, 244, 0.92)';
            ctx.beginPath();
            ctx.arc(cx, cy - 1, r * 0.92, 0, Math.PI * 2);
            ctx.arc(cx - r * 0.6, cy + 7, r * 0.62, 0, Math.PI * 2);
            ctx.arc(cx + r * 0.58, cy + 5, r * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(71, 85, 105, 0.25)';
            ctx.lineWidth = 1;
            ComicArtGenerator.sketchLine(ctx, cx - r * 1.05, cy + 14, cx + r * 1.02, cy + 13, sd, 0.8);
            ctx.restore();
        };
        drawCloud(112, 66, 42, 3);
        drawCloud(392, 58, 46, 9);

        // 2. 遠景中華路／西門商圈天際線大樓（空氣透視）
        const skyline = [
            { x: 164, y: 128, w: 64, h: 364, col: '#b6cadb' },
            { x: 222, y: 92, w: 72, h: 400, col: '#a3bcd1' },
            { x: 288, y: 146, w: 58, h: 346, col: '#c4d5e3' }
        ];
        skyline.forEach((b, i) => {
            ComicArtGenerator.watercolorWash(ctx, b.x, b.y, b.w, b.h, b.col, '#e2ebf2', 2, 30 + i);
            ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
            ctx.lineWidth = 1.1;
            ComicArtGenerator.sketchRect(ctx, b.x, b.y, b.w, b.h, 40 + i, 0.5);
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
            for (let wy = b.y + 16; wy < 360; wy += 14) {
                ctx.beginPath(); ctx.moveTo(b.x + 7, wy); ctx.lineTo(b.x + b.w - 7, wy); ctx.stroke();
            }
        });

        if (!isPlay) {
            // ================================================================
            // 場景 A（bg-plaza）：捷運西門站 6 號出口 × 西門紅樓 × 彩虹六號地景廣場
            // ================================================================
            // 3A. 左後方：西門紅樓（辰野式八角堂紅磚古蹟＋白色橫帶石飾）
            ctx.save();
            // 八角樓灰瓦斜屋頂與中央小塔樓
            ctx.fillStyle = '#475569';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(-6, 266); ctx.lineTo(68, 224); ctx.lineTo(146, 266); ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#9a3412';
            ctx.fillRect(50, 206, 36, 22); ctx.strokeRect(50, 206, 36, 22);
            // 紅磚牆體
            ComicArtGenerator.watercolorWash(ctx, 0, 266, 144, 222, '#b4533c', '#8c3725', 4, 55);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2;
            ComicArtGenerator.sketchRect(ctx, 0, 266, 144, 222, 56, 0.6);
            // 辰野式白色水平橫帶
            ctx.fillStyle = '#f1ece1';
            [284, 326, 372, 418].forEach(by => {
                ctx.fillRect(0, by, 144, 6);
                ctx.strokeStyle = 'rgba(30,41,59,0.45)';
                ctx.lineWidth = 0.9;
                ctx.strokeRect(0, by, 144, 6);
            });
            // 拱形古蹟窗列
            [22, 66, 110].forEach(wx => {
                ctx.fillStyle = '#334155';
                ctx.beginPath();
                ctx.arc(wx, 344, 11, Math.PI, 0);
                ctx.lineTo(wx + 11, 368); ctx.lineTo(wx - 11, 368); ctx.closePath();
                ctx.fill(); ctx.stroke();
            });
            ComicArtGenerator.drawNeonSign(ctx, 14, 386, 86, 24, '#7c2d12', '#fed7aa', '西門紅樓', '#fff7ed', false);
            ctx.restore();

            // 4A. 中左主角地標：捷運西門站 6 號出口（深灰鋼構斜頂玻璃帷幕亭）
            ctx.save();
            const ex = 88, ew = 178;
            // 斜切玻璃鋼構屋頂
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(ex - 10, 318);
            ctx.lineTo(ex + ew * 0.55, 286);
            ctx.lineTo(ex + ew + 10, 312);
            ctx.lineTo(ex + ew + 4, 326);
            ctx.lineTo(ex - 6, 328);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            // 玻璃帷幕主體
            ComicArtGenerator.watercolorWash(ctx, ex, 324, ew, 166, '#cbd5e1', '#94a3b8', 3, 120);
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4;
            ComicArtGenerator.sketchRect(ctx, ex, 324, ew, 166, 121, 0.5);
            // 台北捷運深藍橫幅標牌「西門站 出口 6」
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(ex + 4, 326, ew - 8, 38);
            ctx.strokeRect(ex + 4, 326, ew - 8, 38);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(ex + ew - 42, 330, 32, 30);
            ctx.fillStyle = '#0f172a';
            ctx.font = `900 18px ${FONT_NUM}`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('6', ex + ew - 26, 346);
            ctx.fillStyle = '#ffffff';
            ctx.font = `900 15px ${FONT_SERIF}`;
            ctx.textAlign = 'left';
            ctx.fillText('捷運西門站 Exit 6', ex + 12, 346);
            // 出口深色樓梯口與鋼骨格柵
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(ex + 20, 372, ew - 40, 118);
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
            for (let gx = ex + 20; gx <= ex + ew - 20; gx += 28) {
                ctx.beginPath(); ctx.moveTo(gx, 372); ctx.lineTo(gx, 490); ctx.stroke();
            }
            ctx.restore();

            // 5A. 右側：漢中街徒步區入口弧形轉角商業大樓（巨型曲面 LED 螢幕＋密集直招牌）
            const rx = 304, rw = W - rx;
            ComicArtGenerator.watercolorWash(ctx, rx, 78, rw, 412, '#e7e2d8', '#cbc3b5', 5, 81);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6;
            ComicArtGenerator.sketchRect(ctx, rx, 78, rw, 412, 82, 0.7);
            // 巨型轉角 LED 電視牆
            ComicArtGenerator.watercolorWash(ctx, rx + 14, 112, rw - 28, 128, '#0284c7', '#38bdf8', 3, 88);
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
            ctx.strokeRect(rx + 14, 112, rw - 28, 128);
            ctx.fillStyle = '#ffffff';
            ctx.font = `900 20px ${FONT_SERIF}`;
            ctx.textAlign = 'center';
            ctx.fillText('XIMENDING', rx + rw / 2, 162);
            ctx.fillStyle = '#fef08a';
            ctx.font = `900 15px ${FONT_SERIF}`;
            ctx.fillText('西門町徒步區', rx + rw / 2, 192);
            // 密集直立台灣商圈招牌群
            ComicArtGenerator.drawNeonSign(ctx, rx - 28, 152, 28, 116, '#e11d48', '#ffe4e6', '美妝藥妝', '#ffffff', true);
            ComicArtGenerator.drawNeonSign(ctx, rx - 24, 278, 24, 96, '#16a34a', '#dcfce7', '黑糖珍奶', '#ffffff', true);
            ComicArtGenerator.drawNeonSign(ctx, rx + 16, 256, rw - 32, 34, '#f59e0b', '#fef3c7', '阿宗風味麵線・香香雞', '#0f172a', false);
            // 一樓騎樓店面
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(rx + 8, 396, rw - 16, 94);
            ComicArtGenerator.drawNeonSign(ctx, rx + 10, 392, rw - 20, 28, '#0ea5e9', '#e0f2fe', '藥妝・潮牌・手搖飲', '#ffffff', false);

            ComicArtGenerator.drawInkedTree(ctx, 26, 386, 0.85, 11);
        } else {
            // ================================================================
            // 場景 B（bg-play）：西門町徒步區核心街頭（漢中街 × 武昌／峨眉街口）
            // ================================================================
            // 左側：經典西門萬年風商業大樓＋影城／娃娃機／炸雞手搖騎樓
            const lw = 196;
            ComicArtGenerator.watercolorWash(ctx, 0, 68, lw, 422, '#d9e5d6', '#b8cbb5', 5, 51);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6;
            ComicArtGenerator.sketchRect(ctx, 0, 68, lw, 422, 52, 0.7);
            for (let r = 0; r < 5; r++) {
                const wy = 136 + r * 46;
                ComicArtGenerator.watercolorWash(ctx, 16, wy, lw - 38, 28, '#94a3b8', '#e2e8f0', 1, 60 + r);
                ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6;
                ctx.strokeRect(16, wy, lw - 38, 28);
            }
            ComicArtGenerator.drawNeonSign(ctx, 14, 86, lw - 28, 38, '#15803d', '#dcfce7', '萬年商業大樓', '#ffffff', false);
            ComicArtGenerator.drawNeonSign(ctx, lw + 2, 132, 28, 124, '#dc2626', '#fee2e2', '電影街影城', '#fef08a', true);
            ComicArtGenerator.drawNeonSign(ctx, lw + 2, 268, 26, 102, '#7c3aed', '#f3e8ff', '夾娃娃機', '#ffffff', true);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 396, lw, 94);
            ComicArtGenerator.drawNeonSign(ctx, 8, 392, lw - 16, 30, '#f59e0b', '#fef3c7', '繼光炸雞・黑糖珍珠奶茶', '#0f172a', false);

            // 中景徒步區街道深處建築與「西門徒步區」橫幅
            ComicArtGenerator.watercolorWash(ctx, 196, 230, 148, 260, '#cbd5e1', '#94a3b8', 2, 140);
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
            ctx.strokeRect(196, 230, 148, 260);
            ComicArtGenerator.drawNeonSign(ctx, 208, 308, 124, 30, '#0284c7', '#e0f2fe', '西門町徒步區', '#ffffff', false);

            // 右側：大型玻璃帷幕潮流旗艦店與密集彩色招牌
            const rx = 344, rw = W - rx;
            ComicArtGenerator.watercolorWash(ctx, rx, 76, rw, 414, '#f5efe6', '#ded4c5', 5, 81);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6;
            ComicArtGenerator.sketchRect(ctx, rx, 76, rw, 414, 82, 0.7);
            ComicArtGenerator.watercolorWash(ctx, rx + 16, 134, rw - 32, 240, '#7dd3fc', '#e0f2fe', 3, 91);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
            ctx.strokeRect(rx + 16, 134, rw - 32, 240);
            ComicArtGenerator.drawNeonSign(ctx, rx + 14, 88, rw - 28, 36, '#e11d48', '#ffe4e6', '潮流服飾旗艦店', '#ffffff', false);
            ComicArtGenerator.drawNeonSign(ctx, rx - 28, 146, 26, 118, '#0284c7', '#e0f2fe', '日系藥妝', '#ffffff', true);
            ComicArtGenerator.drawNeonSign(ctx, rx - 26, 276, 24, 102, '#eab308', '#fef9c3', '運動球鞋', '#0f172a', true);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(rx, 396, rw, 94);
            ComicArtGenerator.drawNeonSign(ctx, rx + 10, 392, rw - 20, 30, '#dc2626', '#fee2e2', 'KTV・唱片・選物店', '#ffffff', false);
        }

        // 6. 西門町真實透水磚人行徒步區地面（y = 490..H）
        ComicArtGenerator.watercolorWash(ctx, 0, 490, W, H - 490, '#c7c2bc', '#9e9891', 8, 200);

        // 紅灰交錯透水磚透視地磚
        const rowYs = [];
        for (let r = 0; r <= 11; r++) rowYs.push(490 + r * r * 4.1);
        for (let r = 0; r < rowYs.length - 1; r++) {
            const y0 = rowYs[r], y1 = rowYs[r + 1];
            const cols = 10;
            for (let c = 0; c < cols; c++) {
                const t0 = -1 + (c * 2) / cols;
                const t1 = -1 + ((c + 1) * 2) / cols;
                const spread0 = 265 + (y0 - 490) * 0.78;
                const spread1 = 265 + (y1 - 490) * 0.78;
                const x00 = W / 2 + t0 * spread0, x01 = W / 2 + t1 * spread0;
                const x10 = W / 2 + t0 * spread1, x11 = W / 2 + t1 * spread1;
                const tint = ComicArtGenerator.rand(300 + r * 19 + c * 7);
                ctx.fillStyle = tint < 0.36
                    ? 'rgba(185, 112, 96, 0.28)'
                    : tint < 0.7
                        ? 'rgba(226, 224, 220, 0.22)'
                        : 'rgba(120, 118, 115, 0.2)';
                ctx.beginPath();
                ctx.moveTo(x00, y0); ctx.lineTo(x01, y0); ctx.lineTo(x11, y1); ctx.lineTo(x10, y1);
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.26)';
        ctx.lineWidth = 1.1;
        rowYs.forEach((ry, i) => ComicArtGenerator.sketchLine(ctx, 0, ry, W, ry, 400 + i, 0.5));
        for (let c = -7; c <= 7; c++) {
            ComicArtGenerator.sketchLine(ctx, W / 2 + c * 28, 490, W / 2 + c * 105, H, 450 + c, 0.6);
        }

        // 7. 西門站 6 號出口招牌「彩虹六號 TAIPEI」地景斑馬線！
        if (!isPlay) {
            ctx.save();
            // 柏油基底
            ctx.fillStyle = 'rgba(51, 65, 85, 0.78)';
            ctx.beginPath();
            ctx.moveTo(54, 534); ctx.lineTo(486, 534); ctx.lineTo(528, 636); ctx.lineTo(12, 636);
            ctx.closePath();
            ctx.fill();
            const rainbow = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'];
            rainbow.forEach((col, idx) => {
                const yA = 538 + idx * 15.5;
                const yB = yA + 13.5;
                const insetA = 52 - idx * 6.5;
                const insetB = 52 - (idx + 1) * 6.5;
                ctx.fillStyle = col;
                ctx.globalAlpha = 0.86;
                ctx.beginPath();
                ctx.moveTo(insetA, yA); ctx.lineTo(W - insetA, yA);
                ctx.lineTo(W - insetB, yB); ctx.lineTo(insetB, yB);
                ctx.closePath();
                ctx.fill();
            });
            ctx.globalAlpha = 0.94;
            ctx.fillStyle = '#ffffff';
            ctx.font = `900 26px ${FONT_NUM}`;
            ctx.textAlign = 'center';
            ctx.fillText('T A I P E I', W / 2, 624);
            ctx.restore();
        } else {
            // 徒步區白色標線與排水溝蓋細節
            ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
            ctx.fillRect(0, 514, W, 5);
        }

        // 8. 午後斜陽光影與西門徒步區不鏽鋼車阻柱
        ctx.save();
        const sunPool = ctx.createRadialGradient(W / 2, 610, 30, W / 2, 610, 240);
        sunPool.addColorStop(0, 'rgba(255, 248, 220, 0.34)');
        sunPool.addColorStop(1, 'rgba(255, 248, 220, 0)');
        ctx.fillStyle = sunPool;
        ctx.beginPath(); ctx.ellipse(W / 2, 610, 240, 125, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        [108, 206, 334, 432].forEach((bx, i) => {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(bx - 3.5, 484, 7, 22);
            ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5;
            ComicArtGenerator.sketchRect(ctx, bx - 3.5, 484, 7, 22, 510 + i, 0.25);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(bx - 3.5, 488, 7, 3.5);
        });
    }

    // Mr. Johnson 漫畫神韻造型（蓬鬆微捲深棕短髮、無眼鏡、濃眉淡定半笑、深藍素 T＋銀項鍊、白板）
    static drawMrJohnson(ctx, cx, cy, scale = 1, withBoard = true) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';

        // Soft sunlit halo behind him
        const halo = ctx.createRadialGradient(0, -60, 18, 0, -60, 165);
        halo.addColorStop(0, 'rgba(255,255,255,0.65)');
        halo.addColorStop(0.55, 'rgba(56,189,248,0.18)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -60, 165, 0, Math.PI * 2);
        ctx.fill();

        // Dark navy casual crewneck tee
        ctx.fillStyle = '#1e2f4a';
        ctx.beginPath();
        ctx.moveTo(-88, 165);
        ctx.lineTo(-78, 4);
        ctx.lineTo(-32, -22);
        ctx.lineTo(32, -22);
        ctx.lineTo(78, 4);
        ctx.lineTo(90, 165);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Neck + subtle silver chain necklace
        ctx.fillStyle = '#e5b899';
        ctx.fillRect(-19, -46, 38, 36);
        ctx.strokeRect(-19, -46, 38, 36);
        ctx.fillStyle = '#e5b899';
        ctx.beginPath(); ctx.ellipse(0, -14, 30, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, -16, 30, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -16, 30, 0.25, Math.PI - 0.25); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;

        // Clean-shaven head (no glasses)
        ctx.fillStyle = '#ebb995';
        ctx.beginPath();
        ctx.moveTo(-44, -120);
        ctx.quadraticCurveTo(-46, -54, -20, -34);
        ctx.lineTo(20, -34);
        ctx.quadraticCurveTo(46, -54, 44, -120);
        ctx.quadraticCurveTo(0, -154, -44, -120);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Fluffy messy curly dark-brown hair
        const curls = [
            [-40, -118, 22], [-22, -142, 24], [2, -148, 26], [28, -140, 24], [44, -116, 21],
            [-48, -98, 17], [-26, -118, 19], [-2, -124, 21], [22, -116, 19], [42, -98, 16],
            [-12, -156, 18], [16, -154, 18]
        ];
        curls.forEach(([dx, dy, r], i) => {
            ctx.fillStyle = i % 3 === 0 ? '#4a3525' : (i % 2 === 0 ? '#3a281d' : '#2a1d16');
            ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Thick soft brows + relaxed eyes (NO glasses!)
        ctx.strokeStyle = '#1f1612'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(-30, -104); ctx.lineTo(-10, -106); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10, -106); ctx.lineTo(30, -104); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.ellipse(-20, -93, 5, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(20, -93, 5, 3.8, 0, 0, Math.PI * 2); ctx.fill();

        // Relaxed confident half-smirk
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-14, -60);
        ctx.quadraticCurveTo(6, -52, 20, -64);
        ctx.stroke();

        // Clumsy finger-gun pointing hand
        ctx.fillStyle = '#ecc0a1';
        ctx.beginPath(); ctx.roundRect(68, -16, 44, 28, 12); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(92, -50, 15, 44, 7); ctx.fill(); ctx.stroke();

        if (withBoard) {
            ctx.save();
            ctx.translate(-112, 22);
            ctx.rotate(-0.12);
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 5;
            ctx.fillRect(-66, -68, 132, 108);
            ctx.strokeRect(-66, -68, 132, 108);
            ctx.fillStyle = '#b91c1c';
            ctx.font = `900 18px ${FONT_SERIF}`;
            ctx.textAlign = 'center';
            ctx.fillText('我沒有要', 0, -28);
            ctx.fillText('推銷喔!', 0, -2);
            ctx.fillStyle = '#0f172a';
            ctx.font = `bold 12px ${FONT_SERIF}`;
            ctx.fillText('SOP: 破百=社死', 0, 26);
            ctx.restore();
        }
        ctx.restore();
    }

    static drawCover(ctx, W, H) {
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);

        // Pop variety-show comic sunburst behind Mr. Johnson (keeps comic ink energy, totally new mood!)
        ctx.save();
        const cx = W / 2 + 12, cy = 368;
        for (let i = 0; i < 16; i++) {
            const a0 = (i / 16) * Math.PI * 2;
            const a1 = a0 + Math.PI / 22;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 214, 10, 0.24)' : 'rgba(255, 255, 255, 0.28)';
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, 420, a0, a1);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // Hero parody guru standing right in the sunny MRT & mall plaza
        ComicArtGenerator.drawMrJohnson(ctx, W / 2 + 14, 412, 1.32, true);

        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.12);
    }

    static drawStory0_Station(ctx, W, H) {
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);

        // Flashy red banner hanging over MRT exit
        ctx.save();
        ctx.fillStyle = '#dc2626';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.fillRect(68, 488, 404, 62);
        ctx.strokeRect(68, 488, 404, 62);
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 22px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('★ 大台北街頭魅力實戰班 ★', W / 2, 514);
        ctx.fillStyle = '#fff';
        ctx.font = `bold 15px ${FONT_SERIF}`;
        ctx.fillText('限時早鳥 NT$9,980（保證脫單？概不退費）', W / 2, 538);
        ctx.restore();

        // Clueless student back-view holding receipt & cheap cologne bottle
        ctx.save();
        ctx.translate(W / 2, 700);
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4;
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.roundRect(-78, -58, 156, 210, 26);
        ctx.fill(); ctx.stroke();
        // Backpack
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(-58, -42, 116, 138, 18);
        ctx.fill(); ctx.stroke();
        // Head
        ctx.fillStyle = '#14161f';
        ctx.beginPath();
        ctx.arc(0, -108, 46, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Hand holding glowing receipt
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(62, -98, 48, 66);
        ctx.strokeRect(62, -98, 48, 66);
        ctx.fillStyle = '#dc2626';
        ctx.font = `900 11px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('$9980', 86, -68);
        ctx.restore();

        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.2);
    }

    static drawStory1_JohnsonBoard(ctx, W, H) {
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(0, 0, W, H);

        // Dramatic Mr. Johnson lecturing with huge board in the bright plaza
        ComicArtGenerator.drawMrJohnson(ctx, W / 2 + 54, 435, 1.48, false);

        ctx.save();
        ctx.translate(128, 350);
        ctx.rotate(-0.08);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.fillRect(-106, -134, 212, 240);
        ctx.strokeRect(-106, -134, 212, 240);
        ctx.fillStyle = '#b91c1c';
        ctx.font = `900 24px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('搭訕黃金法則', 0, -90);
        ctx.fillStyle = '#0f172a';
        ctx.font = `bold 17px ${FONT_SERIF}`;
        ctx.fillText('① 眼神鎖定 3 秒', 0, -44);
        ctx.fillText('② 我沒有要推銷', 0, -8);
        ctx.fillText('③ 過熱立刻閉嘴', 0, 28);
        ctx.fillStyle = '#b91c1c';
        ctx.font = `900 18px ${FONT_SERIF}`;
        ctx.fillText('破百 = 大・社・死', 0, 72);
        ctx.restore();

        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.22);
    }

    static drawStory2_WeirdLineup(ctx, W, H) {
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.fillRect(0, 0, W, H);

        // Clean comic speed-lines around sunny MRT plaza
        ctx.save();
        ctx.strokeStyle = 'rgba(245,158,11,0.18)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(W / 2 + Math.cos(a) * 140, 440 + Math.sin(a) * 140);
            ctx.lineTo(W / 2 + Math.cos(a) * 420, 440 + Math.sin(a) * 420);
            ctx.stroke();
        }
        ctx.restore();

        // Draw all 6 weird targets lined up in the sunny plaza
        const positions = [
            { id: 'plaid_otaku', x: 96, y: 495, s: 0.44 },
            { id: 'store_clerk', x: 200, y: 480, s: 0.44 },
            { id: 'li_zhang', x: 315, y: 475, s: 0.44 },
            { id: 'tarot_mystic', x: 438, y: 495, s: 0.44 },
            { id: 'iron_guard', x: 165, y: 595, s: 0.52 },
            { id: 'pigeon_king', x: 378, y: 595, s: 0.52 }
        ];
        positions.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.scale(p.s, p.s);
            ctx.translate(-270, -420);
            ComicArtGenerator.drawTargetPortrait(ctx, p.id, 'idle');
            ctx.restore();
        });

        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.2);
    }

    static drawStory3_CloseUpReveal(ctx, W, H) {
        // Gritty crimson-amber comic shock sunburst matching True Hobo I
        const g = ctx.createRadialGradient(W / 2, 390, 40, W / 2, 390, 560);
        g.addColorStop(0, '#fde68a');
        g.addColorStop(0.35, '#d97706');
        g.addColorStop(0.75, '#7f1d1d');
        g.addColorStop(1, '#080a0f');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Thick comic radial spikes
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        for (let i = 0; i < 18; i++) {
            const a0 = (i / 18) * Math.PI * 2;
            const a1 = a0 + 0.14;
            ctx.beginPath();
            ctx.moveTo(W / 2, 390);
            ctx.lineTo(W / 2 + Math.cos(a0) * 700, 390 + Math.sin(a0) * 700);
            ctx.lineTo(W / 2 + Math.cos(a1) * 700, 390 + Math.sin(a1) * 700);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // Huge dramatic Pigeon King front & center!
        ComicArtGenerator.drawTargetPortrait(ctx, 'pigeon_king', 'joy');
        // Comic impact text
        ctx.save();
        ctx.translate(W / 2, 165);
        ctx.rotate(-0.08);
        ctx.font = `900 54px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 12;
        ctx.strokeStyle = '#000';
        ctx.strokeText('咕——？！', 0, 0);
        ctx.fillStyle = '#fef08a';
        ctx.fillText('咕——？！', 0, 0);
        ctx.restore();

        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.35);
    }

    static drawPlazaBackdrop(ctx, W, H) {
        if (typeof XimendingArt !== 'undefined') {
            XimendingArt.drawPlaza(ctx, W, H);
            return;
        }
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);
        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.18);
    }

    static drawPlayBackdrop(ctx, W, H) {
        if (typeof XimendingArt !== 'undefined') {
            XimendingArt.drawPlayStreet(ctx, W, H);
            return;
        }
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H, 'play');
        const wash = ctx.createLinearGradient(0, 0, W, H * 0.72);
        wash.addColorStop(0, 'rgba(254, 249, 195, 0.18)');
        wash.addColorStop(1, 'rgba(224, 242, 254, 0.06)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, W, H);
        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.1);
    }

    // ========================================================================
    // 6 位奇怪對象的多表情漫畫半身立繪（畫布基準 540x960，臉部中心約在 270, 395）
    // mood: 'idle' | 'talk' | 'burn' | 'joy'
    // ========================================================================
    static drawTargetPortrait(ctx, id, mood = 'idle') {
        ctx.save();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        switch (id) {
            case 'plaid_otaku':
                ComicArtGenerator.drawPlaidOtaku(ctx, mood);
                break;
            case 'li_zhang':
                ComicArtGenerator.drawLiZhang(ctx, mood);
                break;
            case 'auntie_mlm':
                ComicArtGenerator.drawAuntieMLM(ctx, mood);
                break;
            case 'tarot_mystic':
                ComicArtGenerator.drawTarotMystic(ctx, mood);
                break;
            case 'store_clerk':
                ComicArtGenerator.drawStoreClerk(ctx, mood);
                break;
            case 'iron_guard':
                ComicArtGenerator.drawIronGuard(ctx, mood);
                break;
            case 'pigeon_king':
                ComicArtGenerator.drawPigeonKing(ctx, mood);
                break;
        }
        ctx.restore();
    }

    // 0. 母胎格紋宅・阿宏（備援繪圖）
    static drawPlaidOtaku(ctx, mood) {
        const cx = 270, cy = 415;
        ctx.fillStyle = '#927b58';
        ctx.beginPath();
        ctx.moveTo(116, 920);
        ctx.lineTo(132, 535);
        ctx.lineTo(222, 496);
        ctx.lineTo(318, 496);
        ctx.lineTo(408, 535);
        ctx.lineTo(424, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Plaid stripes
        ctx.strokeStyle = 'rgba(40,30,20,0.4)';
        ctx.lineWidth = 4;
        for (let x = 150; x <= 390; x += 34) {
            ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x, 900); ctx.stroke();
        }
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;
        // Tote strap
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(168, 512); ctx.lineTo(395, 760); ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;
        // Head
        ctx.fillStyle = mood === 'burn' ? '#f87171' : '#e6bda0';
        ctx.beginPath(); ctx.ellipse(cx, cy - 26, 84, 98, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Damp messy hair
        ctx.fillStyle = '#14171d';
        ctx.beginPath(); ctx.arc(cx, cy - 68, 86, Math.PI, 0); ctx.fill(); ctx.stroke();
        ComicArtGenerator.drawHumanFace(ctx, cx, cy - 24, mood, { browColor: '#1f2937', browThick: 8 });
        // Thick black glasses
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 7;
        ctx.fillStyle = 'rgba(220,235,245,0.22)';
        ctx.beginPath(); ctx.roundRect(cx - 64, cy - 52, 52, 34, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx + 12, cy - 52, 52, 34, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 12, cy - 38); ctx.lineTo(cx + 12, cy - 38); ctx.stroke();
    }

    // 1. 里長伯・阿財
    static drawLiZhang(ctx, mood) {
        const cx = 270, cy = 415;
        // Campaign vest body
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.moveTo(118, 920);
        ctx.lineTo(132, 535);
        ctx.lineTo(222, 496);
        ctx.lineTo(318, 496);
        ctx.lineTo(408, 535);
        ctx.lineTo(422, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // White polo underneath
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(226, 496); ctx.lineTo(314, 496); ctx.lineTo(290, 620); ctx.lineTo(250, 620);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Big red badge on vest 「里長」
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(160, 560, 66, 86);
        ctx.strokeRect(160, 560, 66, 86);
        ctx.fillStyle = '#dc2626';
        ctx.font = `900 28px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('里', 193, 594);
        ctx.fillText('長', 193, 628);

        // Megaphone under right arm
        ctx.save();
        ctx.translate(392, 610);
        ctx.rotate(-0.3);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-45, -18); ctx.lineTo(48, -46); ctx.lineTo(48, 46); ctx.lineTo(-45, 18);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-45, -18, 18, 36); ctx.strokeRect(-45, -18, 18, 36);
        ctx.restore();

        // Head
        ctx.fillStyle = mood === 'burn' ? '#f87171' : '#e8b38f';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 28, 86, 102, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Ears
        ctx.beginPath(); ctx.arc(cx - 88, cy - 28, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 88, cy - 28, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // White short uncle hair
        ctx.fillStyle = '#d1d5db';
        ctx.beginPath();
        ctx.arc(cx, cy - 72, 84, Math.PI, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Cheek blush for joy
        if (mood === 'joy') {
            ctx.fillStyle = 'rgba(244,63,94,0.42)';
            ctx.beginPath(); ctx.arc(cx - 52, cy - 6, 18, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + 52, cy - 6, 18, 0, Math.PI * 2); ctx.fill();
        }

        // Bushy eyebrows + eyes
        ComicArtGenerator.drawHumanFace(ctx, cx, cy - 28, mood, { browColor: '#4b5563', browThick: 11, wide: true });

        // Round uncle nose
        ctx.fillStyle = '#d99870';
        ctx.beginPath(); ctx.arc(cx, cy - 18, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Burn tissue waving effect
        if (mood === 'burn') {
            ctx.fillStyle = '#dc2626';
            ctx.font = `900 40px ${FONT_SERIF}`;
            ctx.fillText('💢', cx + 82, cy - 105);
        }
    }

    // 2. 能量阿姨・美玲
    static drawAuntieMLM(ctx, mood) {
        const cx = 270, cy = 412;
        // Curly bouffant perm hair (back)
        ctx.fillStyle = '#4a1d3f';
        [[-85, -80, 44], [85, -80, 44], [-58, -120, 48], [58, -120, 48], [0, -135, 52], [-96, -24, 38], [96, -24, 38]].forEach(([dx, dy, r]) => {
            ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        // Magenta floral jacket
        ctx.fillStyle = '#be185d';
        ctx.beginPath();
        ctx.moveTo(118, 920);
        ctx.lineTo(138, 535);
        ctx.lineTo(222, 498);
        ctx.lineTo(318, 498);
        ctx.lineTo(402, 535);
        ctx.lineTo(422, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Gold necklace
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, 512, 42, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        // Tote bag strapped at shoulder
        ctx.fillStyle = '#7c3aed';
        ctx.fillRect(142, 580, 92, 118);
        ctx.strokeRect(142, 580, 92, 118);
        ctx.fillStyle = '#fde047';
        ctx.font = `900 20px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('能量水', 188, 636);

        // Head
        ctx.fillStyle = mood === 'burn' ? '#fb7185' : '#f2c9ae';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 28, 78, 96, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Big gold hoop earrings
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx - 82, cy - 4, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 82, cy - 4, 15, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        // Curly hair bangs
        ctx.fillStyle = '#5b214d';
        [-48, -14, 22, 54].forEach(dx => {
            ctx.beginPath(); ctx.arc(cx + dx, cy - 102, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });

        ComicArtGenerator.drawHumanFace(ctx, cx, cy - 24, mood, { browColor: '#3b0764', browThick: 7, lipstick: true });

        // Oversized purple-rimmed glasses
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 5;
        ctx.fillStyle = 'rgba(245, 208, 254, 0.2)';
        ctx.beginPath(); ctx.roundRect(cx - 64, cy - 58, 52, 34, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(cx + 12, cy - 58, 52, 34, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 12, cy - 44); ctx.lineTo(cx + 12, cy - 44); ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;
    }

    // 3. 星辰法師・阿玄
    static drawTarotMystic(ctx, mood) {
        const cx = 270, cy = 408;
        // Hooded purple robe
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.moveTo(96, 920);
        ctx.lineTo(126, 480);
        ctx.quadraticCurveTo(155, 240, cx, 232);
        ctx.quadraticCurveTo(385, 240, 414, 480);
        ctx.lineTo(444, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Gold star trim
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 95, 515); ctx.lineTo(cx, 588); ctx.lineTo(cx + 95, 515);
        ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        // Inner hood shadow + face
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 18, 92, 114, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = mood === 'burn' ? '#f87171' : '#e2be9e';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 22, 68, 86, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Round mystic shades
        ctx.fillStyle = mood === 'joy' ? '#7c3aed' : '#0f172a';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(cx - 32, cy - 38, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 32, cy - 38, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 10, cy - 38); ctx.lineTo(cx + 10, cy - 38); ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        // Dramatic goatee + mouth
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.moveTo(cx - 16, cy + 32); ctx.lineTo(cx + 16, cy + 32); ctx.lineTo(cx, cy + 68);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ComicArtGenerator.drawMouthOnly(ctx, cx, cy + 16, mood);

        // Glowing floating crystal ball
        const orbY = mood === 'burn' ? 585 : 618;
        const orbColor = mood === 'burn' ? '#ef4444' : (mood === 'joy' ? '#fde047' : '#a855f7');
        const glow = ctx.createRadialGradient(cx, orbY, 12, cx, orbY, 88);
        glow.addColorStop(0, orbColor);
        glow.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(cx, orbY, 88, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = mood === 'burn' ? '#fee2e2' : '#f3e8ff';
        ctx.beginPath(); ctx.arc(cx, orbY, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = orbColor;
        ctx.font = `900 30px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText(mood === 'burn' ? '逆' : (mood === 'joy' ? '吉' : '✦'), cx, orbY + 10);
    }

    // 4. 大夜店員・阿豪
    static drawStoreClerk(ctx, mood) {
        const cx = 270, cy = 415;
        // Uniform vest (green/orange/red Taiwanese convenience store parody)
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.moveTo(126, 920);
        ctx.lineTo(142, 535);
        ctx.lineTo(222, 502);
        ctx.lineTo(318, 502);
        ctx.lineTo(398, 535);
        ctx.lineTo(414, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Stripes
        ctx.fillStyle = '#f97316';
        ctx.fillRect(138, 608, 264, 20);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(138, 628, 264, 14);

        // Nametag lanyard
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(306, 548, 58, 34);
        ctx.strokeRect(306, 548, 58, 34);
        ctx.fillStyle = '#111827';
        ctx.font = `900 16px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('阿豪', 335, 570);

        // Pale exhausted head
        ctx.fillStyle = mood === 'burn' ? '#fca5a5' : '#e5d4c8';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 26, 76, 96, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Deep purple eyebags!
        ctx.fillStyle = 'rgba(88, 28, 135, 0.42)';
        ctx.beginPath(); ctx.ellipse(cx - 32, cy - 24, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 32, cy - 24, 22, 10, 0, 0, Math.PI * 2); ctx.fill();

        // Messy flat black bed hair
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(cx - 82, cy - 50);
        ctx.quadraticCurveTo(cx - 72, cy - 150, cx, cy - 142);
        ctx.quadraticCurveTo(cx + 78, cy - 148, cx + 82, cy - 48);
        ctx.lineTo(cx + 52, cy - 82);
        ctx.lineTo(cx + 18, cy - 68);
        ctx.lineTo(cx - 12, cy - 86);
        ctx.lineTo(cx - 46, cy - 64);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Deadpan eyes
        ComicArtGenerator.drawHumanFace(ctx, cx, cy - 24, mood === 'idle' ? 'tired' : mood, { browColor: '#111827', browThick: 7 });

        // Barcode scanner held up when burning
        if (mood === 'burn') {
            ctx.fillStyle = '#374151';
            ctx.fillRect(364, 540, 62, 26); ctx.strokeRect(364, 540, 62, 26);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(344, 548, 20, 10);
        }
    }

    // 5. 退休拳王・鐵拳伯
    static drawIronGuard(ctx, mood) {
        const cx = 270, cy = 415;
        // Massive square shoulders blue security uniform
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.moveTo(86, 920);
        ctx.lineTo(106, 522);
        ctx.lineTo(222, 492);
        ctx.lineTo(318, 492);
        ctx.lineTo(434, 522);
        ctx.lineTo(454, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Shoulder epaulettes & gold badge
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(116, 514, 54, 18); ctx.strokeRect(116, 514, 54, 18);
        ctx.fillRect(370, 514, 54, 18); ctx.strokeRect(370, 514, 54, 18);
        ctx.beginPath();
        ctx.arc(198, 590, 26, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Silver whistle on lanyard
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 28, 496); ctx.lineTo(cx, 608); ctx.lineTo(cx + 28, 496); ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, 616, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Broad square jaw
        ctx.fillStyle = mood === 'burn' ? '#f87171' : '#d69e7a';
        ctx.beginPath();
        ctx.roundRect(cx - 86, cy - 122, 172, 198, 36);
        ctx.fill(); ctx.stroke();

        // Peaked security cap
        ctx.fillStyle = '#172554';
        ctx.beginPath();
        ctx.moveTo(cx - 102, cy - 88);
        ctx.lineTo(cx - 90, cy - 156);
        ctx.lineTo(cx + 90, cy - 156);
        ctx.lineTo(cx + 102, cy - 88);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#090b10';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 82, 108, 18, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(cx, cy - 122, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Tiny badass cheek scar
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(cx + 38, cy - 4); ctx.lineTo(cx + 58, cy + 20); ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        ComicArtGenerator.drawHumanFace(ctx, cx, cy - 22, mood, { browColor: '#1f2937', browThick: 13, wide: true });

        if (mood === 'burn') {
            ctx.fillStyle = '#fef08a';
            ctx.font = `900 44px ${FONT_SERIF}`;
            ctx.textAlign = 'center';
            ctx.fillText('嗶——！', cx, cy - 190);
        }
    }

    // 6. 淡水墨鏡鴿王・咕咕帝（壓軸超荒謬神獸！）
    static drawPigeonKing(ctx, mood) {
        const cx = 270, cy = 428;
        // Crumpled fried-chicken paper bag perch
        ctx.fillStyle = '#d4a373';
        ctx.beginPath();
        ctx.moveTo(148, 720); ctx.lineTo(392, 700); ctx.lineTo(436, 920); ctx.lineTo(106, 920);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b91c1c';
        ctx.font = `900 32px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('鹹酥雞', cx, 785);

        // Plump royal pigeon body
        const bodyGrad = ctx.createLinearGradient(cx - 120, cy, cx + 120, cy + 280);
        bodyGrad.addColorStop(0, '#94a3b8');
        bodyGrad.addColorStop(0.55, '#cbd5e1');
        bodyGrad.addColorStop(1, '#64748b');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 168, 128, 152, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Flapping wings when burn!
        if (mood === 'burn') {
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.moveTo(cx - 95, cy + 95); ctx.lineTo(20, cy - 35); ctx.lineTo(80, cy + 175);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx + 95, cy + 95); ctx.lineTo(520, cy - 35); ctx.lineTo(460, cy + 175);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
            // Folded sleek wings with two dark bars
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.ellipse(cx - 88, cy + 182, 46, 108, 0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(cx + 88, cy + 182, 46, 108, -0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        }

        // Iridescent purple-emerald alpha neck shimmer
        const neckGrad = ctx.createLinearGradient(cx - 60, cy + 10, cx + 60, cy + 110);
        neckGrad.addColorStop(0, '#7c3aed');
        neckGrad.addColorStop(0.5, '#10b981');
        neckGrad.addColorStop(1, '#06b6d4');
        ctx.fillStyle = neckGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 62, 68, 52, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Chunky gold chain
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy + 68, 58, 0.12, Math.PI - 0.12);
        ctx.stroke();
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4.5;

        // Head
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(cx, cy - 28, 72, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Tiny tilted crown / tuft for sheer dominance
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(cx - 28, cy - 88);
        ctx.lineTo(cx - 18, cy - 126);
        ctx.lineTo(cx, cy - 104);
        ctx.lineTo(cx + 18, cy - 126);
        ctx.lineTo(cx + 28, cy - 88);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Eyes under shades (if joy/burn shades tilt!)
        ctx.save();
        ctx.translate(cx, cy - 34);
        if (mood === 'burn') ctx.rotate(-0.14);
        if (mood === 'joy') ctx.rotate(0.08);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(-60, -18, 52, 30, [4, 4, 14, 14]); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(8, -18, 52, 30, [4, 4, 14, 14]); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-48, -12); ctx.lineTo(-34, 8);
        ctx.moveTo(20, -12); ctx.lineTo(34, 8);
        ctx.stroke();
        ctx.restore();

        // Fierce orange-yellow beak + white cere
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.ellipse(cx, cy - 4, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = mood === 'burn' ? '#dc2626' : '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(cx - 18, cy + 2);
        ctx.lineTo(cx + 18, cy + 2);
        ctx.lineTo(cx, mood === 'burn' ? cy + 44 : cy + 28);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Little pink feet clutching the paper bag
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 8;
        [cx - 48, cx + 48].forEach(fx => {
            ctx.beginPath(); ctx.moveTo(fx, 695); ctx.lineTo(fx - 14, 718); ctx.moveTo(fx, 695); ctx.lineTo(fx + 14, 718); ctx.stroke();
        });
    }

    static drawHumanFace(ctx, cx, cy, mood, opts = {}) {
        const browColor = opts.browColor || '#1f2937';
        const browThick = opts.browThick || 8;
        const spread = opts.wide ? 36 : 32;

        ctx.save();
        // Brows
        ctx.strokeStyle = browColor;
        ctx.lineWidth = browThick;
        if (mood === 'burn') {
            ctx.beginPath(); ctx.moveTo(cx - spread - 18, cy - 36); ctx.lineTo(cx - spread + 18, cy - 18); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + spread + 18, cy - 36); ctx.lineTo(cx + spread - 18, cy - 18); ctx.stroke();
        } else if (mood === 'joy') {
            ctx.beginPath(); ctx.moveTo(cx - spread - 16, cy - 32); ctx.quadraticCurveTo(cx - spread, cy - 48, cx - spread + 16, cy - 32); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + spread - 16, cy - 32); ctx.quadraticCurveTo(cx + spread, cy - 48, cx + spread + 16, cy - 32); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.moveTo(cx - spread - 16, cy - 28); ctx.lineTo(cx - spread + 16, cy - 28); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + spread - 16, cy - 28); ctx.lineTo(cx + spread + 16, cy - 28); ctx.stroke();
        }

        // Eyes
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 4;
        if (mood === 'joy') {
            // Happy squint arcs
            ctx.beginPath(); ctx.arc(cx - spread, cy - 6, 13, Math.PI, 0); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + spread, cy - 6, 13, Math.PI, 0); ctx.stroke();
        } else if (mood === 'tired') {
            // Half-lidded deadpan eyes
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.rect(cx - spread - 14, cy - 14, 28, 12); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.rect(cx + spread - 14, cy - 14, 28, 12); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#090b10';
            ctx.beginPath(); ctx.arc(cx - spread, cy - 8, 4, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + spread, cy - 8, 4, 0, Math.PI * 2); ctx.fill();
        } else {
            const r = mood === 'burn' ? 16 : 11;
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(cx - spread, cy - 6, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx + spread, cy - 6, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#090b10';
            const pr = mood === 'burn' ? 4 : 6;
            ctx.beginPath(); ctx.arc(cx - spread, cy - 6, pr, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(cx + spread, cy - 6, pr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        ComicArtGenerator.drawMouthOnly(ctx, cx, cy + 44, mood, opts.lipstick);
    }

    static drawMouthOnly(ctx, cx, my, mood, lipstick = false) {
        ctx.save();
        ctx.strokeStyle = lipstick ? '#9f1239' : '#090b10';
        ctx.lineWidth = 4.5;
        if (mood === 'burn') {
            // Shouting open mouth
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath();
            ctx.ellipse(cx, my + 4, 28, 22, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.fillRect(cx - 18, my - 12, 36, 9);
        } else if (mood === 'joy') {
            // Grin
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(cx, my - 4, 26, 0.1, Math.PI - 0.1);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else if (mood === 'talk') {
            ctx.fillStyle = '#991b1b';
            ctx.beginPath();
            ctx.ellipse(cx, my, 16, 10, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();
        } else if (mood === 'tired') {
            ctx.beginPath();
            ctx.moveTo(cx - 18, my + 4);
            ctx.lineTo(cx + 18, my + 4);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(cx, my - 6, 18, 0.35, Math.PI - 0.35);
            ctx.stroke();
        }
        ctx.restore();
    }
}
