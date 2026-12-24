/**
 * ============================================================================
 * REFINED SEINEN / MANHWA CHARACTER ILLUSTRATOR (6 位魯蛇男學員 ＋ 6 位西門町漂亮女生)
 * ============================================================================
 * 採用 7~7.5 頭身精緻漫畫比例、細膩眼神光澤、髮絲高光、服裝皺摺與鋼筆排線：
 *   - 6 位女生：韓漫／日系戀愛青年漫畫女主角等級五官（睫毛、雙眼皮、漸層瞳孔雙高光、柔美臉型與時髦西門穿搭），支援 6 種即時表情（idle / smile / curious / shy / tease / annoyed / awkward）
 *   - 6 位魯蛇男：精準對應參考群像（動漫長袖T細框男、電競耳機格紋肥宅、陰鬱痛包塑膠袋男、炸毛拖鞋泡麵男、軍綠外套卡牌男、有線耳機抱包工程宅）
 * 若外部載入高解析透明立繪（cut_stu_*.png / cut_girl_*.png），系統亦會自動無縫優先採用。
 */
class CharacterArt {
    static ink(ctx, w = 1.9, col = '#141923') {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    static hatch(ctx, x, y, w, h, step = 4.2, col = 'rgba(15, 23, 42, 0.16)') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.8;
        for (let ix = x - h; ix < x + w + h; ix += step) {
            ctx.beginPath();
            ctx.moveTo(ix, y);
            ctx.lineTo(ix + h * 0.55, y + h);
            ctx.stroke();
        }
        ctx.restore();
    }

    // ========================================================================
    // 1. 精緻漂亮西門町女生全身立繪（畫布基準 200 x 310，腳底對齊 footY = 298）
    // mood: 'idle' | 'smile' | 'curious' | 'shy' | 'tease' | 'awkward' | 'annoyed'
    // ========================================================================
    static drawPrettyGirl(ctx, girl, cx = 100, footY = 298, mood = 'idle') {
        ctx.save();
        const id = girl.id;
        const hipY = footY - 118;
        const waistY = footY - 144;
        const shoulderY = footY - 202;
        const neckY = footY - 214;
        const headY = footY - 244;

        // A. 後層長髮（在肩膀與身體後方自然飄逸，呈現髮量與光澤）
        CharacterArt.drawGirlBackHair(ctx, girl, cx, headY, shoulderY, waistY);

        // B. 修長美腿與時髦鞋款（依角色穿搭區分：短裙美腿＋球鞋／長裙瑪莉珍鞋／短靴／厚底樂福鞋＋短襪）
        CharacterArt.drawGirlLegsAndShoes(ctx, girl, cx, footY, hipY, waistY);

        // C. 時尚上身與裙裝／褲裝穿搭（針織開襟衫、短版黑皮衣、文青長襯衫、運動棒球外套、駝色西裝外套、日系蝴蝶結襯衫）
        CharacterArt.drawGirlOutfit(ctx, girl, cx, shoulderY, neckY, waistY, hipY, footY);

        // D. 精緻韓漫／日系美女臉龐與五官表情（睫毛、雙眼皮、漸層星光瞳孔、紅潤唇彩與動態表情）
        CharacterArt.drawGirlHeadAndFace(ctx, girl, cx, headY, neckY, mood);

        // E. 前層瀏海、髮絲高光天使環與髮飾（蝴蝶結／髮夾／高馬尾）
        CharacterArt.drawGirlFrontHair(ctx, girl, cx, headY);

        // F. 手部姿勢與西門町隨身精緻小物（黑糖珍奶、精品小包、復古底片相機、耳機、萬年限定紙袋）
        CharacterArt.drawGirlHandsAndProp(ctx, girl, cx, shoulderY, waistY, hipY, mood);

        ctx.restore();
    }

    // 女生特寫半身頭像（用於對話框大頭貼與圖鑑，180x180 高解析聚焦臉部與肩胸表情）
    static drawGirlAvatar(ctx, girl, size = 180, mood = 'idle') {
        const s = size / 180;
        ctx.save();
        ctx.scale(s, s);

        const bg = ctx.createLinearGradient(0, 0, 0, 180);
        if (mood === 'explode') {
            bg.addColorStop(0, '#fecaca');
            bg.addColorStop(1, '#fff1f2');
        } else if (mood === 'annoyed') {
            bg.addColorStop(0, '#cbd5e1');
            bg.addColorStop(1, '#f1f5f9');
        } else if (mood === 'shy' || mood === 'smile') {
            bg.addColorStop(0, '#ffe4e6');
            bg.addColorStop(1, '#fffdf9');
        } else {
            bg.addColorStop(0, '#e0f2fe');
            bg.addColorStop(1, '#fffdf9');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 180, 180);

        // 柔和背景少女光暈
        const halo = ctx.createRadialGradient(90, 78, 12, 90, 78, 82);
        halo.addColorStop(0, 'rgba(255,255,255,0.85)');
        halo.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, 180, 180);

        ctx.save();
        ctx.translate(90, 448);
        ctx.scale(1.58, 1.58);
        CharacterArt.drawPrettyGirl(ctx, girl, 0, 0, mood);
        ctx.restore();

