/**
 * ============================================================================
 * REALISTIC SEINEN-COMIC MR. JOHNSON ILLUSTRATOR (寫實青年漫畫風・講師強生)
 * ============================================================================
 * 依據真人參考照精準還原「講師強生 (Mr. Johnson)」神韻與穿搭，並對齊遊戲中
 * 其他寫實手繪漫畫立繪（cut_*.webp）的 7 頭身解剖比例、鋼筆墨線、衣摺結構與排線陰影：
 *   - 髮型：蓬鬆厚實微捲黑炭短髮＋自然參差碎瀏海（蓋至濃眉上方）、兩鬢俐落收窄
 *   - 五官：無眼鏡、微方飽滿穩重下顎、濃黑平眉、細長沉穩單眼皮／內雙眼神、挺鼻樑與飽滿鼻頭、淡定閉唇微抿嘴角
 *   - 穿搭：招牌「淺灰米白立領騎士拉鍊夾克（立領按釦＋雙邊金屬拉鍊齒＋袖口拉鍊）」＋純黑圓領內搭 T＋銀色粗古巴鍊項鍊＋深炭黑合身長褲＋深灰白底休閒鞋
 *   - 姿態：coach（招牌雙手抱胸淡定督軍，右手四指自然搭於左臂彎）｜facepalm（學員社死時單手扶額無語）
 */
