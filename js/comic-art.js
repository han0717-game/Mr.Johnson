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
            if (scene.textures.exists(key)) return;
            const ct = scene.textures.createCanvas(key, w, h);
            fn(ct.getContext(), w, h);
            ct.refresh();
        };

        makeTex('bg-cover', W, H, (ctx) => ComicArtGenerator.drawCover(ctx, W, H));
        makeTex('bg-story-0', W, H, (ctx) => ComicArtGenerator.drawStory0_Station(ctx, W, H));
        makeTex('bg-story-1', W, H, (ctx) => ComicArtGenerator.drawStory1_JohnsonBoard(ctx, W, H));
        makeTex('bg-story-2', W, H, (ctx) => ComicArtGenerator.drawStory2_WeirdLineup(ctx, W, H));
        makeTex('bg-story-3', W, H, (ctx) => ComicArtGenerator.drawStory3_CloseUpReveal(ctx, W, H));
        makeTex('bg-plaza', W, H, (ctx) => ComicArtGenerator.drawPlazaBackdrop(ctx, W, H));
        makeTex('bg-play', W, H, (ctx) => ComicArtGenerator.drawPlayBackdrop(ctx, W, H));

        // 6 位奇怪對象的四種表情立繪（透明背景疊在背景之上，或用於選擇/結算卡片）
        WEIRD_TARGETS.forEach(t => {
            ['idle', 'talk', 'burn', 'joy'].forEach(mood => {
                makeTex(`portrait-${t.id}-${mood}`, W, H, (ctx) => {
                    ComicArtGenerator.drawTargetPortrait(ctx, t.id, mood);
                });
            });
            // 廣場選角用小頭像（140x140）
            makeTex(`avatar-${t.id}`, 140, 140, (ctx) => {
                ctx.save();
                ctx.beginPath();
                ctx.arc(70, 70, 64, 0, Math.PI * 2);
                ctx.fillStyle = '#14172b';
                ctx.fill();
                ctx.clip();
                ctx.translate(70, 72);
                ctx.scale(0.32, 0.32);
                ctx.translate(-270, -405);
                ComicArtGenerator.drawTargetPortrait(ctx, t.id, 'idle');
                ctx.restore();
                ctx.strokeStyle = t.badgeColor;
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.arc(70, 70, 64, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(70, 70, 67, 0, Math.PI * 2);
                ctx.stroke();
            });
        });

        // 強生老師場邊小頭像（128x128）
        makeTex('avatar-johnson', 128, 128, (ctx) => {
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

        // 捷運 × 百貨商圈虛構成年路人立繪（280x360，三種表情：idle / smile / leave）
        PASSERSBY_POOL.forEach(p => {
            ['idle', 'smile', 'leave'].forEach(mood => {
                makeTex(`passerby-${p.id}-${mood}`, 280, 360, (ctx) => {
                    ComicArtGenerator.drawPasserby(ctx, p, mood);
                });
            });
        });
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

    static applyComicFinish(ctx, W, H, vigAlpha = 0.22) {
        ctx.save();
        // 清爽波普漫畫藍色網點與淡天光邊框（保留漫畫筆觸畫風，不再使用黑藍暗角）
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.08)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 55; i++) {
            const x = (i * 53) % W;
            const y = (i * 97) % H;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 6, y + 18);
            ctx.stroke();
        }
        const vig = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.44, W / 2, H * 0.5, H * 0.74);
        vig.addColorStop(0, 'rgba(255,255,255,0)');
        vig.addColorStop(1, `rgba(14,116,144,${Math.min(0.18, vigAlpha * 0.7)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
    }

    static drawNeonSign(ctx, x, y, w, h, bg, border, text, textColor = '#fff', vertical = true) {
        ctx.save();
        ctx.shadowColor = bg;
        ctx.shadowBlur = 18;
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 3;
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        ctx.shadowBlur = 0;
        ctx.fillStyle = textColor;
        ctx.font = `900 ${vertical ? Math.floor(w * 0.6) : Math.floor(h * 0.56)}px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (vertical) {
            const chars = text.split('');
            const step = h / (chars.length + 0.6);
            chars.forEach((ch, idx) => {
                ctx.fillText(ch, x + w / 2, y + step * (idx + 0.8));
            });
        } else {
            ctx.fillText(text, x + w / 2, y + h / 2);
        }
        ctx.restore();
    }

    static drawTamsuiSkyAndStation(ctx, W, H) {
        // 乾淨明亮的白天台北捷運站 × 百貨商圈廣場（完全區隔《街友本色 I》的暗巷）
        const sky = ctx.createLinearGradient(0, 0, 0, 495);
        sky.addColorStop(0, '#38bdf8');
        sky.addColorStop(0.55, '#bae6fd');
        sky.addColorStop(1, '#f0f9ff');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 505);

        // Soft sunlit clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        [[92, 82, 56], [142, 78, 42], [405, 68, 60], [462, 76, 44], [250, 128, 38]].forEach(([cx, cy, r]) => {
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.arc(cx - r * 0.6, cy + 12, r * 0.65, 0, Math.PI * 2);
            ctx.arc(cx + r * 0.62, cy + 10, r * 0.62, 0, Math.PI * 2);
            ctx.fill();
        });

        // Distant modern high-rise skyline (Taipei shopping district vibe)
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(205, 118, 72, 365);
        ctx.fillRect(262, 62, 58, 420);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(22, 165, 92, 320);

        // Left Department Store (glass curtain wall tower)
        ctx.fillStyle = '#e0f2fe';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        ctx.fillRect(0, 88, 178, 412);
        ctx.strokeRect(0, 88, 178, 412);
        // Glass grid reflections
        ctx.fillStyle = '#7dd3fc';
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 4; c++) {
                ctx.fillRect(12 + c * 40, 118 + r * 44, 30, 32);
                ctx.strokeStyle = 'rgba(15,23,42,0.45)';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(12 + c * 40, 118 + r * 44, 30, 32);
            }
        }
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        // Diagonal sunlit glint on mall glass
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.moveTo(0, 210); ctx.lineTo(130, 88); ctx.lineTo(168, 88); ctx.lineTo(0, 250);
        ctx.closePath(); ctx.fill();
        // Clean mall banner
        ComicArtGenerator.drawNeonSign(ctx, 18, 134, 142, 42, '#0284c7', '#ffffff', '都會百貨廣場', '#ffffff', false);
        ComicArtGenerator.drawNeonSign(ctx, 18, 396, 132, 34, '#f59e0b', '#0f172a', '精品・美食街', '#0f172a', false);

        // Right Shopping Mall & Cafe facade
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(368, 112, 172, 388);
        ctx.strokeRect(368, 112, 172, 388);
        ctx.fillStyle = '#bae6fd';
        for (let r = 0; r < 7; r++) {
            ctx.fillRect(384, 160 + r * 44, 142, 28);
            ctx.strokeStyle = 'rgba(15,23,42,0.45)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(384, 160 + r * 44, 142, 28);
        }
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        ComicArtGenerator.drawNeonSign(ctx, 386, 124, 136, 36, '#b91c1c', '#ffffff', '時尚購物中心', '#ffffff', false);
        ComicArtGenerator.drawNeonSign(ctx, 412, 396, 112, 34, '#15803d', '#ffffff', 'CAFE・輕食', '#ffffff', false);

        // Clean Modern Glass & Steel MRT Exit Canopy (center)
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        // Pillars
        ctx.fillRect(156, 315, 16, 178); ctx.strokeRect(156, 315, 16, 178);
        ctx.fillRect(368, 315, 16, 178); ctx.strokeRect(368, 315, 16, 178);
        // Dark-tinted bright glass roof canopy
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.moveTo(132, 318);
        ctx.lineTo(156, 268);
        ctx.lineTo(384, 268);
        ctx.lineTo(408, 318);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Inside bright MRT entrance + escalators
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(172, 318, 196, 175); ctx.strokeRect(172, 318, 196, 175);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(172, 318, 196, 46); ctx.strokeRect(172, 318, 196, 46);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 22px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('捷運出口 EXIT 2', W / 2, 343);
        // Automatic ticket gates hint
        [204, 248, 292, 336].forEach(gx => {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(gx - 10, 424, 20, 68);
            ctx.strokeRect(gx - 10, 424, 20, 68);
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(gx - 6, 434, 12, 8);
        });

        // Clean lush green street trees flanking the plaza
        const drawTree = (tx, ty, s) => {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(tx - 8 * s, ty + 20 * s, 16 * s, 85 * s);
            ctx.strokeRect(tx - 8 * s, ty + 20 * s, 16 * s, 85 * s);
            ctx.fillStyle = '#22c55e';
            ctx.beginPath(); ctx.arc(tx, ty, 44 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#4ade80';
            ctx.beginPath(); ctx.arc(tx - 16 * s, ty - 14 * s, 26 * s, 0, Math.PI * 2); ctx.fill();
        };
        drawTree(56, 398, 0.92);
        drawTree(484, 404, 0.88);

        // Clean bright granite tiled pedestrian plaza
        const ground = ctx.createLinearGradient(0, 492, 0, H);
        ground.addColorStop(0, '#e2e8f0');
        ground.addColorStop(0.55, '#cbd5e1');
        ground.addColorStop(1, '#94a3b8');
        ctx.fillStyle = ground;
        ctx.fillRect(0, 492, W, H - 492);

        // Crisp granite paving tile grid
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.lineWidth = 1.5;
        for (let r = 0; r < 11; r++) {
            const ry = 492 + r * r * 4.8;
            ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(W, ry); ctx.stroke();
        }
        for (let c = -6; c <= 6; c++) {
            ctx.beginPath();
            ctx.moveTo(W / 2 + c * 32, 492);
            ctx.lineTo(W / 2 + c * 118, H);
            ctx.stroke();
        }
        // Subtle sunlit cast shadows under MRT pillars
        ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
        ctx.beginPath(); ctx.ellipse(W / 2, 520, 195, 18, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 強生老師本尊（原創漫畫諷刺造型：黑框眼鏡、略亂側分髮、卡其/橄欖休閒外套、POLO衫、斜背包、「我沒有要推銷喔」白板）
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
        halo.addColorStop(0.55, 'rgba(251,191,36,0.2)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, -60, 165, 0, Math.PI * 2);
        ctx.fill();

        // Olive/khaki casual zip windbreaker over wrinkled grey-beige polo
        ctx.fillStyle = '#4f5d47';
        ctx.beginPath();
        ctx.moveTo(-92, 165);
        ctx.lineTo(-82, 4);
        ctx.lineTo(-32, -22);
        ctx.lineTo(32, -22);
        ctx.lineTo(82, 4);
        ctx.lineTo(94, 165);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Polo shirt underneath
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath();
        ctx.moveTo(-30, -18); ctx.lineTo(30, -18); ctx.lineTo(26, 165); ctx.lineTo(-26, 165);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Polo collar
        ctx.fillStyle = '#6b7280';
        ctx.beginPath(); ctx.moveTo(-30, -18); ctx.lineTo(-4, 6); ctx.lineTo(-14, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(30, -18); ctx.lineTo(4, 6); ctx.lineTo(14, -22); ctx.closePath(); ctx.fill(); ctx.stroke();

        // Crossbody black nylon sling bag
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(-66, -12); ctx.lineTo(68, 128); ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;
        ctx.fillStyle = '#1f2937';
        ctx.beginPath(); ctx.roundRect(-24, 34, 68, 42, 10); ctx.fill(); ctx.stroke();

        // Neck
        ctx.fillStyle = '#e5b899';
        ctx.fillRect(-19, -46, 38, 36);
        ctx.strokeRect(-19, -46, 38, 36);

        // Awkward nerdy head
        ctx.fillStyle = '#ecc0a1';
        ctx.beginPath();
        ctx.moveTo(-44, -122);
        ctx.quadraticCurveTo(-48, -56, -22, -36);
        ctx.lineTo(22, -36);
        ctx.quadraticCurveTo(48, -56, 44, -122);
        ctx.quadraticCurveTo(0, -158, -44, -122);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Slightly messy side-parted black hair
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.moveTo(-48, -104);
        ctx.quadraticCurveTo(-50, -162, -10, -168);
        ctx.quadraticCurveTo(42, -172, 50, -110);
        ctx.lineTo(36, -104);
        ctx.quadraticCurveTo(10, -126, -14, -112);
        ctx.quadraticCurveTo(-30, -122, -48, -104);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Light stubble dots
        ctx.fillStyle = 'rgba(30, 30, 35, 0.35)';
        for (let i = 0; i < 18; i++) {
            ctx.beginPath(); ctx.arc(-20 + (i % 6) * 8, -52 + Math.floor(i / 6) * 5, 1.3, 0, Math.PI * 2); ctx.fill();
        }

        // Rectangular black-rimmed glasses with white comic glare
        ctx.fillStyle = 'rgba(224,242,254,0.68)';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(-44, -108, 38, 25, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(6, -108, 38, 25, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-6, -98); ctx.lineTo(6, -98); ctx.stroke();
        // Diagonal white lens shine
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-36, -104); ctx.lineTo(-24, -87); ctx.moveTo(14, -104); ctx.lineTo(26, -87); ctx.stroke();
        // Awkward confident eyes behind glasses
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(-24, -95, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(24, -95, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3.5;

        // Smug crooked grin
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-18, -62);
        ctx.quadraticCurveTo(6, -48, 24, -66);
        ctx.quadraticCurveTo(8, -60, -18, -62);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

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
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);
        ComicArtGenerator.applyComicFinish(ctx, W, H, 0.18);
    }

    static drawPlayBackdrop(ctx, W, H) {
        ComicArtGenerator.drawTamsuiSkyAndStation(ctx, W, H);
        // Subtle sunlit diagonal warmth for bright daytime street-vlog stage
        const wash = ctx.createLinearGradient(0, 0, W, H * 0.7);
        wash.addColorStop(0, 'rgba(254, 249, 195, 0.18)');
        wash.addColorStop(1, 'rgba(224, 242, 254, 0.08)');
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