        ctx.restore();
    }

    static drawGirlBackHair(ctx, girl, cx, hy, shoulderY, waistY) {
        const col = girl.hairColor;
        CharacterArt.ink(ctx, 1.85);
        ctx.fillStyle = col;

        if (girl.hairStyle === 'high_ponytail') {
            // 俏麗高馬尾流線髮束
            ctx.beginPath();
            ctx.moveTo(cx + 8, hy - 22);
            ctx.quadraticCurveTo(cx + 38, hy - 28, cx + 40, shoulderY + 14);
            ctx.quadraticCurveTo(cx + 42, shoulderY + 38, cx + 28, shoulderY + 46);
            ctx.quadraticCurveTo(cx + 22, shoulderY + 18, cx + 10, hy - 6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (girl.hairStyle === 'bob_clip') {
            // 日系內彎鮑伯頭後層
            ctx.beginPath();
            ctx.moveTo(cx - 22, hy - 8);
            ctx.quadraticCurveTo(cx - 26, hy + 18, cx - 18, hy + 28);
            ctx.lineTo(cx + 18, hy + 28);
            ctx.quadraticCurveTo(cx + 26, hy + 18, cx + 22, hy - 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // 飄逸長直髮／浪漫大波浪長髮
            const wavy = girl.hairStyle === 'long_wave' || girl.hairStyle === 'glam_curls';
            const endY = waistY + (girl.hairStyle === 'ribbon_twins' ? 8 : 2);
            ctx.beginPath();
            ctx.moveTo(cx - 21, hy - 8);
            if (wavy) {
                ctx.bezierCurveTo(cx - 31, hy + 24, cx - 23, shoulderY + 26, cx - 30, endY - 8);
                ctx.quadraticCurveTo(cx - 22, endY + 4, cx - 14, endY);
                ctx.lineTo(cx + 14, endY);
                ctx.quadraticCurveTo(cx + 24, endY + 4, cx + 31, endY - 8);
                ctx.bezierCurveTo(cx + 24, shoulderY + 26, cx + 32, hy + 24, cx + 21, hy - 8);
            } else {
                ctx.lineTo(cx - 27, endY);
                ctx.quadraticCurveTo(cx, endY + 6, cx + 27, endY);
                ctx.lineTo(cx + 21, hy - 8);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }

    static drawGirlLegsAndShoes(ctx, girl, cx, footY, hipY, waistY) {
        const id = girl.id;
        const ankleY = footY - 15;
        const kneeY = footY - 62;

        if (id === 'chic_model') {
            // 高腰時髦炭黑落地寬褲
            const pg = ctx.createLinearGradient(cx - 24, waistY, cx + 24, ankleY);
            pg.addColorStop(0, '#2d3748');
            pg.addColorStop(0.5, '#1e2430');
            pg.addColorStop(1, '#131720');
            ctx.fillStyle = pg;
            CharacterArt.ink(ctx, 1.95);
            ctx.beginPath();
            ctx.moveTo(cx - 17, waistY);
            ctx.lineTo(cx - 25, ankleY + 4);
            ctx.lineTo(cx - 5, ankleY + 4);
            ctx.lineTo(cx, hipY + 14);
            ctx.lineTo(cx + 5, ankleY + 4);
            ctx.lineTo(cx + 25, ankleY + 4);
            ctx.lineTo(cx + 17, waistY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 黑白潮流厚底球鞋
            [-15, 15].forEach((dx) => {
                ctx.fillStyle = '#18181b';
                ctx.beginPath(); ctx.roundRect(cx + dx - 9, footY - 13, 19, 11, 4); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + dx - 9, footY - 5, 19, 3.5);
            });
            return;
        }

        // 修長柔和膚色雙腿（細緻小腿線條與膝蓋微紅潤感）
        [-10.5, 10.5].forEach((dx, idx) => {
            const lg = ctx.createLinearGradient(cx + dx - 7, hipY, cx + dx + 7, ankleY);
            lg.addColorStop(0, '#f7d5be');
            lg.addColorStop(0.5, '#fce2cf');
            lg.addColorStop(1, '#f3cbb0');
            ctx.fillStyle = lg;
            CharacterArt.ink(ctx, 1.7);
            ctx.beginPath();
            ctx.moveTo(cx + dx - 7.5, hipY + 8);
            ctx.quadraticCurveTo(cx + dx - 6.5, kneeY, cx + dx - 5.8, kneeY + 12);
            ctx.quadraticCurveTo(cx + dx - 6.2, kneeY + 28, cx + dx - 4.2, ankleY + 2);
            ctx.lineTo(cx + dx + 4.2, ankleY + 2);
            ctx.quadraticCurveTo(cx + dx + 6.2, kneeY + 28, cx + dx + 5.8, kneeY + 12);
            ctx.quadraticCurveTo(cx + dx + 6.5, kneeY, cx + dx + 7.5, hipY + 8);
            ctx.closePath();
            ctx.fill();
            if (idx === 1) CharacterArt.hatch(ctx, cx + dx + 1, hipY + 8, 6, ankleY - hipY, 4.5, 'rgba(160,95,70,0.14)');
            ctx.stroke();

            // 精緻鞋款
            if (id === 'otaku_beauty') {
                // 日系白蕾絲短襪＋黑色厚底樂福鞋
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx + dx - 4.8, ankleY - 10, 9.6, 12);
                ctx.strokeRect(cx + dx - 4.8, ankleY - 10, 9.6, 12);
                ctx.fillStyle = '#18181b';
                ctx.beginPath(); ctx.roundRect(cx + dx - 7, footY - 14, 15, 13, 4); ctx.fill(); ctx.stroke();
            } else if (id === 'beauty_consultant') {
                // 知性黑色裸靴
                ctx.fillStyle = '#18181b';
                ctx.beginPath(); ctx.roundRect(cx + dx - 6.5, ankleY - 6, 14, 20, 4); ctx.fill(); ctx.stroke();
            } else if (id === 'artsy_bob') {
                // 白襪＋深棕瑪莉珍鞋
                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(cx + dx - 4.5, ankleY - 6, 9, 8);
                ctx.fillStyle = '#451a03';
                ctx.beginPath(); ctx.roundRect(cx + dx - 6.5, footY - 12, 14, 11, 4); ctx.fill(); ctx.stroke();
            } else {
                // 清爽小白鞋
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.roundRect(cx + dx - 7, footY - 13, 15.5, 12, 4); ctx.fill(); ctx.stroke();
                ctx.fillStyle = girl.accent;
                ctx.fillRect(cx + dx - 5, footY - 9, 11, 2.2);
            }
        });
    }

    static drawGirlOutfit(ctx, girl, cx, shoulderY, neckY, waistY, hipY, footY) {
        const id = girl.id;
        CharacterArt.ink(ctx, 1.85);

        // 裙裝繪製（除 chic_model 寬褲外）
        if (id === 'artsy_bob') {
            // 文青飄逸象牙白百褶中長裙（至小腿肚）
            const skirtBot = footY - 42;
            ctx.fillStyle = '#f6f1e7';
            ctx.beginPath();
            ctx.moveTo(cx - 16, waistY);
            ctx.lineTo(cx + 16, waistY);
            ctx.lineTo(cx + 28, skirtBot);
            ctx.quadraticCurveTo(cx, skirtBot + 6, cx - 28, skirtBot);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = 'rgba(100,90,75,0.28)';
            ctx.lineWidth = 0.9;
            [-14, -5, 5, 14].forEach((px) => {
                ctx.beginPath(); ctx.moveTo(cx + px * 0.6, waistY + 4); ctx.lineTo(cx + px, skirtBot); ctx.stroke();
            });
        } else if (id === 'beauty_consultant') {
            // 合身優雅黑色連身窄裙
            ctx.fillStyle = '#181a20';
            ctx.beginPath();
            ctx.moveTo(cx - 16, waistY - 4);
            ctx.lineTo(cx + 16, waistY - 4);
            ctx.lineTo(cx + 19, hipY + 26);
            ctx.lineTo(cx - 19, hipY + 26);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (id !== 'chic_model') {
            // 青春高腰百褶迷你裙（小柔／娜娜／小葵）
            const skBot = hipY + 18;
            ctx.fillStyle = girl.skirtColor;
            ctx.beginPath();
            ctx.moveTo(cx - 15.5, waistY);
            ctx.lineTo(cx + 15.5, waistY);
            ctx.lineTo(cx + 25, skBot);
            ctx.lineTo(cx - 25, skBot);
            ctx.closePath();
            ctx.fill();
            CharacterArt.ink(ctx, 1.85);
            ctx.stroke();
            // 百褶裙摺線
            ctx.strokeStyle = 'rgba(15,23,42,0.34)';
            ctx.lineWidth = 1.0;
            [-14, -7, 0, 7, 14].forEach((px) => {
                ctx.beginPath(); ctx.moveTo(cx + px * 0.6, waistY + 3); ctx.lineTo(cx + px, skBot); ctx.stroke();
            });
            if (id === 'otaku_beauty') {
                // 日系甜酷荷葉白蕾絲裙邊
                ctx.strokeStyle = '#f8fafc';
                ctx.lineWidth = 1.8;
                ctx.beginPath(); ctx.moveTo(cx - 24, skBot - 2); ctx.lineTo(cx + 24, skBot - 2); ctx.stroke();
            }
        }

        // 上衣與外套層次
        CharacterArt.ink(ctx, 1.85);
        // 內搭上衣
        ctx.fillStyle = girl.innerColor;
        ctx.beginPath();
        ctx.moveTo(cx - 16, shoulderY + 2);
        ctx.lineTo(cx + 16, shoulderY + 2);
        ctx.lineTo(cx + 15, waistY + 2);
        ctx.lineTo(cx - 15, waistY + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (id === 'artsy_bob') {
            // 文青橫條紋內搭
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 1.4;
            for (let sy = shoulderY + 12; sy < waistY; sy += 6.5) {
                ctx.beginPath(); ctx.moveTo(cx - 13, sy); ctx.lineTo(cx + 13, sy); ctx.stroke();
            }
        }

        if (id === 'chic_model' || id === 'kpop_dancer') {
            // 微露纖細小蠻腰線條
            ctx.fillStyle = '#fce0cc';
            ctx.fillRect(cx - 13, waistY - 6, 26, 6);
        }

        if (id === 'otaku_beauty') {
            // 日系甜酷白澎袖襯衫＋黑色緞帶大蝴蝶結（無外罩外套，造型極鮮明！）
            ctx.fillStyle = '#ffffff';
            CharacterArt.ink(ctx, 1.85);
            ctx.beginPath();
            ctx.moveTo(cx - 23, shoulderY + 3);
            ctx.quadraticCurveTo(cx, neckY + 2, cx + 23, shoulderY + 3);
            ctx.quadraticCurveTo(cx + 28, shoulderY + 24, cx + 22, waistY + 1);
            ctx.lineTo(cx - 22, waistY + 1);
            ctx.quadraticCurveTo(cx - 28, shoulderY + 24, cx - 23, shoulderY + 3);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // 領口黑色蝴蝶結緞帶
            ctx.fillStyle = '#18181b';
            ctx.beginPath();
            ctx.moveTo(cx, shoulderY + 8); ctx.lineTo(cx - 10, shoulderY + 4); ctx.lineTo(cx - 8, shoulderY + 13); ctx.closePath();
            ctx.moveTo(cx, shoulderY + 8); ctx.lineTo(cx + 10, shoulderY + 4); ctx.lineTo(cx + 8, shoulderY + 13); ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx - 2, shoulderY + 9); ctx.lineTo(cx - 6, shoulderY + 26);
            ctx.moveTo(cx + 2, shoulderY + 9); ctx.lineTo(cx + 6, shoulderY + 26);
            ctx.lineWidth = 3.0; ctx.strokeStyle = '#18181b'; ctx.stroke();
        } else {
            // 時尚開襟外罩（針織衫／短版黑皮衣／米杏襯衫外套／棒球外套／駝色西裝外套）
            const outBot = (id === 'chic_model' || id === 'kpop_dancer') ? waistY - 4 : (id === 'beauty_consultant' ? hipY + 12 : waistY + 10);
            [-1, 1].forEach((dir) => {
                ctx.fillStyle = girl.topColor;
                CharacterArt.ink(ctx, 1.85);
                ctx.beginPath();
                ctx.moveTo(cx + 10 * dir, shoulderY);
                ctx.quadraticCurveTo(cx + 24 * dir, shoulderY + 1, cx + 27 * dir, shoulderY + 10);
                ctx.lineTo(cx + 28 * dir, outBot - 2);
                ctx.lineTo(cx + 8 * dir, outBot);
                ctx.lineTo(cx + 7 * dir, shoulderY + 8);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                if (id === 'beauty_consultant') {
                    // 西裝翻領線條
                    ctx.beginPath();
                    ctx.moveTo(cx + 10 * dir, shoulderY + 2);
                    ctx.lineTo(cx + 15 * dir, shoulderY + 18);
                    ctx.lineTo(cx + 8 * dir, shoulderY + 32);
                    ctx.stroke();
                } else if (id === 'kpop_dancer') {
                    // 棒球外套白色運動肩袖條紋
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    ctx.moveTo(cx + 23 * dir, shoulderY + 6);
                    ctx.lineTo(cx + 26 * dir, outBot - 4);
                    ctx.stroke();
                }
            });
        }
    }

    static drawGirlHeadAndFace(ctx, girl, cx, hy, neckY, mood = 'idle') {
        // 纖細柔和天鵝頸與鎖骨微影
        ctx.fillStyle = '#f5cfb6';
        CharacterArt.ink(ctx, 1.6);
        ctx.beginPath();
        ctx.moveTo(cx - 6.5, hy + 14);
        ctx.lineTo(cx - 7.5, neckY + 5);
        ctx.quadraticCurveTo(cx, neckY + 9, cx + 7.5, neckY + 5);
        ctx.lineTo(cx + 6.5, hy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 精緻鵝蛋／柔 V 美女臉龐
        const fg = ctx.createRadialGradient(cx - 3, hy - 3, 2, cx, hy + 2, 22);
        fg.addColorStop(0, '#fff0e5');
        fg.addColorStop(0.7, '#fbe0cd');
        fg.addColorStop(1, '#f2c8ad');
        ctx.fillStyle = fg;
        CharacterArt.ink(ctx, 1.8);
        ctx.beginPath();
        ctx.moveTo(cx - 16.5, hy - 5);
        ctx.quadraticCurveTo(cx - 16.2, hy + 8, cx - 9.5, hy + 15.2);
        ctx.quadraticCurveTo(cx, hy + 20.2, cx + 9.5, hy + 15.2);
        ctx.quadraticCurveTo(cx + 16.2, hy + 8, cx + 16.5, hy - 5);
        ctx.quadraticCurveTo(cx, hy - 22, cx - 16.5, hy - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 少女蜜桃腮紅（shy / smile 時更粉嫩動人）
        const blushAlpha = mood === 'shy' ? 0.42 : (mood === 'annoyed' ? 0.08 : 0.22);
        ctx.fillStyle = `rgba(244, 114, 146, ${blushAlpha})`;
        ctx.beginPath();
        ctx.ellipse(cx - 9.8, hy + 5.2, 4.4, 2.3, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 9.8, hy + 5.2, 4.4, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();
        if (mood === 'shy') {
            ctx.strokeStyle = 'rgba(225, 29, 72, 0.45)';
            ctx.lineWidth = 0.7;
            [-11, -9, 9, 11].forEach((bx) => {
                ctx.beginPath(); ctx.moveTo(cx + bx, hy + 4); ctx.lineTo(cx + bx - 1.2, hy + 6.5); ctx.stroke();
            });
        }

        // 柔美柳葉眉（隨 mood 動態變化！）
        ctx.strokeStyle = girl.hairColor;
        ctx.lineWidth = 1.45;
        [-1, 1].forEach((dir) => {
            ctx.beginPath();
            if (mood === 'explode') {
                ctx.lineWidth = 2.0;
                ctx.moveTo(cx + 3.0 * dir, hy - 3.8);
                ctx.lineTo(cx + 12.6 * dir, hy - 8.4);
            } else if (mood === 'annoyed') {
                ctx.moveTo(cx + 3.5 * dir, hy - 5.2);
                ctx.lineTo(cx + 12.2 * dir, hy - 7.4);
            } else if (mood === 'awkward' || mood === 'shy') {
                ctx.moveTo(cx + 3.5 * dir, hy - 7.0);
                ctx.quadraticCurveTo(cx + 8 * dir, hy - 6.8, cx + 12.2 * dir, hy - 5.2);
            } else {
                ctx.moveTo(cx + 3.6 * dir, hy - 6.2);
                ctx.quadraticCurveTo(cx + 8.2 * dir, hy - 7.8, cx + 12.4 * dir, hy - 5.8);
            }
            ctx.stroke();
        });

        // 靈魂雙眼：長睫毛＋雙眼皮＋漸層星光大瞳孔（絕不畫成黑圓點！）
        const eyeColor = girl.id === 'chic_model' ? '#1e293b' : (girl.id === 'boba_sweet' ? '#6b3e26' : '#3b2820');
        [-1, 1].forEach((dir) => {
            const ex = cx + 7.6 * dir;
            const ey = hy - 0.8;

            if (mood === 'smile' && girl.id !== 'chic_model') {
                // 彎彎甜美笑眼＋上揚眼尾睫毛
                CharacterArt.ink(ctx, 1.8, '#181317');
                ctx.beginPath();
                ctx.moveTo(ex - 4.4, ey + 0.8);
                ctx.quadraticCurveTo(ex, ey - 3.2, ex + 4.4, ey + 0.8);
                ctx.stroke();
                // 眼尾飛揚睫毛
                ctx.beginPath();
                ctx.moveTo(ex + 3.8 * dir, ey + 0.2);
                ctx.lineTo(ex + 5.6 * dir, ey - 1.3);
                ctx.stroke();
            } else {
                // 雙眼皮細摺線
                ctx.strokeStyle = 'rgba(120, 75, 60, 0.5)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(ex - 4.0, ey - 2.8);
                ctx.quadraticCurveTo(ex, ey - 4.1, ex + 4.0, ey - 2.6);
                ctx.stroke();

                // 澄澈眼白
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.ellipse(ex, ey, 4.1, 2.9, 0, 0, Math.PI * 2);
                ctx.fill();

                // 漸層寶石虹膜＋深色瞳孔＋雙星光反光點
                const lookShift = (mood === 'awkward' || mood === 'annoyed') ? 0.8 * dir : 0;
                ctx.fillStyle = eyeColor;
                ctx.beginPath();
                ctx.arc(ex + lookShift, ey + 0.1, 2.45, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,255,255,0.25)';
                ctx.beginPath();
                ctx.arc(ex + lookShift, ey + 1.0, 1.4, 0, Math.PI);
                ctx.fill();
                ctx.fillStyle = '#0f0d12';
                ctx.beginPath();
                ctx.arc(ex + lookShift, ey + 0.1, 1.15, 0, Math.PI * 2);
                ctx.fill();
                // 主星光點＋副高光點
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(ex + lookShift - 0.9, ey - 0.9, 0.88, 0, Math.PI * 2);
                ctx.arc(ex + lookShift + 0.8, ey + 0.9, 0.45, 0, Math.PI * 2);
                ctx.fill();

                // 濃密上眼線與眼尾雙根精緻睫毛
                CharacterArt.ink(ctx, 1.85, '#140f14');
                ctx.beginPath();
                if (mood === 'annoyed' || mood === 'tease') {
                    // 半垂微挑酷眼瞼
                    ctx.moveTo(ex - 4.4, ey - 0.6);
                    ctx.quadraticCurveTo(ex, ey - 2.4, ex + 4.5, ey - 0.4);
                } else {
                    ctx.moveTo(ex - 4.3, ey + 0.4);
                    ctx.quadraticCurveTo(ex, ey - 3.3, ex + 4.3, ey + 0.4);
                }
                ctx.stroke();
                // 精緻睫毛尖
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(ex + 3.6 * dir, ey - 0.8); ctx.lineTo(ex + 5.5 * dir, ey - 2.2);
                ctx.moveTo(ex + 2.2 * dir, ey - 1.9); ctx.lineTo(ex + 3.5 * dir, ey - 3.4);
                ctx.stroke();
            }
        });

        // 薇薇專屬左眼下性感淚痣
        if (girl.id === 'chic_model') {
            ctx.fillStyle = '#272024';
            ctx.beginPath(); ctx.arc(cx + 9.2, hy + 3.4, 0.65, 0, Math.PI * 2); ctx.fill();
        }

        // 小巧秀氣瓊鼻高光與微影
        ctx.strokeStyle = 'rgba(155, 95, 75, 0.55)';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(cx + 0.4, hy + 2.5);
        ctx.lineTo(cx - 0.6, hy + 6.4);
        ctx.lineTo(cx + 1.0, hy + 6.9);
        ctx.stroke();

        // 紅潤水光櫻桃唇與豐富表情變化
        const my = hy + 11.8;
        if (mood === 'smile' || mood === 'curious') {
            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.moveTo(cx - 4.2, my - 0.4);
            ctx.quadraticCurveTo(cx, my + 0.4, cx + 4.2, my - 0.4);
            ctx.quadraticCurveTo(cx, my + 3.6, cx - 4.2, my - 0.4);
            ctx.closePath();
            ctx.fill();
            CharacterArt.ink(ctx, 1.2, '#7f1d1d');
            ctx.beginPath();
            ctx.moveTo(cx - 4.5, my - 0.5);
            ctx.quadraticCurveTo(cx, my + 1.2, cx + 4.5, my - 0.5);
            ctx.stroke();
        } else if (mood === 'tease') {
            // 俏皮微挑壞笑嘴角
            ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
            ctx.beginPath(); ctx.ellipse(cx + 0.5, my + 0.2, 3.6, 1.5, -0.1, 0, Math.PI * 2); ctx.fill();
            CharacterArt.ink(ctx, 1.3, '#6b1d2f');
            ctx.beginPath();
            ctx.moveTo(cx - 3.8, my + 0.6);
            ctx.quadraticCurveTo(cx + 1, my + 0.8, cx + 4.8, my - 1.1);
            ctx.stroke();
        } else if (mood === 'shy') {
            // 害羞微張小嘴
            ctx.fillStyle = '#fb7185';
            ctx.beginPath(); ctx.ellipse(cx, my + 0.4, 2.5, 1.9, 0, 0, Math.PI * 2); ctx.fill();
            CharacterArt.ink(ctx, 1.1, '#7f1d1d');
            ctx.stroke();
        } else if (mood === 'explode') {
            // 怒氣爆發張口大罵＋太陽穴青筋符號
            ctx.fillStyle = '#991b1b';
            ctx.beginPath();
            ctx.ellipse(cx, my + 0.8, 4.4, 3.2, 0, 0, Math.PI * 2);
            ctx.fill();
            CharacterArt.ink(ctx, 1.3, '#450a0a');
            ctx.stroke();
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx + 11, hy - 13); ctx.lineTo(cx + 14, hy - 10);
            ctx.moveTo(cx + 14, hy - 13); ctx.lineTo(cx + 11, hy - 10);
            ctx.stroke();
        } else if (mood === 'annoyed' || mood === 'awkward') {
            CharacterArt.ink(ctx, 1.3, '#5c242e');
            ctx.beginPath();
            ctx.moveTo(cx - 3.8, my + 1.0);
            ctx.quadraticCurveTo(cx, my - 0.4, cx + 3.8, my + 1.0);
            ctx.stroke();
            if (mood === 'awkward') {
                // 臉側尷尬小汗珠
                ctx.fillStyle = '#bae6fd';
                CharacterArt.ink(ctx, 1.0, '#0c4a6e');
                ctx.beginPath();
                ctx.moveTo(cx + 14.5, hy - 6);
                ctx.quadraticCurveTo(cx + 17.2, hy - 1, cx + 14.5, hy + 0.5);
                ctx.quadraticCurveTo(cx + 11.8, hy - 1, cx + 14.5, hy - 6);
                ctx.fill(); ctx.stroke();
            }
        } else {
            // 自然柔美水光唇
            ctx.fillStyle = 'rgba(244, 63, 94, 0.52)';
            ctx.beginPath(); ctx.ellipse(cx, my + 0.2, 3.6, 1.6, 0, 0, Math.PI * 2); ctx.fill();
            CharacterArt.ink(ctx, 1.25, '#6b1d2f');
            ctx.beginPath();
            ctx.moveTo(cx - 4.0, my + 0.1);
            ctx.quadraticCurveTo(cx, my + 1.1, cx + 4.0, my + 0.1);
            ctx.stroke();
        }
    }

    static drawGirlFrontHair(ctx, girl, cx, hy) {
        ctx.fillStyle = girl.hairColor;
        CharacterArt.ink(ctx, 1.75);

        // 兩側修飾臉型鬢髮與空氣瀏海／旁分瀏海
        ctx.beginPath();
        ctx.moveTo(cx - 17.5, hy + 6);
        ctx.quadraticCurveTo(cx - 21, hy - 16, cx - 12, hy - 23);
        ctx.quadraticCurveTo(cx, hy - 27, cx + 12, hy - 23);
        ctx.quadraticCurveTo(cx + 21, hy - 16, cx + 17.5, hy + 6);

        if (girl.hairStyle === 'straight_long' || girl.hairStyle === 'glam_curls') {
            // 氣質大旁分女神瀏海
            ctx.lineTo(cx + 14.8, hy - 6);
            ctx.quadraticCurveTo(cx + 6, hy - 14, cx - 4, hy - 17);
            ctx.quadraticCurveTo(cx - 11, hy - 11, cx - 15.2, hy - 4);
        } else {
            // 輕盈日韓系空氣碎瀏海
            ctx.lineTo(cx + 14.8, hy - 5);
            ctx.lineTo(cx + 10.5, hy - 11);
            ctx.lineTo(cx + 7.2, hy - 5.8);
            ctx.lineTo(cx + 3.5, hy - 12.5);
            ctx.lineTo(cx + 0.2, hy - 5.6);
            ctx.lineTo(cx - 3.6, hy - 12.2);
            ctx.lineTo(cx - 7.4, hy - 5.8);
            ctx.lineTo(cx - 11.0, hy - 11);
            ctx.lineTo(cx - 14.8, hy - 5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 少女漫畫光澤天使環高光
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, hy - 8, 13.5, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();

        // 專屬髮飾細節
        if (girl.hairStyle === 'bob_clip') {
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 1.0;
            ctx.fillRect(cx - 15, hy - 9, 6.5, 2.2);
            ctx.strokeRect(cx - 15, hy - 9, 6.5, 2.2);
        } else if (girl.hairStyle === 'ribbon_twins') {
            // 日系雙側黑緞帶蝴蝶結髮飾
            ctx.fillStyle = '#18181b';
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 0.8;
            [-17, 17].forEach((rx) => {
                ctx.beginPath();
                ctx.moveTo(cx + rx, hy - 14);
                ctx.lineTo(cx + rx - 5, hy - 18);
                ctx.lineTo(cx + rx - 4, hy - 11);
                ctx.closePath();
                ctx.moveTo(cx + rx, hy - 14);
                ctx.lineTo(cx + rx + 5, hy - 18);
                ctx.lineTo(cx + rx + 4, hy - 11);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            });
        } else if (girl.hairStyle === 'high_ponytail') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath(); ctx.arc(cx + 8, hy - 22, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
    }

    static drawGirlHandsAndProp(ctx, girl, cx, shoulderY, waistY, hipY, mood) {
        const elbowY = shoulderY + 34;
        CharacterArt.ink(ctx, 1.75);
        const sleeveCol = girl.id === 'otaku_beauty' ? '#ffffff' : girl.topColor;

        // 左右纖細袖子與手部
        ctx.fillStyle = sleeveCol;
        ctx.beginPath();
        ctx.roundRect(cx - 31, shoulderY + 6, 10, 44, 5);
        ctx.roundRect(cx + 21, shoulderY + 6, 10, 44, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fbe0cd';
        ctx.beginPath();
        ctx.arc(cx - 26, shoulderY + 53, 4.2, 0, Math.PI * 2);
        ctx.arc(cx + 26, shoulderY + 53, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 精緻隨身道具
        if (girl.prop === 'boba') {
            // 黑糖珍珠鮮奶手搖杯
            const bx = cx - 28, by = elbowY + 2;
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath(); ctx.roundRect(bx - 7, by, 14, 21, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#78350f';
            ctx.fillRect(bx - 6, by + 13, 12, 7);
            ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 3, by - 10); ctx.stroke();
        } else if (girl.prop === 'camera') {
            // 復古銀黑機械底片相機掛胸前
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx - 10, shoulderY + 4); ctx.lineTo(cx - 6, waistY - 8); ctx.moveTo(cx + 10, shoulderY + 4); ctx.lineTo(cx + 6, waistY - 8); ctx.stroke();
            CharacterArt.ink(ctx, 1.5);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(cx - 9, waistY - 10, 18, 12); ctx.strokeRect(cx - 9, waistY - 10, 18, 12);
            ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx - 9, waistY - 10, 18, 3.5);
            ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx, waistY - 3.5, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (girl.prop === 'headphones') {
            // 脖掛無線潮牌耳機
            ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.arc(cx, shoulderY + 3, 11, 0.15, Math.PI - 0.15); ctx.stroke();
            CharacterArt.ink(ctx, 1.4);
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath(); ctx.ellipse(cx - 9, shoulderY + 7, 3.5, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(cx + 9, shoulderY + 7, 3.5, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (girl.prop === 'boutique_bag' || girl.prop === 'anime_bag') {
            // 精品紙袋／萬年限定紙袋
            const isAnime = girl.prop === 'anime_bag';
            ctx.fillStyle = isAnime ? '#ede9fe' : '#fdf2f8';
            ctx.fillRect(cx + 18, hipY - 10, 22, 28);
            ctx.strokeRect(cx + 18, hipY - 10, 22, 28);
            ctx.fillStyle = isAnime ? '#7c3aed' : '#db2777';
            ctx.fillRect(cx + 18, hipY - 10, 22, 6);
        } else if (girl.prop === 'chic_bag') {
            // 黑色金屬鍊條腋下小包
            ctx.fillStyle = '#0f172a';
            ctx.beginPath(); ctx.roundRect(cx + 18, waistY - 14, 16, 12, 4); ctx.fill(); ctx.stroke();
        }
    }

    // ========================================================================
    // 2. 6 位母胎單身魯蛇男全身寫實漫畫立繪（精準對應使用者上傳之參考群像照）
    // ========================================================================
    static drawLoserStudent(ctx, stu, cx = 100, footY = 298, pose = 'idle') {
        ctx.save();
        if (pose === 'talk') ctx.translate(4, -1);
        if (pose === 'cringe') ctx.translate(-5, 3);

        const c = stu.outfitColors || { hair: '#18181b', top: '#64748b', inner: '#cbd5e1', pant: '#334155', shoe: '#94a3b8' };
        const chubby = !!c.chubby;
        const hunched = stu.id === 'pin_gloomy' || stu.id === 'mrt_backpack';

        const ankleY = footY - 14;
        const crotchY = footY - 110;
        const shoulderY = footY - (hunched ? 196 : 202);
        const headY = footY - (hunched ? 233 : 240);
        const bodyW = chubby ? 37 : 27;

        // A. 褲管與鞋子（阿緯專屬穿運動拖鞋露出腳趾！）
        CharacterArt.ink(ctx, 2.0);
        [-12, 12].forEach((dx) => {
            ctx.fillStyle = c.pant;
            ctx.beginPath();
            ctx.roundRect(cx + dx - (chubby ? 11 : 9), crotchY - 6, chubby ? 22 : 18, ankleY - crotchY + 8, 5);
            ctx.fill();
            CharacterArt.hatch(ctx, cx + dx, crotchY, 9, ankleY - crotchY, 4.5, 'rgba(0,0,0,0.22)');
            ctx.stroke();

            if (stu.id === 'noodle_hoodie') {
                // 運動拖鞋＋露腳趾（還原左下超商泡麵男！）
                ctx.fillStyle = '#e5b899';
                ctx.beginPath(); ctx.roundRect(cx + dx - 9, footY - 10, 19, 8, 3); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(cx + dx - 8, footY - 11, 15, 6);
                ctx.strokeRect(cx + dx - 8, footY - 11, 15, 6);
                ctx.fillStyle = '#334155';
                ctx.fillRect(cx + dx - 10, footY - 3.5, 20, 3);
            } else {
                ctx.fillStyle = c.shoe;
                ctx.beginPath(); ctx.roundRect(cx + dx - 10, footY - 13, 21, 12, 4); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#e5e7eb';
                ctx.fillRect(cx + dx - 10, footY - 4, 21, 3);
            }
        });

        // B. 上衣／連帽T／格紋襯衫／軍綠外套
        ctx.fillStyle = c.top;
        ctx.beginPath();
        ctx.moveTo(cx - bodyW, crotchY + 4);
        ctx.lineTo(cx - bodyW - 3, shoulderY + 4);
        ctx.quadraticCurveTo(cx, shoulderY - 8, cx + bodyW + 3, shoulderY + 4);
        ctx.lineTo(cx + bodyW, crotchY + 4);
        ctx.closePath();
        ctx.fill();
        CharacterArt.hatch(ctx, cx + 6, shoulderY + 6, bodyW - 6, crotchY - shoulderY - 4, 5, 'rgba(0,0,0,0.18)');
        ctx.stroke();

        // 各角色招牌服裝與魯蛇道具細節！
        if (stu.id === 'anime_otaku') {
            // 褪色米白長袖胸前美少女動漫印花框（還原左上角！）
            ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
            ctx.fillRect(cx - 14, shoulderY + 22, 28, 34);
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)'; ctx.lineWidth = 1.1;
            ctx.strokeRect(cx - 14, shoulderY + 22, 28, 34);
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath(); ctx.arc(cx - 5, shoulderY + 34, 5, 0, Math.PI * 2); ctx.arc(cx + 6, shoulderY + 35, 5, 0, Math.PI * 2); ctx.fill();
        } else if (stu.id === 'plaid_gamer') {
            // 敞開咖啡格紋襯衫＋圓肚舊T＋脖掛電競耳機＋手拿塑膠手搖紅茶（還原上排左二！）
            ctx.fillStyle = c.inner;
            ctx.fillRect(cx - 13, shoulderY + 4, 26, crotchY - shoulderY);
            ctx.strokeStyle = 'rgba(245, 240, 230, 0.42)'; ctx.lineWidth = 1.4;
            for (let y = shoulderY + 14; y < crotchY; y += 13) {
                ctx.beginPath(); ctx.moveTo(cx - bodyW, y); ctx.lineTo(cx - 13, y); ctx.moveTo(cx + 13, y); ctx.lineTo(cx + bodyW, y); ctx.stroke();
            }
            // 脖掛黑色大耳罩電競耳機
            CharacterArt.ink(ctx, 2.0);
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.ellipse(cx - 13, shoulderY + 6, 7, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(cx + 13, shoulderY + 6, 7, 9, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // 手搖冰紅茶塑膠杯
            ctx.fillStyle = 'rgba(180, 83, 9, 0.72)';
            ctx.fillRect(cx + 22, shoulderY + 56, 14, 22);
            ctx.strokeRect(cx + 22, shoulderY + 56, 14, 22);
        } else if (stu.id === 'pin_gloomy') {
            // 背帶別滿彩色動漫胸章（痛包）＋手提紅字白塑膠袋（還原上排右二！）
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(cx - 21, shoulderY + 3, 8, 66);
            ctx.fillRect(cx + 13, shoulderY + 3, 8, 66);
            ['#f43f5e', '#38bdf8', '#facc15', '#a855f7'].forEach((bc, bi) => {
                ctx.fillStyle = bc;
                ctx.beginPath(); ctx.arc(cx - 17, shoulderY + 16 + bi * 12, 3.2, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(cx + 17, shoulderY + 20 + bi * 11, 3.0, 0, Math.PI * 2); ctx.fill();
            });
            // 台灣紅字白背心塑膠袋
            CharacterArt.ink(ctx, 1.5);
            ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
            ctx.beginPath();
            ctx.moveTo(cx + 26, shoulderY + 56);
            ctx.lineTo(cx + 38, shoulderY + 74);
            ctx.lineTo(cx + 36, shoulderY + 98);
            ctx.lineTo(cx + 20, shoulderY + 98);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
            ctx.fillRect(cx + 25, shoulderY + 80, 8, 10);
        } else if (stu.id === 'noodle_hoodie') {
            // 手端紙碗泡麵＋免洗筷（還原左下角！）
            CharacterArt.ink(ctx, 1.7);
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            ctx.moveTo(cx - 14, shoulderY + 52);
            ctx.lineTo(cx + 10, shoulderY + 52);
            ctx.lineTo(cx + 7, shoulderY + 74);
            ctx.lineTo(cx - 11, shoulderY + 74);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - 12, shoulderY + 57, 20, 6);
            ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.moveTo(cx + 2, shoulderY + 52); ctx.lineTo(cx + 18, shoulderY + 40); ctx.stroke();
        } else if (stu.id === 'tcg_duelist') {
            // 敞開軍綠外套＋手捧扇形遊戲王閃卡（還原下排中間！）
            ctx.fillStyle = c.inner;
            ctx.fillRect(cx - 12, shoulderY + 4, 24, crotchY - shoulderY);
            CharacterArt.ink(ctx, 1.5);
            [-1, 0, 1].forEach((ci) => {
                ctx.save();
                ctx.translate(cx + ci * 5, shoulderY + 62);
                ctx.rotate(ci * 0.22);
                ctx.fillStyle = ci === 0 ? '#fde047' : '#38bdf8';
                ctx.fillRect(-5, -9, 10, 15);
                ctx.strokeRect(-5, -9, 10, 15);
                ctx.restore();
            });
        } else if (stu.id === 'mrt_backpack') {
            // 雙手死死抱在胸前的舊深灰後背包＋白色有線耳機線（還原右上角捷運男！）
            CharacterArt.ink(ctx, 1.9);
            ctx.fillStyle = '#4b5563';
            ctx.beginPath(); ctx.roundRect(cx - 20, shoulderY + 28, 40, 52, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#374151';
            ctx.beginPath(); ctx.roundRect(cx - 15, shoulderY + 48, 30, 26, 6); ctx.fill(); ctx.stroke();
            // 雙手環抱背包
            ctx.fillStyle = c.top;
            ctx.beginPath(); ctx.roundRect(cx - 28, shoulderY + 44, 56, 15, 7); ctx.fill(); ctx.stroke();
            // 垂掛白色有線耳機
            ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx - 16, headY + 4); ctx.quadraticCurveTo(cx - 12, shoulderY + 18, cx, shoulderY + 34);
            ctx.moveTo(cx + 16, headY + 4); ctx.quadraticCurveTo(cx + 12, shoulderY + 18, cx, shoulderY + 34);
            ctx.stroke();
        }

        // C. 魯蛇男頭部、黑眼圈／鬍渣／眼鏡與亂髮（寫實青年漫畫筆觸）
        const rx = chubby ? 21 : 17.5;
        const ry = 21;
        CharacterArt.ink(ctx, 1.9);
        ctx.fillStyle = '#d9a482';
        ctx.fillRect(cx - 7, headY + 15, 14, 14);
        ctx.fillStyle = stu.id === 'pin_gloomy' ? '#ead0be' : '#e4b290';
        ctx.beginPath();
        ctx.ellipse(cx, headY, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 黑眼圈／鬍渣細節
        if (stu.id === 'mrt_backpack' || stu.id === 'pin_gloomy') {
            ctx.fillStyle = 'rgba(76, 29, 149, 0.28)';
            ctx.beginPath(); ctx.ellipse(cx - 7, headY + 1, 4.5, 2, 0, 0, Math.PI * 2); ctx.ellipse(cx + 7, headY + 1, 4.5, 2, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (stu.id === 'plaid_gamer') {
            ctx.strokeStyle = 'rgba(30, 30, 35, 0.45)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(cx, headY + 13, 6, 0.2, Math.PI - 0.2); ctx.stroke();
        }

        // 眼神與眼鏡
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(cx - 7, headY - 1, pose === 'cringe' ? 1.5 : 2.1, 0, Math.PI * 2);
        ctx.arc(cx + 7, headY - 1, pose === 'cringe' ? 1.5 : 2.1, 0, Math.PI * 2);
        ctx.fill();
        if (c.glasses) {
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
            ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
            ctx.beginPath();
            ctx.roundRect(cx - 14, headY - 5.5, 11.5, 8, 1.5);
            ctx.roundRect(cx + 2.5, headY - 5.5, 11.5, 8, 1.5);
            ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx - 2.5, headY - 2); ctx.lineTo(cx + 2.5, headY - 2); ctx.stroke();
        }

        // 嘴巴表情
        CharacterArt.ink(ctx, 1.5);
        if (pose === 'cringe') {
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath(); ctx.ellipse(cx, headY + 12, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (stu.id === 'tcg_duelist' || stu.id === 'anime_otaku') {
            // 傻笑露齒
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(cx, headY + 10, 5.5, 0.1, Math.PI - 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (stu.id === 'noodle_hoodie') {
            // 呆滯微張嘴
            ctx.fillStyle = '#7f1d1d';
            ctx.beginPath(); ctx.ellipse(cx, headY + 11.5, 3.2, 2.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath(); ctx.moveTo(cx - 4.5, headY + 12); ctx.lineTo(cx + 4.5, headY + 12); ctx.stroke();
        }

        // 特色亂髮（阿緯炸毛刺蝟頭、小宇遮眼油長中分、阿豪油中分、其餘微亂短宅髮）
        ctx.fillStyle = c.hair;
        CharacterArt.ink(ctx, 1.7);
        if (stu.id === 'noodle_hoodie') {
            ctx.beginPath();
            ctx.moveTo(cx - 19, headY - 3);
            const spikes = [[-23, -15], [-16, -16], [-15, -28], [-8, -21], [-3, -31], [3, -22], [9, -30], [13, -20], [21, -25], [18, -14], [23, -11], [19, -3]];
            spikes.forEach(([sx, sy]) => ctx.lineTo(cx + sx, headY + sy));
            ctx.quadraticCurveTo(cx, headY - 12, cx - 19, headY - 3);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else if (stu.id === 'pin_gloomy') {
            // 油長中分陰鬱長瀏海垂到眼睛旁
            ctx.beginPath();
            ctx.moveTo(cx - 19, headY + 8);
            ctx.quadraticCurveTo(cx - 21, headY - 22, cx, headY - 24);
            ctx.quadraticCurveTo(cx + 21, headY - 22, cx + 19, headY + 8);
            ctx.lineTo(cx + 12, headY + 2);
            ctx.lineTo(cx + 5, headY + 4);
            ctx.lineTo(cx, headY - 11);
            ctx.lineTo(cx - 5, headY + 5);
            ctx.lineTo(cx - 12, headY + 2);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(cx - rx - 1, headY - 2);
            ctx.quadraticCurveTo(cx - rx - 2, headY - 23, cx, headY - 24);
            ctx.quadraticCurveTo(cx + rx + 2, headY - 23, cx + rx + 1, headY - 2);
            ctx.lineTo(cx + 11, headY - 9);
            ctx.lineTo(cx + 4, headY - 5);
            ctx.lineTo(cx - 2, headY - 11);
            ctx.lineTo(cx - 9, headY - 5);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
        }

        ctx.restore();
    }

    static drawStudentAvatar(ctx, stu, size = 140) {
        const s = size / 140;
        ctx.save();
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.arc(70, 70, 64, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.translate(70, 344);
        ctx.scale(1.24, 1.24);
        CharacterArt.drawLoserStudent(ctx, stu, 0, 0, 'idle');
        ctx.restore();
        ctx.strokeStyle = stu.badgeColor;
        ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.arc(70, 70, 63, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(70, 70, 66, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }
}