class RealisticJohnsonArt {
    static rand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
    }

    static ink(ctx, w = 2.0, col = '#11161f') {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    // 寫實漫畫鋼筆細密斜排線陰影
    static hatchPoly(ctx, pts, spacing = 3.6, slope = 0.6, col = 'rgba(17, 22, 31, 0.24)', lw = 0.75) {
        if (!pts || pts.length < 3) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
        ctx.clip();

        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        pts.forEach(([x, y]) => {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
        });
        const h = maxY - minY;
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        for (let x = minX - h; x <= maxX + h; x += spacing) {
            ctx.beginPath();
            ctx.moveTo(x, minY);
            ctx.lineTo(x + h * slope, maxY);
            ctx.stroke();
        }
        ctx.restore();
    }

    // ========================================================================
    // 全身寫實漫畫立繪（基準畫布 200 x 310，腳底對齊 footY = 298；支援 2x~3x 超採樣）
    // ========================================================================
    static drawFullBody(ctx, cx = 100, footY = 298, pose = 'coach') {
        ctx.save();
        if (pose === 'facepalm') ctx.translate(0, 2);

        // 7 頭身寫實男性比例錨點（總身高約 276px，頭高約 39px）
        const ankleY = footY - 15;
        const kneeY = footY - 62;
        const crotchY = footY - 116;
        const jacketHemY = footY - 124;
        const shoulderY = footY - 210;
        const neckBaseY = footY - 220;
        const headCenterY = footY - 249;

        // 1. 下半身：合身深炭黑休閒長褲與寫實布料垂墜摺線、深灰白底休閒皮鞋
        RealisticJohnsonArt.drawLegsAndSneakers(ctx, cx, footY, ankleY, kneeY, crotchY);

        // 2. 軀幹底層：純黑圓領 T 恤 ＋ 醒目銀色粗古巴鍊項鍊 ＋ 淺灰米白立領騎士夾克主體
        RealisticJohnsonArt.drawMotoJacketTorso(ctx, cx, shoulderY, neckBaseY, jacketHemY);

        // 3. 頸部與寫實青年漫畫頭部（微方飽滿下顎、濃眉、細長單眼皮／內雙眼、挺鼻、蓬鬆微亂黑碎瀏海）
        RealisticJohnsonArt.drawHeadAndHair(ctx, cx, headCenterY, neckBaseY, pose);

        // 4. 手臂姿態（coach：完全還原照片「雙手抱胸＋右手四指搭左臂彎」｜facepalm：左手橫抱、右手扶額崩潰）
        if (pose === 'facepalm') {
            RealisticJohnsonArt.drawFacepalmArms(ctx, cx, shoulderY, headCenterY, jacketHemY);
        } else {
            RealisticJohnsonArt.drawCrossedArms(ctx, cx, shoulderY, jacketHemY);
        }

        ctx.restore();
    }

    // ========================================================================
    // 場邊指導／大頭貼專用：高精細寫實漫畫半身頭像（128x128 邏輯尺寸，還原照片白板背景與抱胸神韻）
    // ========================================================================
    static drawAvatar(ctx, size = 128) {
        const s = size / 128;
        ctx.save();
        ctx.scale(s, s);

        // 圓形剪裁底圖（重現照片場景：右側深黑牆面＋左側教室白板邊角）
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.clip();

        // 背景：深藍黑講堂牆面 + 左側傾斜白板（致敬原照片構圖！）
        ctx.fillStyle = '#18202c';
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = '#d4af37';
        ctx.font = `900 16px ${FONT_SERIF}`;
        ctx.fillText('直', 106, 56);
        ctx.fillText('6', 109, 76);

        // 左側白板與手寫字跡細節
        ctx.fillStyle = '#f4f6f8';
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.lineTo(48, 22);
        ctx.lineTo(48, 128);
        ctx.lineTo(0, 128);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(48, 22); ctx.lineTo(48, 128); ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.font = `700 6.5px ${FONT_SERIF}`;
        ctx.fillText('・眼神鎖定', 4, 46);
        ctx.fillText('・沒有推銷', 4, 60);
        ctx.fillText('・破百社死', 4, 74);

        // 放大繪製講師強生胸上寫實半身像
        ctx.save();
        ctx.translate(66, 286);
        ctx.scale(1.06, 1.06);
        RealisticJohnsonArt.drawFullBody(ctx, 0, 0, 'coach');
        ctx.restore();

        ctx.restore();

        // 漫畫雙層圓框
        ctx.save();
        ctx.scale(s, s);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(64, 64, 59, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(64, 64, 61.5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    // ========================================================================
    // 1. 寫實長褲與休閒球鞋（自然微開站姿、立體膝蓋與褲管摺線、排線陰影）
    // ========================================================================
    static drawLegsAndSneakers(ctx, cx, footY, ankleY, kneeY, crotchY) {
        // 先畫左右休閒鞋（微外八自然站姿）
        const drawShoe = (sx, dir) => {
            ctx.save();
            RealisticJohnsonArt.ink(ctx, 2.1);
            // 鞋面（深灰炭黑皮革質感）
            const sg = ctx.createLinearGradient(sx - 12, ankleY, sx + 12 * dir, footY);
            sg.addColorStop(0, '#374151');
            sg.addColorStop(0.6, '#1f2937');
            sg.addColorStop(1, '#111827');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(sx - 9 * dir, ankleY);
            ctx.lineTo(sx + 8 * dir, ankleY);
            ctx.quadraticCurveTo(sx + 22 * dir, footY - 9, sx + 23 * dir, footY - 4);
            ctx.lineTo(sx - 10 * dir, footY - 4);
            ctx.quadraticCurveTo(sx - 12 * dir, ankleY + 6, sx - 9 * dir, ankleY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 乾淨米白橡膠鞋底＋鞋帶細節
            ctx.fillStyle = '#e7e5e0';
            ctx.beginPath();
            ctx.moveTo(sx - 10.5 * dir, footY - 4.5);
            ctx.lineTo(sx + 23.2 * dir, footY - 4.5);
            ctx.lineTo(sx + 22.5 * dir, footY - 1);
            ctx.lineTo(sx - 10 * dir, footY - 1);
            ctx.closePath();
            ctx.fill();
            RealisticJohnsonArt.ink(ctx, 1.6);
            ctx.stroke();

            // 鞋舌與鞋帶橫紋
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 1.1;
            for (let i = 0; i < 3; i++) {
                const lx = sx + (3 + i * 3.5) * dir;
                const ly = ankleY + 3 + i * 1.8;
                ctx.beginPath();
                ctx.moveTo(lx - 2.5, ly);
                ctx.lineTo(lx + 2.5, ly - 1);
                ctx.stroke();
            }
            ctx.restore();
        };
        drawShoe(cx - 17, -1);
        drawShoe(cx + 17, 1);

        // 合身深炭黑長褲（左右褲管連襠部自然剪裁）
        RealisticJohnsonArt.ink(ctx, 2.2);
        const pantGrad = ctx.createLinearGradient(cx - 32, crotchY, cx + 32, ankleY);
        pantGrad.addColorStop(0, '#272e3a');
        pantGrad.addColorStop(0.45, '#1e242e');
        pantGrad.addColorStop(1, '#151921');
        ctx.fillStyle = pantGrad;

        ctx.beginPath();
        // 左外腰 -> 左膝 -> 左褲腳
        ctx.moveTo(cx - 29, crotchY - 10);
        ctx.quadraticCurveTo(cx - 31, kneeY - 14, cx - 27, kneeY);
        ctx.lineTo(cx - 26, ankleY + 2);
        ctx.lineTo(cx - 9, ankleY + 2);
        // 左內側 -> 褲襠 -> 右內側
        ctx.lineTo(cx - 7, kneeY + 2);
        ctx.lineTo(cx, crotchY + 7);
        ctx.lineTo(cx + 7, kneeY + 2);
        ctx.lineTo(cx + 9, ankleY + 2);
        // 右褲腳 -> 右膝 -> 右外腰
        ctx.lineTo(cx + 26, ankleY + 2);
        ctx.lineTo(cx + 27, kneeY);
        ctx.quadraticCurveTo(cx + 31, kneeY - 14, cx + 29, crotchY - 10);
        ctx.closePath();
        ctx.fill();

        // 大腿受光立體亮面
        ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
        ctx.beginPath();
        ctx.ellipse(cx - 18, crotchY + 24, 5.5, 22, 0.04, 0, Math.PI * 2);
        ctx.ellipse(cx + 15, crotchY + 24, 5.0, 22, -0.04, 0, Math.PI * 2);
        ctx.fill();

        // 右側背光面青年漫畫斜排線陰影
        RealisticJohnsonArt.hatchPoly(ctx, [
            [cx + 16, crotchY - 6], [cx + 29, crotchY - 6], [cx + 26, ankleY + 2], [cx + 18, ankleY + 2]
        ], 3.8, 0.55, 'rgba(0,0,0,0.38)', 0.85);
        RealisticJohnsonArt.hatchPoly(ctx, [
            [cx - 14, crotchY + 5], [cx - 3, crotchY + 7], [cx - 8, ankleY + 2], [cx - 14, ankleY + 2]
        ], 4.0, 0.55, 'rgba(0,0,0,0.32)', 0.8);

        // 長褲外輪廓墨線
        RealisticJohnsonArt.ink(ctx, 2.2);
        ctx.stroke();

        // 寫實膝蓋、褲襠與腳踝積布皺摺墨線
        RealisticJohnsonArt.ink(ctx, 1.25, 'rgba(10, 14, 20, 0.78)');
        const creases = [
            [cx - 4, crotchY + 4, cx - 13, crotchY + 13],
            [cx + 3, crotchY + 5, cx + 12, crotchY + 12],
            [cx - 25, kneeY - 3, cx - 14, kneeY + 3],
            [cx - 24, kneeY + 4, cx - 16, kneeY + 8],
            [cx + 25, kneeY - 2, cx + 14, kneeY + 4],
            [cx - 24, ankleY - 5, cx - 12, ankleY - 2],
            [cx + 24, ankleY - 5, cx + 12, ankleY - 2]
        ];
        creases.forEach(([x1, y1, x2, y2]) => {
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        });
    }

    // ========================================================================
    // 2. 招牌「淺灰米白立領騎士拉鍊夾克 ＋ 純黑圓領 T ＋ 銀色粗古巴鍊」
    // ========================================================================
    static drawMotoJacketTorso(ctx, cx, shoulderY, neckBaseY, jacketHemY) {
        // A. 內搭純黑圓領 T 恤（微露至夾克下擺）
        ctx.fillStyle = '#11141a';
        ctx.beginPath();
        ctx.moveTo(cx - 24, neckBaseY);
        ctx.lineTo(cx + 24, neckBaseY);
        ctx.lineTo(cx + 22, jacketHemY + 4);
        ctx.lineTo(cx - 22, jacketHemY + 4);
        ctx.closePath();
        ctx.fill();

        // 黑色羅紋圓領口
        ctx.strokeStyle = '#272c36';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.quadraticCurveTo(cx, neckBaseY + 7.5, cx + 14, neckBaseY + 1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 14, neckBaseY + 1);
        ctx.quadraticCurveTo(cx, neckBaseY + 7.5, cx + 14, neckBaseY + 1);
        ctx.stroke();

        // B. 醒目銀色粗古巴鍊項鍊（完全對齊照片位置：黑圓領下方約 10px 處露出閃亮弧形銀鍊！）
        const chainY = neckBaseY + 14;
        ctx.save();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(cx, chainY - 7, 13.5, 0.28, Math.PI - 0.28);
        ctx.stroke();
        // 一節一節的立體銀色古巴鍊環高光
        for (let i = -4; i <= 4; i++) {
            const ang = Math.PI * 0.5 + i * 0.14;
            const lx = cx + Math.sin(i * 0.23) * 12.5;
            const ly = chainY - 7 + Math.cos(i * 0.23) * 13.2;
            ctx.save();
            ctx.translate(lx, ly);
            ctx.rotate(-i * 0.18);
            ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#cbd5e1';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.roundRect(-2.3, -1.5, 4.6, 3.0, 1.2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();

        // C. 淺灰米白立領騎士拉鍊夾克（左右開襟身片 + 肩線剪裁）
        const drawJacketSide = (dir) => {
            // dir = -1（畫面左側／他的右胸）｜dir = +1（畫面右側／他的左胸）
            const jGrad = ctx.createLinearGradient(cx, shoulderY, cx + 46 * dir, jacketHemY);
            if (dir < 0) {
                jGrad.addColorStop(0, '#e8e5de');
                jGrad.addColorStop(0.65, '#dcd8cf');
                jGrad.addColorStop(1, '#c7c2b8');
            } else {
                jGrad.addColorStop(0, '#e2dfd7');
                jGrad.addColorStop(0.6, '#d1cdc3');
                jGrad.addColorStop(1, '#b8b3a8');
            }

            const innerTopX = cx + 7.5 * dir;
            const innerMidX = cx + 10.5 * dir;
            const innerBotX = cx + 12.5 * dir;

            ctx.fillStyle = jGrad;
            ctx.beginPath();
            ctx.moveTo(cx + 15 * dir, neckBaseY - 3);
            ctx.quadraticCurveTo(cx + 32 * dir, shoulderY - 3, cx + 43 * dir, shoulderY + 5);
            ctx.lineTo(cx + 36 * dir, jacketHemY + 3);
            ctx.lineTo(innerBotX, jacketHemY + 4);
            ctx.quadraticCurveTo(innerMidX, (neckBaseY + jacketHemY) * 0.5, innerTopX, neckBaseY + 6);
            ctx.closePath();
            ctx.fill();

            // 夾克內側陰影排線
            if (dir > 0) {
                RealisticJohnsonArt.hatchPoly(ctx, [
                    [cx + 28, shoulderY + 6], [cx + 42, shoulderY + 6], [cx + 36, jacketHemY + 3], [cx + 25, jacketHemY + 3]
                ], 4.2, 0.6, 'rgba(30, 35, 42, 0.16)', 0.75);
            }

            RealisticJohnsonArt.ink(ctx, 2.1);
            ctx.stroke();

            // 夾克胸前垂直剪接縫線（照片中騎士外套胸口經典垂直車縫線）
            ctx.strokeStyle = 'rgba(71, 75, 82, 0.45)';
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(cx + 26 * dir, shoulderY + 3);
            ctx.lineTo(cx + 24 * dir, jacketHemY + 2);
            ctx.stroke();

            // 開襟邊緣銀色金屬拉鍊齒帶
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.7;
            ctx.setLineDash([1.6, 1.5]);
            ctx.beginPath();
            ctx.moveTo(innerTopX - 0.6 * dir, neckBaseY + 8);
            ctx.quadraticCurveTo(innerMidX - 0.6 * dir, (neckBaseY + jacketHemY) * 0.5, innerBotX - 0.6 * dir, jacketHemY + 2);
            ctx.stroke();
            ctx.setLineDash([]);
        };
        drawJacketSide(-1);
        drawJacketSide(1);

        // D. 招牌騎士立領（Mandarin Snap-Tab Stand Collar：左側帶圓形按釦舌片！）
        RealisticJohnsonArt.ink(ctx, 1.9);
        // 左領片（畫面左側，帶突出的騎士按釦圓舌片）
        ctx.fillStyle = '#e7e4dd';
        ctx.beginPath();
        ctx.moveTo(cx - 17, neckBaseY - 7);
        ctx.quadraticCurveTo(cx - 14, neckBaseY + 2, cx - 4.5, neckBaseY + 5.5);
        ctx.quadraticCurveTo(cx - 2, neckBaseY + 6.5, cx - 2.5, neckBaseY + 10.5);
        ctx.lineTo(cx - 15, neckBaseY + 7);
        ctx.quadraticCurveTo(cx - 20, neckBaseY + 1, cx - 17, neckBaseY - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 立領金屬小圓按釦
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(cx - 6.2, neckBaseY + 7.2, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 右領片（畫面右側立領）
        RealisticJohnsonArt.ink(ctx, 1.9);
        ctx.fillStyle = '#dcd8cf';
        ctx.beginPath();
        ctx.moveTo(cx + 17, neckBaseY - 7);
        ctx.quadraticCurveTo(cx + 14, neckBaseY + 2, cx + 6.5, neckBaseY + 6);
        ctx.lineTo(cx + 8, neckBaseY + 10.5);
        ctx.lineTo(cx + 16, neckBaseY + 7);
        ctx.quadraticCurveTo(cx + 20, neckBaseY + 1, cx + 17, neckBaseY - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // ========================================================================
    // 3. 招牌雙手抱胸手臂（精準重現照片：雙臂交疊＋右手四指自然搭在左臂彎＋袖口拉鍊＋衣摺排線）
    // ========================================================================
    static drawCrossedArms(ctx, cx, shoulderY, jacketHemY) {
        const elbowY = shoulderY + 56;
        const armCrossY = shoulderY + 50;

        // A. 左右上手臂（從肩膀自然垂至手肘，帶內彎擠壓衣摺）
        const drawUpperSleeve = (dir) => {
            const ug = ctx.createLinearGradient(cx + 26 * dir, shoulderY, cx + 52 * dir, elbowY);
            ug.addColorStop(0, dir < 0 ? '#ebe8e1' : '#e0ddd5');
            ug.addColorStop(0.65, dir < 0 ? '#dad6cd' : '#cbc7bd');
            ug.addColorStop(1, '#b5b0a5');
            ctx.fillStyle = ug;
            RealisticJohnsonArt.ink(ctx, 2.1);
            ctx.beginPath();
            ctx.moveTo(cx + 39 * dir, shoulderY + 3);
            ctx.quadraticCurveTo(cx + 49 * dir, shoulderY + 18, cx + 50 * dir, elbowY - 4);
            ctx.quadraticCurveTo(cx + 50 * dir, elbowY + 12, cx + 38 * dir, elbowY + 13);
            ctx.lineTo(cx + 27 * dir, elbowY - 2);
            ctx.lineTo(cx + 29 * dir, shoulderY + 14);
            ctx.closePath();
            ctx.fill();

            if (dir > 0) {
                RealisticJohnsonArt.hatchPoly(ctx, [
                    [cx + 38, shoulderY + 10], [cx + 49, shoulderY + 16], [cx + 49, elbowY + 10], [cx + 36, elbowY + 10]
                ], 3.8, 0.65, 'rgba(20, 25, 32, 0.2)', 0.75);
            }
            ctx.stroke();

            // 腋下與手肘彎曲處寫實漫畫衣摺墨線
            RealisticJohnsonArt.ink(ctx, 1.15, 'rgba(17, 22, 31, 0.72)');
            ctx.beginPath();
            ctx.moveTo(cx + 30 * dir, shoulderY + 20);
            ctx.lineTo(cx + 37 * dir, shoulderY + 29);
            ctx.moveTo(cx + 29 * dir, elbowY - 12);
            ctx.lineTo(cx + 41 * dir, elbowY - 6);
            ctx.moveTo(cx + 30 * dir, elbowY - 6);
            ctx.lineTo(cx + 43 * dir, elbowY - 1);
            ctx.stroke();
        };
        drawUpperSleeve(-1);
        drawUpperSleeve(1);

        // B. 下層交疊前臂（他的左前臂：由畫面右側手肘往左下收進右腋下，下緣露出袖口金屬拉鍊！）
        ctx.save();
        const underG = ctx.createLinearGradient(cx - 28, armCrossY + 4, cx + 42, armCrossY + 22);
        underG.addColorStop(0, '#bdb8ad');
        underG.addColorStop(0.5, '#cfcbc1');
        underG.addColorStop(1, '#c2bdb2');
        ctx.fillStyle = underG;
        RealisticJohnsonArt.ink(ctx, 2.0);
        ctx.beginPath();
        ctx.moveTo(cx + 42, elbowY - 3);
        ctx.quadraticCurveTo(cx + 10, elbowY + 18, cx - 30, elbowY + 13);
        ctx.lineTo(cx - 33, elbowY + 2);
        ctx.quadraticCurveTo(cx + 4, elbowY + 3, cx + 34, elbowY - 12);
        ctx.closePath();
        ctx.fill();
        RealisticJohnsonArt.hatchPoly(ctx, [
            [cx - 30, elbowY + 4], [cx + 34, elbowY + 4], [cx + 30, elbowY + 16], [cx - 30, elbowY + 14]
        ], 3.4, 0.5, 'rgba(15, 20, 28, 0.25)', 0.75);
        ctx.stroke();

        // 袖口拉鍊細節（重現照片中下層手腕處那道金屬袖口拉鍊！）
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx - 18, elbowY + 10.5);
        ctx.lineTo(cx + 4, elbowY + 13.5);
        ctx.stroke();
        ctx.restore();

        // C. 搭在左臂彎上的右手掌與寫實四指（完全對齊照片：畫面右側袖彎處斜向伸出四根自然手指！）
        ctx.save();
        const handX = cx + 25, handY = armCrossY - 5;
        RealisticJohnsonArt.ink(ctx, 1.5);
        // 四根微併攏斜向上的寫實手指
        for (let f = 0; f < 4; f++) {
            const fx = handX + f * 2.4;
            const fy = handY + f * 2.3;
            const len = f === 1 ? 12.5 : (f === 2 ? 11.8 : (f === 0 ? 10.5 : 9.2));
            ctx.fillStyle = f % 2 === 0 ? '#e6b28e' : '#dca580';
            ctx.beginPath();
            ctx.moveTo(fx - 2, fy + 3);
            ctx.lineTo(fx + len * 0.78, fy - len * 0.62);
            ctx.quadraticCurveTo(fx + len * 0.92, fy - len * 0.45, fx + len * 0.76, fy - len * 0.28);
            ctx.lineTo(fx + 0.5, fy + 5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();

        // D. 上層交疊前臂（他的右前臂：由畫面左側手肘橫跨胸前至右側手腕，立體受光最鮮明！）
        ctx.save();
        // 投射在下層手臂上的立體陰影
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.beginPath();
        ctx.moveTo(cx - 38, elbowY + 9);
        ctx.quadraticCurveTo(cx - 2, elbowY + 14, cx + 28, armCrossY + 9);
        ctx.lineTo(cx + 26, armCrossY + 14);
        ctx.quadraticCurveTo(cx - 4, elbowY + 18, cx - 36, elbowY + 13);
        ctx.closePath();
        ctx.fill();

        const topArmG = ctx.createLinearGradient(cx - 42, armCrossY - 10, cx + 28, elbowY + 10);
        topArmG.addColorStop(0, '#ebe8e1');
        topArmG.addColorStop(0.55, '#dedad1');
        topArmG.addColorStop(1, '#c5c0b6');
        ctx.fillStyle = topArmG;
        RealisticJohnsonArt.ink(ctx, 2.15);
        ctx.beginPath();
        ctx.moveTo(cx - 46, elbowY - 2);
        ctx.quadraticCurveTo(cx - 44, armCrossY - 11, cx - 28, armCrossY - 10);
        ctx.quadraticCurveTo(cx + 2, armCrossY - 9, cx + 25, armCrossY - 6);
        ctx.lineTo(cx + 28, armCrossY + 6);
        ctx.quadraticCurveTo(cx - 2, elbowY + 11, cx - 38, elbowY + 10);
        ctx.quadraticCurveTo(cx - 48, elbowY + 8, cx - 46, elbowY - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 袖口羅紋接縫與前臂寫實布料摺紋墨線
        RealisticJohnsonArt.ink(ctx, 1.2, 'rgba(17, 22, 31, 0.72)');
        ctx.beginPath();
        ctx.moveTo(cx + 21, armCrossY - 6.5);
        ctx.lineTo(cx + 24, armCrossY + 6.2);
        ctx.moveTo(cx - 26, armCrossY - 7);
        ctx.quadraticCurveTo(cx - 14, armCrossY - 1, cx - 6, armCrossY + 2);
        ctx.moveTo(cx - 12, armCrossY + 5);
        ctx.lineTo(cx + 10, armCrossY + 3);
        ctx.stroke();
        ctx.restore();
    }

    // 學員大社死時的「扶額無語」寫實姿態（保留同款騎士夾克造型）
    static drawFacepalmArms(ctx, cx, shoulderY, headCenterY, jacketHemY) {
        const elbowY = shoulderY + 56;
        RealisticJohnsonArt.ink(ctx, 2.1);

        // 左臂仍橫抱於腰腹前
        ctx.fillStyle = '#d5d1c8';
        ctx.beginPath();
        ctx.moveTo(cx + 39, shoulderY + 3);
        ctx.quadraticCurveTo(cx + 49, shoulderY + 20, cx + 48, elbowY + 6);
        ctx.lineTo(cx - 16, elbowY + 12);
        ctx.lineTo(cx - 18, elbowY);
        ctx.lineTo(cx + 32, elbowY - 5);
        ctx.lineTo(cx + 29, shoulderY + 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 右臂抬起扶住額頭與眉心！
        ctx.fillStyle = '#e5e2da';
        ctx.beginPath();
        ctx.moveTo(cx - 39, shoulderY + 3);
        ctx.quadraticCurveTo(cx - 56, shoulderY + 16, cx - 54, shoulderY - 12);
        ctx.lineTo(cx - 16, headCenterY - 6);
        ctx.lineTo(cx - 10, headCenterY + 5);
        ctx.lineTo(cx - 40, shoulderY + 2);
        ctx.lineTo(cx - 28, shoulderY + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 扶在額頭與眉心上的寫實手掌
        ctx.fillStyle = '#e2ae8b';
        RealisticJohnsonArt.ink(ctx, 1.7);
        ctx.beginPath();
        ctx.roundRect(cx - 16, headCenterY - 11, 24, 13, 4);
        ctx.fill();
        ctx.stroke();
    }

    // ========================================================================
    // 4. 寫實青年漫畫頭部、五官結構與蓬鬆黑碎瀏海（100% 對齊真人照片神韻！）
    // ========================================================================
    static drawHeadAndHair(ctx, cx, hy, neckBaseY, pose = 'coach') {
        // A. 厚實男性頸部與下顎投影排線
        const neckG = ctx.createLinearGradient(cx - 12, hy + 18, cx + 12, neckBaseY + 4);
        neckG.addColorStop(0, '#c58c6b');
        neckG.addColorStop(0.45, '#dfa986');
        neckG.addColorStop(1, '#c9916f');
        ctx.fillStyle = neckG;
        RealisticJohnsonArt.ink(ctx, 1.9);
        ctx.beginPath();
        ctx.moveTo(cx - 11.5, hy + 16);
        ctx.lineTo(cx - 13, neckBaseY + 3);
        ctx.quadraticCurveTo(cx, neckBaseY + 7, cx + 13, neckBaseY + 3);
        ctx.lineTo(cx + 11.5, hy + 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 下巴投射於頸部的三角漫畫濃影與斜排線
        ctx.fillStyle = 'rgba(88, 48, 32, 0.34)';
        ctx.beginPath();
        ctx.moveTo(cx - 11, hy + 19);
        ctx.quadraticCurveTo(cx + 1, hy + 28, cx + 11.5, hy + 20);
        ctx.lineTo(cx + 11, hy + 17);
        ctx.lineTo(cx - 11, hy + 17);
        ctx.closePath();
        ctx.fill();
        RealisticJohnsonArt.hatchPoly(ctx, [
            [cx - 10, hy + 18], [cx + 11, hy + 18], [cx + 11, hy + 27], [cx - 4, hy + 24]
        ], 2.6, 0.55, 'rgba(35, 18, 12, 0.35)', 0.7);

        // B. 雙耳（被兩鬢微蓋，露出自然耳廓下半部）
        RealisticJohnsonArt.ink(ctx, 1.7);
        [-1, 1].forEach((dir) => {
            ctx.fillStyle = dir < 0 ? '#e0aa87' : '#cf9775';
            ctx.beginPath();
            ctx.ellipse(cx + 19.5 * dir, hy + 2.5, 3.6, 6.8, -0.08 * dir, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        // C. 臉型輪廓：穩重微方飽滿下顎線（非尖錐下巴，精準對應照片臉型！）
        const faceG = ctx.createLinearGradient(cx - 19, hy - 14, cx + 20, hy + 21);
        faceG.addColorStop(0.0, '#f2c6a6');
        faceG.addColorStop(0.48, '#e8b693');
        faceG.addColorStop(0.82, '#dba37f');
        faceG.addColorStop(1.0, '#c98e6b');
        ctx.fillStyle = faceG;
        RealisticJohnsonArt.ink(ctx, 2.05);
        ctx.beginPath();
        ctx.moveTo(cx - 19, hy - 8);
        // 左臉頰 -> 微方左顎角 -> 飽滿平穩下巴
        ctx.quadraticCurveTo(cx - 19.2, hy + 6, cx - 15.2, hy + 14.5);
        ctx.quadraticCurveTo(cx - 9.5, hy + 21.2, cx, hy + 21.8);
        // 右飽滿下巴 -> 微方右顎角 -> 右臉頰
        ctx.quadraticCurveTo(cx + 9.5, hy + 21.2, cx + 15.2, hy + 14.5);
        ctx.quadraticCurveTo(cx + 19.2, hy + 6, cx + 19, hy - 8);
        ctx.quadraticCurveTo(cx, hy - 24, cx - 19, hy - 8);
        ctx.closePath();
        ctx.fill();

        // 臉部寫實立體光影塊（右側顴骨下方與下顎側面陰影、柔和腮部血色）
        ctx.fillStyle = 'rgba(138, 78, 52, 0.16)';
        ctx.beginPath();
        ctx.moveTo(cx + 13, hy - 5);
        ctx.quadraticCurveTo(cx + 18.5, hy + 6, cx + 14.5, hy + 14.5);
        ctx.quadraticCurveTo(cx + 7, hy + 21, cx - 1, hy + 21.3);
        ctx.quadraticCurveTo(cx + 9, hy + 16, cx + 12.5, hy + 5);
        ctx.closePath();
        ctx.fill();
        RealisticJohnsonArt.hatchPoly(ctx, [
            [cx + 13, hy + 3], [cx + 18.5, hy + 3], [cx + 15, hy + 16], [cx + 8, hy + 19]
        ], 3.0, 0.5, 'rgba(70, 35, 22, 0.22)', 0.65);

        // 臉廓外框重新勾勒確保俐落
        RealisticJohnsonArt.ink(ctx, 2.05);
        ctx.beginPath();
        ctx.moveTo(cx - 19, hy - 8);
        ctx.quadraticCurveTo(cx - 19.2, hy + 6, cx - 15.2, hy + 14.5);
        ctx.quadraticCurveTo(cx - 9.5, hy + 21.2, cx, hy + 21.8);
        ctx.quadraticCurveTo(cx + 9.5, hy + 21.2, cx + 15.2, hy + 14.5);
        ctx.quadraticCurveTo(cx + 19.2, hy + 6, cx + 19, hy - 8);
        ctx.stroke();

        // D. 寫實五官：濃黑平粗眉 ＋ 單眼皮／內雙沉穩細長眼 ＋ 立體挺鼻樑與飽滿鼻頭 ＋ 淡定閉唇微抿
        // 1) 濃黑平直粗眉
        ctx.fillStyle = '#16181e';
        // 左眉
        ctx.beginPath();
        ctx.moveTo(cx - 14.2, hy - 5.2);
        ctx.quadraticCurveTo(cx - 9.2, hy - 7.3, cx - 3.6, hy - 5.8);
        ctx.lineTo(cx - 4.0, hy - 3.7);
        ctx.quadraticCurveTo(cx - 9.2, hy - 4.8, cx - 13.8, hy - 3.6);
        ctx.closePath();
        ctx.fill();
        // 右眉
        ctx.beginPath();
        ctx.moveTo(cx + 3.6, hy - 5.8);
        ctx.quadraticCurveTo(cx + 9.2, hy - 7.3, cx + 14.2, hy - 5.2);
        ctx.lineTo(cx + 13.8, hy - 3.6);
        ctx.quadraticCurveTo(cx + 9.2, hy - 4.8, cx + 4.0, hy - 3.7);
        ctx.closePath();
        ctx.fill();

        // 2) 寫實單眼皮／內雙細長沉穩雙眼（非圓點卡通眼！）
        if (pose !== 'facepalm') {
            [-1, 1].forEach((dir) => {
                const ex = cx + 8.6 * dir;
                const ey = hy - 0.6;
                // 極細內雙眼摺線
                ctx.strokeStyle = 'rgba(72, 42, 30, 0.55)';
                ctx.lineWidth = 0.75;
                ctx.beginPath();
                ctx.moveTo(ex - 4.6 * dir, ey - 2.3);
                ctx.quadraticCurveTo(ex, ey - 3.5, ex + 4.8 * dir, ey - 1.5);
                ctx.stroke();

                // 眼白（細長杏仁形）
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath();
                ctx.moveTo(ex - 4.6, ey + 0.2);
                ctx.quadraticCurveTo(ex, ey - 2.3, ex + 4.6, ey + 0.4);
                ctx.quadraticCurveTo(ex, ey + 2.1, ex - 4.6, ey + 0.2);
                ctx.closePath();
                ctx.fill();

                // 深黑棕虹膜與瞳孔（上緣微被平直上眼瞼遮住 1/4，呈現照片中淡定穩重的講師眼神！）
                ctx.fillStyle = '#1c1917';
                ctx.beginPath();
                ctx.arc(ex - 0.2 * dir, ey + 0.1, 1.95, 0, Math.PI * 2);
                ctx.fill();
                // 眼神細白反光點
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(ex - 0.8, ey - 0.5, 0.62, 0, Math.PI * 2);
                ctx.fill();

                // 俐落上眼線墨線（較粗實）與下眼瞼微臥蠶線
                RealisticJohnsonArt.ink(ctx, 1.55, '#0f131a');
                ctx.beginPath();
                ctx.moveTo(ex - 4.9, ey + 0.3);
                ctx.quadraticCurveTo(ex, ey - 2.4, ex + 4.9, ey + 0.5);
                ctx.stroke();

                ctx.strokeStyle = 'rgba(115, 68, 48, 0.48)';
                ctx.lineWidth = 0.75;
                ctx.beginPath();
                ctx.moveTo(ex - 3.6, ey + 1.9);
                ctx.quadraticCurveTo(ex, ey + 2.9, ex + 3.6, ey + 1.8);
                ctx.stroke();
            });
        }

        // 3) 寫實直挺鼻樑陰影面、亮面高光與飽滿鼻頭鼻翼
        // 鼻樑右側立體陰影面
        ctx.fillStyle = 'rgba(138, 78, 52, 0.24)';
        ctx.beginPath();
        ctx.moveTo(cx + 0.8, hy - 3.2);
        ctx.lineTo(cx + 3.4, hy + 6.4);
        ctx.lineTo(cx + 0.4, hy + 8.0);
        ctx.lineTo(cx - 0.3, hy + 6.4);
        ctx.closePath();
        ctx.fill();
        // 鼻樑中央微亮高光
        ctx.strokeStyle = 'rgba(255, 240, 224, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx - 0.5, hy - 1.5);
        ctx.lineTo(cx - 0.4, hy + 5.8);
        ctx.stroke();
        // 鼻頭與兩側鼻翼括號墨線
        RealisticJohnsonArt.ink(ctx, 1.25, '#3b2318');
        ctx.beginPath();
        ctx.moveTo(cx - 3.6, hy + 6.3);
        ctx.quadraticCurveTo(cx - 4.2, hy + 8.1, cx - 2.0, hy + 8.4);
        ctx.moveTo(cx - 1.2, hy + 8.5);
        ctx.quadraticCurveTo(cx, hy + 9.2, cx + 1.4, hy + 8.5);
        ctx.moveTo(cx + 2.2, hy + 8.4);
        ctx.quadraticCurveTo(cx + 4.2, hy + 8.0, cx + 3.5, hy + 6.2);
        ctx.stroke();

        // 4) 人中微影、自然厚實閉唇淡定微抿 ＋ 下唇下方標誌橫向凹影
        ctx.fillStyle = 'rgba(138, 78, 52, 0.18)';
        ctx.beginPath();
        ctx.ellipse(cx, hy + 10.6, 1.4, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();

        if (pose === 'facepalm') {
            RealisticJohnsonArt.ink(ctx, 1.5, '#2b1812');
            ctx.beginPath();
            ctx.moveTo(cx - 5.5, hy + 14.8);
            ctx.quadraticCurveTo(cx, hy + 13.0, cx + 5.5, hy + 14.8);
            ctx.stroke();
        } else {
            // 上唇微暗面
            ctx.fillStyle = 'rgba(176, 102, 84, 0.62)';
            ctx.beginPath();
            ctx.moveTo(cx - 6.8, hy + 13.5);
            ctx.quadraticCurveTo(cx - 2.5, hy + 11.7, cx, hy + 12.4);
            ctx.quadraticCurveTo(cx + 2.5, hy + 11.7, cx + 6.8, hy + 13.3);
            ctx.closePath();
            ctx.fill();
            // 下唇飽滿暖色面
            ctx.fillStyle = 'rgba(206, 132, 112, 0.55)';
            ctx.beginPath();
            ctx.moveTo(cx - 6.0, hy + 13.6);
            ctx.quadraticCurveTo(cx, hy + 16.8, cx + 6.0, hy + 13.5);
            ctx.closePath();
            ctx.fill();
            // 沉穩淡定閉唇墨線（右嘴角極微揚 0.4px，重現照片中淡定自信表情！）
            RealisticJohnsonArt.ink(ctx, 1.45, '#2a1712');
            ctx.beginPath();
            ctx.moveTo(cx - 7.1, hy + 13.5);
            ctx.quadraticCurveTo(cx - 2.2, hy + 13.9, cx, hy + 13.5);
            ctx.quadraticCurveTo(cx + 3.2, hy + 13.9, cx + 7.2, hy + 13.1);
            ctx.stroke();
        }
        // 下唇下方標誌性下巴凹槽橫影
        ctx.strokeStyle = 'rgba(92, 50, 34, 0.46)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(cx - 3.2, hy + 17.3);
        ctx.quadraticCurveTo(cx, hy + 18.0, cx + 3.2, hy + 17.3);
        ctx.stroke();

        // E. 靈魂特徵：蓬鬆厚重微捲黑炭短髮 ＋ 參差碎瀏海（完全告別卡通圓球捲髮，改為手繪尖尾層次髮束！）
        ctx.save();
        // 1) 頂部與兩鬢厚實蓬鬆黑髮主輪廓（耳上收窄、頭頂蓬鬆厚實、外緣帶細碎自然毛流鋸齒）
        const hairG = ctx.createLinearGradient(cx, hy - 36, cx, hy + 2);
        hairG.addColorStop(0.0, '#2a2e37');
        hairG.addColorStop(0.45, '#191c22');
        hairG.addColorStop(1.0, '#101217');
        ctx.fillStyle = hairG;
        RealisticJohnsonArt.ink(ctx, 1.85, '#0b0d12');

        ctx.beginPath();
        // 左鬢角尖尾（耳前收乾淨）
        ctx.moveTo(cx - 18.6, hy + 2.5);
        ctx.lineTo(cx - 20.5, hy - 6);
        ctx.lineTo(cx - 22.2, hy - 13);
        ctx.lineTo(cx - 20.8, hy - 16);
        ctx.lineTo(cx - 22.4, hy - 21);
        ctx.quadraticCurveTo(cx - 19, hy - 29, cx - 13, hy - 32.5);
        ctx.lineTo(cx - 11, hy - 34.5);
        ctx.quadraticCurveTo(cx - 4, hy - 37.2, cx + 1, hy - 36.5);
        ctx.lineTo(cx + 5, hy - 37.4);
        ctx.quadraticCurveTo(cx + 13, hy - 35.5, cx + 17.5, hy - 30.5);
        ctx.lineTo(cx + 21.5, hy - 24);
        ctx.lineTo(cx + 20.6, hy - 20);
        ctx.lineTo(cx + 22.2, hy - 14);
        ctx.lineTo(cx + 20.4, hy - 6);
        // 右鬢角尖尾 -> 接著往左畫出照片中標誌性的「參差厚碎前瀏海（蓋到濃眉上方）」！
        ctx.lineTo(cx + 18.6, hy + 2.5);
        ctx.lineTo(cx + 17.0, hy - 5.5);
        ctx.lineTo(cx + 14.5, hy - 4.2);
        ctx.lineTo(cx + 12.2, hy - 9.2);
        ctx.lineTo(cx + 9.4, hy - 4.6);
        ctx.lineTo(cx + 6.5, hy - 9.8);
        ctx.lineTo(cx + 3.4, hy - 4.8);
        ctx.lineTo(cx + 0.6, hy - 10.5);
        ctx.lineTo(cx - 2.4, hy - 4.7);
        ctx.lineTo(cx - 5.6, hy - 9.6);
        ctx.lineTo(cx - 8.8, hy - 4.9);
        ctx.lineTo(cx - 11.8, hy - 9.4);
        ctx.lineTo(cx - 14.6, hy - 4.6);
        ctx.lineTo(cx - 17.0, hy - 6.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 2) 髮頂蓬鬆微捲立體分束高光與手繪墨線紋理（表現照片中蓬鬆抓髮／微捲層次感）
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
        ctx.lineWidth = 1.25;
        const hairHighlights = [
            [cx - 13, hy - 26, cx - 8, hy - 17, cx - 10, hy - 11],
            [cx - 6, hy - 30, cx - 2, hy - 20, cx - 4, hy - 11],
            [cx + 2, hy - 31, cx + 5, hy - 21, cx + 3, hy - 11],
            [cx + 10, hy - 28, cx + 13, hy - 19, cx + 10, hy - 11],
            [cx - 16, hy - 20, cx - 14, hy - 13, cx - 15, hy - 8]
        ];
        hairHighlights.forEach(([x0, y0, cx1, cy1, x2, y2]) => {
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(cx1, cy1, x2, y2);
            ctx.stroke();
        });

        // 細黑髮絲分束流向線
        ctx.strokeStyle = '#090b0f';
        ctx.lineWidth = 1.0;
        [
            [cx - 9, hy - 28, cx - 12, hy - 15],
            [cx - 1, hy - 32, cx - 1, hy - 16],
            [cx + 7, hy - 30, cx + 9, hy - 15],
            [cx + 14, hy - 24, cx + 16, hy - 12]
        ].forEach(([x0, y0, x1, y1]) => {
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        });

        ctx.restore();
    }
}
