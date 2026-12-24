/**
 * ============================================================================
 * HIGH-REALISM 3D-PERSPECTIVE TAIPEI XIMENDING SCENE RENDERER (1080x1920)
 * ============================================================================
 * 以真實 3D 透視投影、台灣二丁掛磁磚／柏油碎石顆粒／紅灰透水磚材質與午後寫實光影，
 * 精準重現台北西門町兩大實景地標：
 *   1. bg-plaza：捷運西門站 6 號出口 × 6號彩虹 TAIPEI 地景 × 西門紅樓 × 漢中街巨幕轉角
 *   2. bg-play ：西門町徒步區核心（萬年商業大樓 × 電影街影城看板 × 玻璃帷幕旗艦店 × 紅灰透水磚大道）
 *
 * 構圖嚴格對齊遊戲角色舞台：地平線與店面騎樓底線位於 y = 486（邏輯高度 960 的 ~50.6%），
 * 下半部 y = 490..960 為完全淨空、具真實透視與材質顆粒的西門町廣場／徒步區鋪面。
 */
class XimendingArt {
    static rand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
    }

    // 建立可重複貼圖的柏油／石材微顆粒雜訊，讓地面與牆面具備真實攝影般的材質肌理
    static getGrainPattern(ctx, key = 'stone') {
        if (!XimendingArt._patterns) XimendingArt._patterns = {};
        if (XimendingArt._patterns[key]) return XimendingArt._patterns[key];
        const sz = 96;
        const c = document.createElement('canvas');
        c.width = sz;
        c.height = sz;
        const g = c.getContext('2d');
        const img = g.createImageData(sz, sz);
        const isAsphalt = key === 'asphalt';
        for (let i = 0; i < img.data.length; i += 4) {
            const idx = i / 4;
            const r1 = XimendingArt.rand(idx * 1.17 + (isAsphalt ? 91 : 13));
            const r2 = XimendingArt.rand(idx * 3.71 + 47);
            if (isAsphalt) {
                const bright = r1 > 0.84 ? 235 : (r1 < 0.25 ? 18 : 115 + r2 * 60);
                img.data[i] = bright;
                img.data[i + 1] = bright;
                img.data[i + 2] = bright + 4;
                img.data[i + 3] = r1 > 0.84 ? 46 : 34;
            } else {
                const v = r1 > 0.5 ? 245 : 25;
                img.data[i] = v;
                img.data[i + 1] = v - 4;
                img.data[i + 2] = v - 8;
                img.data[i + 3] = Math.floor(10 + r2 * 22);
            }
        }
        g.putImageData(img, 0, 0);
        const pat = ctx.createPattern(c, 'repeat');
        XimendingArt._patterns[key] = pat;
        return pat;
    }

    // 3D 針孔相機投影：世界座標 (X: 左右公尺, Y: 高度公尺, Z: 景深公尺) -> 邏輯畫布 (540x960)
    static makeCamera(vpX = 262, vpY = 482, focal = 430, camY = 1.65) {
        return (X, Y, Z) => {
            const zSafe = Math.max(0.8, Z);
            const scale = focal / zSafe;
            return {
                x: vpX + X * scale,
                y: vpY - (Y - camY) * scale,
                s: scale
            };
        };
    }

    static fillPoly(ctx, pts, fill, stroke = null, lw = 0.8) {
        if (!pts.length) return;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.closePath();
        if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
        }
        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = lw;
            ctx.stroke();
        }
    }

    // ========================================================================
    // 真實台北午後～傍晚微金晴空與層積雲、遠方城市天際線與水塔剪影
    // ========================================================================
    static drawTaipeiSkyAndSkyline(ctx, W, horizonY = 486, variant = 'plaza') {
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        if (variant === 'plaza') {
            sky.addColorStop(0.0, '#1e5799');
            sky.addColorStop(0.34, '#3d80bf');
            sky.addColorStop(0.68, '#87badf');
            sky.addColorStop(0.88, '#cfe1ec');
            sky.addColorStop(1.0, '#f3e3cb');
        } else {
            sky.addColorStop(0.0, '#1c4f8c');
            sky.addColorStop(0.38, '#3b7bb8');
            sky.addColorStop(0.72, '#86b7dc');
            sky.addColorStop(0.9, '#d6e3ec');
            sky.addColorStop(1.0, '#f4e1c4');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, horizonY + 8);

        // 午後暖陽高光暈（左上方斜射）
        const sunGlow = ctx.createRadialGradient(90, 95, 10, 90, 95, 320);
        sunGlow.addColorStop(0, 'rgba(255, 250, 230, 0.42)');
        sunGlow.addColorStop(0.45, 'rgba(255, 236, 195, 0.14)');
        sunGlow.addColorStop(1, 'rgba(255, 236, 195, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, W, horizonY);

        // 無黑框寫實積雲（多層柔邊球體疊合：冷灰藍雲底 + 暖象牙白受光頂）
        const paintCloudBank = (cx, cy, rx, ry, seed) => {
            ctx.save();
            for (let pass = 0; pass < 2; pass++) {
                for (let i = 0; i < 11; i++) {
                    const t = (i / 10) - 0.5;
                    const ox = t * rx * 1.7 + (XimendingArt.rand(seed + i * 3.1) - 0.5) * 22;
                    const arch = Math.cos(t * Math.PI) * ry;
                    const oy = (pass === 0 ? 7 : -3) - arch * 0.55 + (XimendingArt.rand(seed + i * 7.7) - 0.5) * 12;
                    const rad = (0.42 + Math.cos(t * Math.PI) * 0.45 + XimendingArt.rand(seed + i * 5.3) * 0.25) * ry;
                    const g = ctx.createRadialGradient(cx + ox - rad * 0.2, cy + oy - rad * 0.25, rad * 0.08, cx + ox, cy + oy, rad);
                    if (pass === 0) {
                        g.addColorStop(0, 'rgba(148, 176, 204, 0.44)');
                        g.addColorStop(1, 'rgba(148, 176, 204, 0)');
                    } else {
                        g.addColorStop(0, 'rgba(255, 252, 244, 0.78)');
                        g.addColorStop(0.55, 'rgba(248, 244, 235, 0.36)');
                        g.addColorStop(1, 'rgba(255, 252, 244, 0)');
                    }
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            ctx.restore();
        };
        paintCloudBank(130, 86, 95, 36, 11);
        paintCloudBank(385, 74, 110, 38, 29);
        paintCloudBank(256, 152, 75, 24, 47);

        // 遠景中華路／台北車站方向高樓層次（空氣透視 + 台灣屋頂不鏽鋼水塔細節）
        const towers = [
            { x: 138, y: 262, w: 38, h: 226, c1: '#9db4c9', c2: '#c9d7e3', tank: true },
            { x: 172, y: 224, w: 46, h: 264, c1: '#8ea7bf', c2: '#bfd0df', tank: false },
            { x: 214, y: 196, w: 54, h: 292, c1: '#839eb8', c2: '#b8cadb', spire: true },
            { x: 264, y: 244, w: 44, h: 244, c1: '#97afc5', c2: '#c5d4e2', tank: true },
            { x: 304, y: 278, w: 42, h: 210, c1: '#a5bacd', c2: '#cfdde8', tank: false }
        ];
        towers.forEach((b) => {
            const g = ctx.createLinearGradient(b.x, b.y, b.x, horizonY);
            g.addColorStop(0, b.c1);
            g.addColorStop(1, b.c2);
            ctx.fillStyle = g;
            ctx.fillRect(b.x, b.y, b.w, b.h);
            // 側面受光高光邊
            ctx.fillStyle = 'rgba(255, 250, 240, 0.25)';
            ctx.fillRect(b.x, b.y, 5, b.h);
            // 細密水平玻璃帷幕窗帶
            ctx.fillStyle = 'rgba(45, 72, 102, 0.18)';
            for (let wy = b.y + 8; wy < horizonY - 20; wy += 6.5) {
                ctx.fillRect(b.x + 4, wy, b.w - 8, 2.5);
            }
            if (b.tank) {
                ctx.fillStyle = '#8b9eb0';
                ctx.fillRect(b.x + 9, b.y - 7, 7, 7);
                ctx.fillRect(b.x + 19, b.y - 6, 6, 6);
            }
            if (b.spire) {
                ctx.fillStyle = '#7b95ae';
                ctx.fillRect(b.x + 10, b.y - 10, b.w - 20, 10);
                ctx.strokeStyle = 'rgba(110, 135, 160, 0.65)';
                ctx.lineWidth = 1.2;
                ctx.beginPath();
                ctx.moveTo(b.x + b.w / 2, b.y - 10);
                ctx.lineTo(b.x + b.w / 2, b.y - 30);
                ctx.stroke();
            }
        });

        // 城市地平線空氣薄霧，讓遠景自然退後、凸顯中景西門町建築
        const haze = ctx.createLinearGradient(0, horizonY - 120, 0, horizonY + 6);
        haze.addColorStop(0, 'rgba(243, 230, 212, 0)');
        haze.addColorStop(1, 'rgba(245, 233, 214, 0.52)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, horizonY - 120, W, 126);
    }

    // ========================================================================
    // 3D 透視台灣街屋立面繪製器（含二丁掛磁磚、鋁窗玻璃反光、分離式冷氣機、深邃騎樓）
    // side: 'left' (位於街道左側 X < 0) | 'right' (位於街道右側 X > 0)
    // ========================================================================
    static draw3DStreetBuilding(ctx, cam, cfg) {
        const { side, xEdge, z0, z1, height, floors, wallLight, wallShade, arcadeH = 4.2, shopColor = '#f59e0b', shopTitle = '', seed = 1 } = cfg;
        const isLeft = side === 'left';
        const xInner = xEdge;
        const xReturn = isLeft ? xEdge - 5.5 : xEdge + 5.5;

        // 1. 面向街道的透視主立面 (z0..z1, y: arcadeH..height)
        const fBL = cam(xInner, arcadeH, z0);
        const fBR = cam(xInner, arcadeH, z1);
        const fTR = cam(xInner, height, z1);
        const fTL = cam(xInner, height, z0);

        const wallGrad = ctx.createLinearGradient(fTL.x, fTL.y, fBR.x, fBR.y);
        wallGrad.addColorStop(0, isLeft ? wallShade : wallLight);
        wallGrad.addColorStop(1, isLeft ? wallLight : wallShade);
        XimendingArt.fillPoly(ctx, [fBL, fBR, fTR, fTL], wallGrad, 'rgba(30,41,59,0.45)', 0.9);

        // 面向鏡頭的正立面切面（讓每棟樓有真實建築厚度而非薄紙片）
        const rBL = cam(xReturn, 0, z0);
        const rBM = cam(xInner, 0, z0);
        const rTM = cam(xInner, height, z0);
        const rTL = cam(xReturn, height, z0);
        XimendingArt.fillPoly(ctx, [rBL, rBM, rTM, rTL], isLeft ? wallLight : wallShade, 'rgba(30,41,59,0.5)', 0.9);

        // 台灣街屋水平樓層線與二丁掛磁磚細紋
        const floorH = (height - arcadeH) / floors;
        for (let fl = 0; fl <= floors; fl++) {
            const fy = arcadeH + fl * floorH;
            const p0 = cam(xInner, fy, z0);
            const p1 = cam(xInner, fy, z1);
            ctx.strokeStyle = 'rgba(30, 41, 59, 0.28)';
            ctx.lineWidth = 0.9;
            ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();

            // 樓層窗戶列 + 冷氣室外機
            if (fl < floors) {
                const winB = fy + floorH * 0.22;
                const winT = fy + floorH * 0.78;
                const bays = Math.max(2, Math.round((z1 - z0) / 3.4));
                const dz = (z1 - z0) / bays;
                for (let b = 0; b < bays; b++) {
                    const wz0 = z0 + b * dz + dz * 0.14;
                    const wz1 = z0 + (b + 1) * dz - dz * 0.14;
                    const w0 = cam(xInner, winB, wz0);
                    const w1 = cam(xInner, winB, wz1);
                    const w2 = cam(xInner, winT, wz1);
                    const w3 = cam(xInner, winT, wz0);
                    const wg = ctx.createLinearGradient(w0.x, w3.y, w0.x, w0.y);
                    const lit = XimendingArt.rand(seed + fl * 17 + b * 7) > 0.55;
                    wg.addColorStop(0, lit ? '#5b7e9e' : '#2d465e');
                    wg.addColorStop(0.6, lit ? '#9ac0de' : '#4a6b88');
                    wg.addColorStop(1, lit ? '#fde68a' : '#263849');
                    XimendingArt.fillPoly(ctx, [w0, w1, w2, w3], wg, 'rgba(15,23,42,0.65)', 0.7);

                    // 分離式冷氣室外機（台灣街景靈魂細節！）
                    if ((fl + b) % 2 === 0 && z0 < 34) {
                        const acp = cam(xInner, winB - 0.15, wz1 - 0.1);
                        const acW = Math.max(2.5, 5.5 * (acp.s / 24));
                        const acH = acW * 0.72;
                        ctx.fillStyle = '#d6d3cb';
                        ctx.fillRect(acp.x - acW / 2, acp.y - acH / 2, acW, acH);
                        ctx.strokeStyle = 'rgba(30,41,59,0.6)';
                        ctx.lineWidth = 0.6;
                        ctx.strokeRect(acp.x - acW / 2, acp.y - acH / 2, acW, acH);
                        ctx.fillStyle = '#475569';
                        ctx.beginPath();
                        ctx.arc(acp.x - acW * 0.12, acp.y, acH * 0.32, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }

        // 2. 一樓深邃台灣騎樓（暗部縱深 + 發光店面 + 騎樓方柱）
        const aBL = cam(xInner, 0, z0);
        const aBR = cam(xInner, 0, z1);
        const aTR = cam(xInner, arcadeH, z1);
        const aTL = cam(xInner, arcadeH, z0);
        XimendingArt.fillPoly(ctx, [aBL, aBR, aTR, aTL], '#17202c');

        // 騎樓內退店面暖光櫥窗
        const sBL = cam(isLeft ? xInner - 1.3 : xInner + 1.3, 0.15, z0 + 0.5);
        const sBR = cam(isLeft ? xInner - 1.3 : xInner + 1.3, 0.15, z1 - 0.4);
        const sTR = cam(isLeft ? xInner - 1.3 : xInner + 1.3, arcadeH * 0.76, z1 - 0.4);
        const sTL = cam(isLeft ? xInner - 1.3 : xInner + 1.3, arcadeH * 0.76, z0 + 0.5);
        const sg = ctx.createLinearGradient(0, sTL.y, 0, sBL.y);
        sg.addColorStop(0, shopColor);
        sg.addColorStop(0.35, '#fff7ed');
        sg.addColorStop(1, '#fed7aa');
        XimendingArt.fillPoly(ctx, [sBL, sBR, sTR, sTL], sg, 'rgba(15,23,42,0.5)', 0.7);

        // 騎樓柱子
        [z0 + 0.35, (z0 + z1) * 0.5, z1 - 0.35].forEach((pz) => {
            const pB = cam(xInner, 0, pz);
            const pT = cam(xInner, arcadeH, pz);
            const pw = Math.max(2.2, (pB.s / 20) * 4.5);
            ctx.fillStyle = isLeft ? '#aeb6bf' : '#cfd6dd';
            ctx.fillRect(pB.x - pw / 2, pT.y, pw, pB.y - pT.y);
            ctx.strokeStyle = 'rgba(15,23,42,0.5)';
            ctx.lineWidth = 0.7;
            ctx.strokeRect(pB.x - pw / 2, pT.y, pw, pB.y - pT.y);
        });

        // 騎樓楣樑橫招
        if (shopTitle) {
            const b0 = cam(xInner, arcadeH * 0.76, z0 + 0.15);
            const b1 = cam(xInner, arcadeH * 0.76, z1 - 0.15);
            const b2 = cam(xInner, arcadeH * 0.98, z1 - 0.15);
            const b3 = cam(xInner, arcadeH * 0.98, z0 + 0.15);
            XimendingArt.fillPoly(ctx, [b0, b1, b2, b3], shopColor, '#0f172a', 0.9);
        }
    }

    // ========================================================================
    // 3D 突出式台灣鐵架直立燈箱招牌（含金屬側厚、鐵架橫桿、燈箱發光字）
    // ========================================================================
    static drawProjectingSign(ctx, cam, opts) {
        const { side, xWall, z, yBot, yTop, protrude = 1.65, bg, border = '#ffffff', text, textColor = '#ffffff', subColor = null } = opts;
        const isLeft = side === 'left';
        const xOut = isLeft ? xWall + protrude : xWall - protrude;

        const wB = cam(xWall, yBot, z);
        const wT = cam(xWall, yTop, z);
        const oT = cam(xOut, yTop, z);
        const oB = cam(xOut, yBot, z);

        const wpx = Math.abs(oB.x - wB.x);
        const hpx = Math.abs(wB.y - wT.y);
        if (wpx < 5 || hpx < 10) return;

        // 鐵架支撐橫桿
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = Math.max(1, wpx * 0.08);
        [0.18, 0.82].forEach((t) => {
            const wy = wT.y + (wB.y - wT.y) * t;
            ctx.beginPath();
            ctx.moveTo(wB.x, wy);
            ctx.lineTo(oB.x, wy);
            ctx.stroke();
        });

        const leftX = Math.min(wB.x, oB.x) + (isLeft ? wpx * 0.12 : 0);
        const signW = wpx * 0.88;
        const topY = Math.min(wT.y, oT.y);

        // 3D 燈箱側面金屬厚度
        const depthPx = Math.max(2, signW * 0.16);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(isLeft ? leftX - depthPx : leftX + signW, topY + 1, depthPx, hpx);

        // 柔和霓虹外發光
        ctx.save();
        ctx.shadowColor = bg;
        ctx.shadowBlur = Math.min(12, signW * 0.45);
        ctx.fillStyle = bg;
        ctx.fillRect(leftX, topY, signW, hpx);
        ctx.restore();

        // 燈箱壓克力微高光與邊框
        const sheen = ctx.createLinearGradient(leftX, topY, leftX + signW, topY);
        sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.04)');
        sheen.addColorStop(1, 'rgba(0,0,0,0.16)');
        ctx.fillStyle = sheen;
        ctx.fillRect(leftX, topY, signW, hpx);

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(leftX, topY, signW, hpx);
        ctx.strokeStyle = border;
        ctx.lineWidth = 0.8;
        if (signW > 8) ctx.strokeRect(leftX + 1.8, topY + 1.8, signW - 3.6, hpx - 3.6);

        if (text && signW >= 10) {
            const chars = Array.from(text);
            const fontSize = Math.max(6.5, Math.min(signW * 0.66, (hpx * 0.82) / chars.length));
            ctx.fillStyle = textColor;
            ctx.font = `900 ${fontSize.toFixed(1)}px ${FONT_SERIF}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const step = (hpx - 4) / chars.length;
            chars.forEach((ch, i) => {
                if (subColor && i >= chars.length - 1) ctx.fillStyle = subColor;
                ctx.fillText(ch, leftX + signW / 2, topY + 2 + step * (i + 0.5));
            });
        }
    }

    // ========================================================================
    // 遠景街道深處真實逛街人潮剪影（位於地平線 y = 468..490 處，營造西門町萬人空巷縱深）
    // ========================================================================
    static drawDistantCrowd(ctx, minX, maxX, groundY = 487, count = 26, seed = 10) {
        const palette = ['#1e293b', '#334155', '#7f1d1d', '#1e3a8a', '#f8fafc', '#d97706', '#475569', '#be185d'];
        for (let i = 0; i < count; i++) {
            const t = i / Math.max(1, count - 1);
            const px = minX + t * (maxX - minX) + (XimendingArt.rand(seed + i * 3.7) - 0.5) * 9;
            const depthScale = 0.62 + XimendingArt.rand(seed + i * 9.1) * 0.52;
            const h = 15 * depthScale;
            const w = 5.4 * depthScale;
            const py = groundY + (depthScale - 0.8) * 4;

            ctx.save();
            ctx.globalAlpha = 0.68 + depthScale * 0.2;
            // 地面微影
            ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
            ctx.beginPath(); ctx.ellipse(px, py, w * 0.8, 1.4, 0, 0, Math.PI * 2); ctx.fill();
            // 腿
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(px - w * 0.36, py - h * 0.44, w * 0.28, h * 0.44);
            ctx.fillRect(px + w * 0.08, py - h * 0.44, w * 0.28, h * 0.44);
            // 上衣
            ctx.fillStyle = palette[i % palette.length];
            ctx.beginPath();
            ctx.roundRect(px - w * 0.5, py - h * 0.84, w, h * 0.44, 1.5);
            ctx.fill();
            // 頭
            ctx.fillStyle = '#27272a';
            ctx.beginPath();
            ctx.arc(px, py - h * 0.94, w * 0.33, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // 寫實多層次台灣樟樹（無卡通粗黑邊）
    static drawRealisticCamphorTree(ctx, tx, baseY, scale = 1, seed = 1) {
        ctx.save();
        // 樹幹與分枝
        const tg = ctx.createLinearGradient(tx - 8 * scale, 0, tx + 8 * scale, 0);
        tg.addColorStop(0, '#4a3b2c');
        tg.addColorStop(0.4, '#6b5642');
        tg.addColorStop(1, '#2f251c');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(tx - 5.5 * scale, baseY);
        ctx.quadraticCurveTo(tx - 4 * scale, baseY - 38 * scale, tx - 4.5 * scale, baseY - 68 * scale);
        ctx.lineTo(tx + 4.5 * scale, baseY - 68 * scale);
        ctx.quadraticCurveTo(tx + 4 * scale, baseY - 38 * scale, tx + 6.5 * scale, baseY);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#3d3024';
        ctx.lineWidth = 2.6 * scale;
        ctx.beginPath();
        ctx.moveTo(tx, baseY - 62 * scale); ctx.lineTo(tx - 22 * scale, baseY - 84 * scale);
        ctx.moveTo(tx, baseY - 64 * scale); ctx.lineTo(tx + 20 * scale, baseY - 86 * scale);
        ctx.stroke();

        // 細密多層樟樹葉簇（深墨綠背光 → 橄欖翠綠 → 暖陽嫩綠）
        const layers = [
            { col: '#183a28', dy: -82, spreadX: 42, spreadY: 24, n: 18, r: 12 },
            { col: '#245438', dy: -88, spreadX: 44, spreadY: 26, n: 22, r: 11 },
            { col: '#35734b', dy: -94, spreadX: 40, spreadY: 24, n: 20, r: 9.5 },
            { col: '#5a9a62', dy: -100, spreadX: 34, spreadY: 18, n: 14, r: 7.5 },
            { col: '#8bc379', dy: -105, spreadX: 26, spreadY: 13, n: 9, r: 5.5 }
        ];
        layers.forEach((L, li) => {
            ctx.fillStyle = L.col;
            for (let i = 0; i < L.n; i++) {
                const a = XimendingArt.rand(seed + li * 31 + i * 7.3) * Math.PI * 2;
                const d = Math.sqrt(XimendingArt.rand(seed + li * 19 + i * 11.1));
                const lx = tx + Math.cos(a) * d * L.spreadX * scale + (li >= 3 ? -5 * scale : 0);
                const ly = baseY + (L.dy + Math.sin(a) * d * L.spreadY) * scale;
                const lr = L.r * (0.7 + XimendingArt.rand(seed + i * 5.9) * 0.55) * scale;
                ctx.beginPath();
                ctx.arc(lx, ly, lr, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        ctx.restore();
    }

    // ========================================================================
    // 地標 1：西門紅樓（1908 辰野式八角樓古蹟：三面八角透視紅磚牆＋白石橫飾帶＋山牆老虎窗＋八角塔樓）
    // ========================================================================
    static drawXimenRedHouse(ctx, ox, baseY, s = 1) {
        ctx.save();
        ctx.translate(ox, baseY);
        ctx.scale(s, s);

        const hWall = 132;
        // 八角樓三個可見立面（左斜面 x:-68..-32、正立面 x:-32..36、右斜面 x:36..72）
        const faces = [
            { x0: -68, x1: -32, topSkew0: 5, topSkew1: 0, brick: '#9c3e2d', mortar: 'rgba(245,235,222,0.22)' },
            { x0: -32, x1: 36, topSkew0: 0, topSkew1: 0, brick: '#b24b37', mortar: 'rgba(245,235,222,0.28)' },
            { x0: 36, x1: 72, topSkew0: 0, topSkew1: 6, brick: '#7c2f22', mortar: 'rgba(220,205,190,0.18)' }
        ];

        // 1. 八角灰瓦斜屋頂與中央八角小塔樓 (Cupola)
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(-74, -hWall + 4);
        ctx.lineTo(-24, -hWall - 34);
        ctx.lineTo(28, -hWall - 34);
        ctx.lineTo(78, -hWall + 5);
        ctx.closePath();
        ctx.fill();
        // 屋頂受光左坡面與瓦楞線
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(-74, -hWall + 4);
        ctx.lineTo(-24, -hWall - 34);
        ctx.lineTo(2, -hWall - 34);
        ctx.lineTo(-32, -hWall);
        ctx.closePath();
        ctx.fill();
        // 中央八角紅磚小塔樓
        ctx.fillStyle = '#a34130';
        ctx.fillRect(-20, -hWall - 52, 42, 20);
        ctx.fillStyle = '#efeae0';
        ctx.fillRect(-21, -hWall - 44, 44, 2.5);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(-24, -hWall - 52);
        ctx.lineTo(1, -hWall - 68);
        ctx.lineTo(26, -hWall - 52);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(1, -hWall - 68); ctx.lineTo(1, -hWall - 79); ctx.stroke();

        // 2. 三面八角紅磚牆體 + 細密紅磚橫縫 + 辰野式白色水平飾帶
        faces.forEach((f, fi) => {
            const pts = [
                { x: f.x0, y: 0 },
                { x: f.x1, y: 0 },
                { x: f.x1, y: -hWall + f.topSkew1 },
                { x: f.x0, y: -hWall + f.topSkew0 }
            ];
            XimendingArt.fillPoly(ctx, pts, f.brick, 'rgba(30,20,18,0.45)', 0.9);

            // 細紅磚紋
            ctx.strokeStyle = f.mortar;
            ctx.lineWidth = 0.55;
            for (let by = -8; by > -hWall + 6; by -= 4.2) {
                ctx.beginPath();
                ctx.moveTo(f.x0 + 1, by);
                ctx.lineTo(f.x1 - 1, by);
                ctx.stroke();
            }

            // 辰野式招牌白灰橫帶 (Tatsuno white stone bands)
            [-18, -42, -68, -96, -118].forEach((by) => {
                ctx.fillStyle = fi === 2 ? '#cfc8bc' : '#f2ede2';
                ctx.fillRect(f.x0, by, f.x1 - f.x0, 3.6);
            });
        });

        // 3. 正立面三角形古典山牆 (Pediment Gable) 與圓拱古蹟窗／正門門廊
        ctx.fillStyle = '#b54d38';
        ctx.strokeStyle = '#f2ede2';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-30, -hWall);
        ctx.lineTo(2, -hWall - 24);
        ctx.lineTo(34, -hWall);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 山牆圓形牛眼窗
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(2, -hWall - 10, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f2ede2'; ctx.lineWidth = 1.6; ctx.stroke();

        // 二樓拱窗列（正立面 3 扇 + 左右斜面各 1 扇）
        const drawArchWin = (wx, wy, ww, wh) => {
            ctx.fillStyle = '#f2ede2';
            ctx.beginPath();
            ctx.arc(wx, wy - wh + ww / 2, ww / 2 + 1.6, Math.PI, 0);
            ctx.lineTo(wx + ww / 2 + 1.6, wy);
            ctx.lineTo(wx - ww / 2 - 1.6, wy);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#263241';
            ctx.beginPath();
            ctx.arc(wx, wy - wh + ww / 2, ww / 2, Math.PI, 0);
            ctx.lineTo(wx + ww / 2, wy);
            ctx.lineTo(wx - ww / 2, wy);
            ctx.closePath();
            ctx.fill();
            // 白色窗格十字線
            ctx.strokeStyle = 'rgba(242,237,226,0.65)';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(wx, wy - wh); ctx.lineTo(wx, wy);
            ctx.moveTo(wx - ww / 2, wy - wh * 0.52); ctx.lineTo(wx + ww / 2, wy - wh * 0.52);
            ctx.stroke();
        };
        [-17, 2, 21].forEach((wx) => drawArchWin(wx, -68, 10, 28));
        drawArchWin(-50, -67, 8, 25);
        drawArchWin(53, -67, 8, 25);

        // 一樓紅樓正門三角形門楣與暖光入口
        ctx.fillStyle = '#8c3525';
        ctx.fillRect(-20, -44, 44, 44);
        ctx.strokeStyle = '#f2ede2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-23, -44); ctx.lineTo(2, -56); ctx.lineTo(27, -44);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        const doorGlow = ctx.createLinearGradient(0, -38, 0, 0);
        doorGlow.addColorStop(0, '#fbbf24');
        doorGlow.addColorStop(1, '#78350f');
        ctx.fillStyle = doorGlow;
        ctx.fillRect(-11, -36, 26, 36);

        ctx.restore();
    }

    // 成都路遠景台灣黃色計程車與台北綠底雙語路牌「成都路 Chengdu Rd. / 漢中街 Hanzhong St.」
    static drawChengduRoadDetails(ctx) {
        // 遠景黃色計程車（成都路上等紅燈）
        ctx.save();
        const tx = 36, ty = 487;
        ctx.fillStyle = 'rgba(15,23,42,0.32)';
        ctx.beginPath(); ctx.ellipse(tx, ty + 1, 22, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        // 車身
        const cg = ctx.createLinearGradient(0, ty - 16, 0, ty);
        cg.addColorStop(0, '#fbbf24');
        cg.addColorStop(0.55, '#f59e0b');
        cg.addColorStop(1, '#b45309');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.roundRect(tx - 20, ty - 11, 40, 9.5, 2.5);
        ctx.fill();
        // 車頂與擋風玻璃
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.moveTo(tx - 13, ty - 11);
        ctx.lineTo(tx - 8, ty - 18);
        ctx.lineTo(tx + 9, ty - 18);
        ctx.lineTo(tx + 15, ty - 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(tx - 11, ty - 11.5);
        ctx.lineTo(tx - 7, ty - 16.8);
        ctx.lineTo(tx + 7.5, ty - 16.8);
        ctx.lineTo(tx + 12.5, ty - 11.5);
        ctx.closePath();
        ctx.fill();
        // TAXI 車頂燈 + 車頭燈 + 輪胎
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(tx - 3.5, ty - 20.5, 7, 2.5);
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 0.6;
        ctx.strokeRect(tx - 3.5, ty - 20.5, 7, 2.5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(tx + 16, ty - 8.5, 3.5, 3);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(tx - 19.5, ty - 8.5, 2.5, 3);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(tx - 11, ty - 1.5, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(tx + 11, ty - 1.5, 3.5, 0, Math.PI * 2); ctx.fill();

        // 台北市標準綠底白字路名牌與行人號誌桿
        const px = 78;
        ctx.fillStyle = '#475569';
        ctx.fillRect(px - 1.4, 344, 2.8, 145);
        // 綠底路牌 1：成都路
        ctx.fillStyle = '#065f46';
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 0.9;
        ctx.fillRect(px - 44, 354, 43, 13);
        ctx.strokeRect(px - 44, 354, 43, 13);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 6.5px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('成都路二段', px - 22.5, 361);
        ctx.font = `700 4.2px ${FONT_NUM}`;
        ctx.fillText('Chengdu Rd.', px - 22.5, 365.5);
        // 綠底路牌 2：漢中街
        ctx.fillStyle = '#065f46';
        ctx.fillRect(px + 1, 358, 41, 13);
        ctx.strokeRect(px + 1, 358, 41, 13);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 6.5px ${FONT_SERIF}`;
        ctx.fillText('漢中街', px + 21.5, 365);
        ctx.font = `700 4.2px ${FONT_NUM}`;
        ctx.fillText('Hanzhong St.', px + 21.5, 369.5);

        // 小綠人行人專用號誌箱
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px - 5, 398, 10, 19);
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath(); ctx.arc(px, 403, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(px, 412, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    // ========================================================================
    // 地標 2：捷運西門站 6 號出口（真實斜切深灰鋼構 × 半透明強化玻璃雨庇亭）
    // ========================================================================
    static drawXimenExit6(ctx) {
        ctx.save();
        // 6號出口坐落於廣場左中側 (x: 84..234, base y: 492)
        const baseY = 492;

        // 1. 後方斜降玻璃側牆（透視往左後方收斂）
        const sideGlass = [
            { x: 82, y: 368 },
            { x: 112, y: 322 },
            { x: 112, y: baseY - 2 },
            { x: 82, y: baseY - 6 }
        ];
        const sg = ctx.createLinearGradient(82, 322, 112, baseY);
        sg.addColorStop(0, 'rgba(125, 168, 196, 0.78)');
        sg.addColorStop(1, 'rgba(51, 75, 96, 0.88)');
        XimendingArt.fillPoly(ctx, sideGlass, sg, '#1e293b', 1.6);
        // 側牆花崗岩矮基座
        XimendingArt.fillPoly(ctx, [
            { x: 80, y: baseY - 38 },
            { x: 112, y: baseY - 36 },
            { x: 112, y: baseY - 1 },
            { x: 80, y: baseY - 4 }
        ], '#949ca6', '#334155', 1.1);

        // 2. 6號出口招牌斜切鋼構立體屋頂（前高後低、帶桁架肋骨）
        XimendingArt.fillPoly(ctx, [
            { x: 76, y: 364 },
            { x: 108, y: 306 },
            { x: 240, y: 312 },
            { x: 204, y: 366 }
        ], 'rgba(148, 197, 226, 0.55)', '#1e293b', 1.8);
        // 屋頂鋼構斜樑肋線
        ctx.strokeStyle = '#263344';
        ctx.lineWidth = 1.6;
        for (let i = 1; i <= 4; i++) {
            const t = i / 5;
            ctx.beginPath();
            ctx.moveTo(76 + t * 128, 364 + t * 2);
            ctx.lineTo(108 + t * 132, 306 + t * 6);
            ctx.stroke();
        }
        // 前緣厚重深灰工字鋼挑簷
        XimendingArt.fillPoly(ctx, [
            { x: 104, y: 302 },
            { x: 244, y: 308 },
            { x: 242, y: 320 },
            { x: 106, y: 315 }
        ], '#1f2937', '#0f172a', 1.4);

        // 3. 出口正面開口內部（深邃地下樓梯、暖白吸頂燈、不鏽鋼扶手、站內藍綠燈箱）
        const openL = 112, openR = 234, openTop = 352;
        const intGrad = ctx.createLinearGradient(0, openTop, 0, baseY);
        intGrad.addColorStop(0, '#334155');
        intGrad.addColorStop(0.32, '#1e293b');
        intGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = intGrad;
        ctx.fillRect(openL, openTop, openR - openL, baseY - openTop);

        // 站內天花板嵌入式暖白日光燈帶
        ctx.fillStyle = 'rgba(254, 249, 195, 0.78)';
        [132, 172, 208].forEach((lx) => {
            ctx.fillRect(lx - 9, openTop + 5, 18, 3.5);
        });
        // 站內捷運路網資訊發光燈箱
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(openL + 10, openTop + 26, 22, 34);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(openL + 10, openTop + 26, 22, 6);

        // 地下階梯水平透視紋與中央／兩側不鏽鋼扶手
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        for (let sy = baseY - 4; sy > baseY - 56; sy -= 5.5) {
            ctx.beginPath(); ctx.moveTo(openL + 8, sy); ctx.lineTo(openR - 8, sy); ctx.stroke();
        }
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.0;
        [openL + 12, (openL + openR) / 2, openR - 12].forEach((hx) => {
            ctx.beginPath();
            ctx.moveTo(hx, baseY - 2);
            ctx.lineTo(hx, baseY - 28);
            ctx.lineTo(hx + (hx < 170 ? 6 : -4), baseY - 54);
            ctx.stroke();
        });

        // 左右深灰鋼構門柱
        ctx.fillStyle = '#273446';
        ctx.fillRect(openL - 4, 314, 9, baseY - 314);
        ctx.fillRect(openR - 5, 318, 9, baseY - 318);

        // 4. 台北捷運官方標準深藍門楣標牌「BL11 G12 捷運西門站 Ximen Station | 6」
        const signY = 316, signH = 36;
        const sgSign = ctx.createLinearGradient(openL, signY, openR, signY + signH);
        sgSign.addColorStop(0, '#0a3966');
        sgSign.addColorStop(1, '#0e4c84');
        ctx.fillStyle = sgSign;
        ctx.fillRect(openL + 3, signY, openR - openL - 6, signH);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.strokeRect(openL + 3, signY, openR - openL - 6, signH);
        // 底部板南線藍＋松山新店線綠雙色識別細條！
        ctx.fillStyle = '#0070bd';
        ctx.fillRect(openL + 4, signY + signH - 3.5, (openR - openL - 8) * 0.5, 3);
        ctx.fillStyle = '#008659';
        ctx.fillRect(openL + 4 + (openR - openL - 8) * 0.5, signY + signH - 3.5, (openR - openL - 8) * 0.5, 3);

        // 板南線 BL + 松山新店線 G 雙路線小徽章
        ctx.fillStyle = '#0070bd';
        ctx.fillRect(openL + 8, signY + 6, 14, 10);
        ctx.fillStyle = '#008659';
        ctx.fillRect(openL + 8, signY + 18, 14, 10);
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 5.5px ${FONT_NUM}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BL11', openL + 15, signY + 11);
        ctx.fillText('G12', openL + 15, signY + 23);

        // 站名文字
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 11.5px ${FONT_SERIF}`;
        ctx.textAlign = 'left';
        ctx.fillText('捷運西門站', openL + 26, signY + 12.5);
        ctx.fillStyle = '#bae6fd';
        ctx.font = `700 7.2px ${FONT_NUM}`;
        ctx.fillText('Ximen Station · Exit 6', openL + 26, signY + 24.5);

        // 右側醒目黃底黑字「6」出口方塊
        ctx.fillStyle = '#facc15';
        ctx.fillRect(openR - 30, signY + 5, 22, 24);
        ctx.fillStyle = '#0f172a';
        ctx.font = `900 16px ${FONT_NUM}`;
        ctx.textAlign = 'center';
        ctx.fillText('6', openR - 19, signY + 18);

        // 6號出口旁台北市街區導覽地圖立牌＋行人徒步區告示牌
        const mx = openR + 10;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(mx, baseY - 56, 16, 56);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(mx, baseY - 56, 16, 56);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(mx + 1.5, baseY - 54, 13, 8);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(mx + 1.5, baseY - 44, 13, 24);
        // 徒步區時段交通標誌桿
        const sx = openR + 34;
        ctx.fillStyle = '#64748b';
        ctx.fillRect(sx - 1, baseY - 68, 2, 68);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx - 7, baseY - 76, 14, 18);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(sx - 7, baseY - 76, 14, 18);
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath(); ctx.arc(sx, baseY - 69, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = `900 4px ${FONT_SERIF}`;
        ctx.fillText('徒步區', sx, baseY - 61);

        // 出口底部與地面接觸環境光遮蔽 (AO)
        const ao = ctx.createLinearGradient(0, baseY - 3, 0, baseY + 6);
        ao.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
        ao.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = ao;
        ctx.fillRect(78, baseY - 2, 184, 8);

        ctx.restore();
    }

    // ========================================================================
    // 地標 3：漢中街 × 成都路 弧形巨幕轉角商業大樓（曲面 3D LED 電視牆＋一樓藥妝炸雞騎樓）
    // ========================================================================
    static drawHanzhongCornerBuilding(ctx, W) {
        ctx.save();
        const bx = 354, bw = W - bx + 4, topY = 58, baseY = 490;

        // 1. 弧形轉角二丁掛磁磚大樓主體（左圓角轉折受光 → 右側微陰影，呈現立體圓弧轉角感！）
        const wallG = ctx.createLinearGradient(bx, 0, W, 0);
        wallG.addColorStop(0.0, '#c8c2b8');
        wallG.addColorStop(0.16, '#ebe6dc');
        wallG.addColorStop(0.55, '#ded8cc');
        wallG.addColorStop(1.0, '#b9b2a6');
        ctx.fillStyle = wallG;
        ctx.beginPath();
        ctx.moveTo(bx, baseY);
        ctx.lineTo(bx, topY + 16);
        ctx.quadraticCurveTo(bx, topY, bx + 18, topY);
        ctx.lineTo(W, topY - 10);
        ctx.lineTo(W, baseY);
        ctx.closePath();
        ctx.fill();

        // 細膩二丁掛磁磚橫縱縫
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.14)';
        ctx.lineWidth = 0.6;
        for (let y = topY + 14; y < 390; y += 8) {
            ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(W, y - 3); ctx.stroke();
        }
        for (let x = bx + 14; x < W; x += 18) {
            ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x, 392); ctx.stroke();
        }

        // 屋頂女兒牆與基地台天線
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(bx + 12, topY - 5, bw - 12, 6);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.1;
        [bx + 42, bx + 112, bx + 158].forEach((ax) => {
            ctx.beginPath(); ctx.moveTo(ax, topY - 5); ctx.lineTo(ax, topY - 22); ctx.stroke();
            ctx.fillRect(ax - 2, topY - 19, 4, 8);
        });

        // 2. 轉角大樓中段鋁框玻璃帶窗 (y: 278..374)
        [280, 316, 350].forEach((wy, idx) => {
            const wg = ctx.createLinearGradient(bx + 8, wy, W, wy + 26);
            wg.addColorStop(0, '#334e68');
            wg.addColorStop(0.35, '#7aa5c7');
            wg.addColorStop(0.7, '#3e5f7c');
            wg.addColorStop(1, '#243b53');
            ctx.fillStyle = wg;
            ctx.fillRect(bx + 8, wy, bw - 14, 26);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.1;
            ctx.strokeRect(bx + 8, wy, bw - 14, 26);
            for (let mx = bx + 28; mx < W; mx += 22) {
                ctx.beginPath(); ctx.moveTo(mx, wy); ctx.lineTo(mx, wy + 26); ctx.stroke();
            }
            if (idx === 1) {
                ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
                ctx.font = `900 8.8px ${FONT_SERIF}`;
                ctx.textAlign = 'center';
                ctx.fillText('時尚沙龍 · 麻辣鍋 · 拍貼 2F', bx + bw * 0.5, wy + 16);
            }
        });

        // 3. 西門町6號出口正對面招牌地標：巨型弧面戶外 LED 電視牆 (y: 132..266)
        const sx = bx + 7, sy = 132, sw = bw - 14, sh = 134;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(sx - 3, sy - 4, sw + 6, sh + 8, 5);
        ctx.fill();
        const ledG = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
        ledG.addColorStop(0.0, '#0c4a6e');
        ledG.addColorStop(0.45, '#0284c7');
        ledG.addColorStop(0.78, '#db2777');
        ledG.addColorStop(1.0, '#f59e0b');
        ctx.fillStyle = ledG;
        ctx.fillRect(sx, sy, sw, sh);

        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(sx + sw * 0.76, sy + sh * 0.48, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
        ctx.beginPath();
        ctx.moveTo(sx, sy + sh);
        ctx.lineTo(sx + sw * 0.55, sy);
        ctx.lineTo(sx + sw * 0.78, sy);
        ctx.lineTo(sx + sw * 0.22, sy + sh);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#7dd3fc';
        ctx.font = `800 8px ${FONT_NUM}`;
        ctx.textAlign = 'left';
        ctx.fillText('TAIPEI STREET VIBE', sx + 10, sy + 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 20px ${FONT_NUM}`;
        ctx.fillText('XIMENDING', sx + 10, sy + 48);
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 16.5px ${FONT_SERIF}`;
        ctx.fillText('西門町徒步區', sx + 10, sy + 75);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
        ctx.fillRect(sx + 10, sy + 94, 118, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 10px ${FONT_SERIF}`;
        ctx.fillText('● EXIT 6 彩虹廣場', sx + 16, sy + 108);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        for (let ly = sy; ly < sy + sh; ly += 3) {
            ctx.fillRect(sx, ly, sw, 1);
        }

        // 4. 一樓騎樓與高亮度藥妝／香香炸雞／黑糖珍奶店面 (y: 388..490)
        ctx.fillStyle = '#141c26';
        ctx.fillRect(bx + 2, 388, bw - 2, baseY - 388);

        // 左店面：美妝藥妝
        ctx.fillStyle = '#ecfeff';
        ctx.fillRect(bx + 10, 414, 82, 74);
        ctx.fillStyle = '#0d9488';
        ctx.fillRect(bx + 7, 386, 87, 28);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 11px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('美妝藥妝', bx + 50, 404);
        ctx.fillStyle = '#99f6e4';
        ctx.fillRect(bx + 15, 424, 30, 56);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(bx + 50, 428, 36, 17);
        ctx.fillStyle = '#be123c';
        ctx.font = `900 8.5px ${FONT_SERIF}`;
        ctx.fillText('買一送一', bx + 68, 439);

        // 右店面：香香炸雞 · 珍奶
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(bx + 102, 414, bw - 108, 74);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(bx + 98, 386, bw - 102, 28);
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 10.5px ${FONT_SERIF}`;
        ctx.fillText('香香炸雞 · 珍奶', bx + 98 + (bw - 102) / 2, 404);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(bx + 106, 452, bw - 116, 36);

        // 騎樓二丁掛磁磚方柱
        [bx + 3, bx + 95, W - 9].forEach((cx) => {
            ctx.fillStyle = '#d6d1c7';
            ctx.fillRect(cx, 386, 8, baseY - 386);
            ctx.strokeStyle = 'rgba(15,23,42,0.45)';
            ctx.lineWidth = 0.8;
            ctx.strokeRect(cx, 386, 8, baseY - 386);
        });

        ctx.restore();
    }

    // ========================================================================
    // 真實西門町鋪面系統（含 6號彩虹 TAIPEI 柏油斑馬線、紅灰透水磚、水溝蓋、導盲磚、不鏽鋼車阻）
    // ========================================================================
    static drawXimendingGround(ctx, W, H, cam, variant = 'plaza') {
        const horizonY = 488;
        const isPlay = variant === 'play';

        // 1. 基底石材與透水磚底色漸層
        const gnd = ctx.createLinearGradient(0, horizonY, 0, H);
        if (!isPlay) {
            gnd.addColorStop(0.0, '#9fa4ab');
            gnd.addColorStop(0.18, '#8d929a');
            gnd.addColorStop(0.45, '#a89f97');
            gnd.addColorStop(1.0, '#8d837c');
        } else {
            gnd.addColorStop(0.0, '#a69e98');
            gnd.addColorStop(0.35, '#9d938c');
            gnd.addColorStop(1.0, '#857b74');
        }
        ctx.fillStyle = gnd;
        ctx.fillRect(0, horizonY, W, H - horizonY);

        // 2. 3D 透視紅灰交錯透水磚網格（西門町徒步區最具代表性的紅灰水泥磚鋪面）
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, horizonY, W, H - horizonY);
        ctx.clip();

        const zRows = [];
        for (let z = 36; z >= 2.2; z *= 0.885) zRows.push(z);
        zRows.push(1.8);

        for (let r = 0; r < zRows.length - 1; r++) {
            const zFar = zRows[r];
            const zNear = zRows[r + 1];
            const cols = 16;
            const stagger = (r % 2) * 0.45;
            for (let c = -cols; c < cols; c++) {
                const x0 = (c + stagger) * 0.92;
                const x1 = (c + 1 + stagger) * 0.92;
                const p0 = cam(x0, 0, zFar);
                const p1 = cam(x1, 0, zFar);
                const p2 = cam(x1, 0, zNear);
                const p3 = cam(x0, 0, zNear);
                if (p1.x < -20 || p0.x > W + 20) continue;

                // 西門町徒步區特色：暖赤陶紅磚帶與花崗岩淺灰／深灰磚交錯分區
                const inRedBand = isPlay
                    ? (Math.abs(c) >= 2 && Math.abs(c) <= 6)
                    : (r > 8 && ((c + r) % 3 === 0));
                const n = XimendingArt.rand(700 + r * 31 + c * 13);
                let col;
                if (inRedBand) {
                    col = n < 0.45 ? 'rgba(158, 92, 80, 0.42)' : 'rgba(138, 78, 68, 0.36)';
                } else {
                    col = n < 0.5 ? 'rgba(208, 206, 202, 0.24)' : 'rgba(120, 122, 126, 0.2)';
                }
                XimendingArt.fillPoly(ctx, [p0, p1, p2, p3], col, 'rgba(38, 42, 48, 0.22)', 0.65);
            }
        }

        // 3. 場景 A 專屬：6號出口正前方「6號彩虹 TAIPEI」柏油地景斑馬線！(投影於 y ≈ 512..555，封面與選角皆完整可見)
        if (!isPlay) {
            // 漢中街口深灰柏油路面區 (z: 10.6m .. 25.5m)
            const a0 = cam(-13.5, 0, 25.5);
            const a1 = cam(13.5, 0, 25.5);
            const a2 = cam(11.5, 0, 10.5);
            const a3 = cam(-11.5, 0, 10.5);
            XimendingArt.fillPoly(ctx, [a0, a1, a2, a3], '#353a42', 'rgba(203,213,225,0.45)', 1.1);

            // 左右兩端傳統白枕木紋斑馬線
            for (let side of [-1, 1]) {
                for (let s = 0; s < 4; s++) {
                    const zs0 = 23.2 - s * 2.7;
                    const zs1 = zs0 - 1.55;
                    const bx0 = side < 0 ? -11.2 : 7.4;
                    const bx1 = side < 0 ? -7.4 : 11.2;
                    XimendingArt.fillPoly(ctx, [
                        cam(bx0, 0, zs0), cam(bx1, 0, zs0), cam(bx1, 0, zs1), cam(bx0, 0, zs1)
                    ], 'rgba(241, 245, 249, 0.78)');
                }
            }

            // 中央著名「6號彩虹」六色透視斜帶（紅、橙、黃、綠、藍、紫）
            const rainbowCols = [
                '#dc2626', // 紅
                '#ea580c', // 橙
                '#eab308', // 黃
                '#16a34a', // 綠
                '#2563eb', // 藍
                '#7c3aed'  // 紫
            ];
            const zTop = 23.8;
            const zBot = 12.6;
            const bandDz = (zTop - zBot) / rainbowCols.length;
            rainbowCols.forEach((col, idx) => {
                const zb0 = zTop - idx * bandDz;
                const zb1 = zb0 - bandDz * 0.95;
                ctx.save();
                ctx.globalAlpha = 0.88;
                XimendingArt.fillPoly(ctx, [
                    cam(-6.6, 0, zb0),
                    cam(6.6, 0, zb0),
                    cam(6.6, 0, zb1),
                    cam(-6.6, 0, zb1)
                ], col);
                ctx.restore();
            });

            // 彩虹底部醒目白色道路噴漆大字「T A I P E I」（依地面透視壓扁對齊 y ≈ 549！）
            const tpCenter = cam(0, 0, 11.35);
            ctx.save();
            ctx.translate(tpCenter.x, tpCenter.y);
            ctx.scale(1.26, 0.54);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.93)';
            ctx.font = `900 25px ${FONT_NUM}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('T A I P E I', 0, 0);
            ctx.restore();

            // 6號出口外黃色導盲磚帶
            XimendingArt.fillPoly(ctx, [
                cam(-6.8, 0, 32.0),
                cam(-3.2, 0, 32.0),
                cam(-3.8, 0, 24.5),
                cam(-7.5, 0, 24.5)
            ], 'rgba(234, 179, 8, 0.72)', 'rgba(161, 98, 7, 0.45)', 0.7);
        } else {
            // 場景 B 專屬：西門町徒步區兩側花崗岩排水邊石、鑄鐵水溝蓋與白色徒步區標線
            [-4.6, 4.6].forEach((gx) => {
                XimendingArt.fillPoly(ctx, [
                    cam(gx - 0.25, 0, 34),
                    cam(gx + 0.25, 0, 34),
                    cam(gx + 0.25, 0, 2.0),
                    cam(gx - 0.25, 0, 2.0)
                ], 'rgba(203, 213, 225, 0.55)');
                // 鑄鐵水溝蓋格柵
                for (let gz = 26; gz > 2.4; gz -= 1.6) {
                    XimendingArt.fillPoly(ctx, [
                        cam(gx - 0.14, 0, gz),
                        cam(gx + 0.14, 0, gz),
                        cam(gx + 0.14, 0, gz - 0.9),
                        cam(gx - 0.14, 0, gz - 0.9)
                    ], 'rgba(30, 41, 59, 0.62)');
                }
            });
            // 徒步區入口橫向白色停止／分界標線
            XimendingArt.fillPoly(ctx, [
                cam(-4.3, 0, 12.2),
                cam(4.3, 0, 12.2),
                cam(4.3, 0, 11.4),
                cam(-4.3, 0, 11.4)
            ], 'rgba(248, 250, 252, 0.68)');
        }

        // 4. 疊加高解析柏油與石材真實顆粒雜訊（瞬間消除電腦繪圖塑膠感，讓彩虹油漆也透出柏油紋理！）
        const asphaltPat = XimendingArt.getGrainPattern(ctx, 'asphalt');
        if (asphaltPat) {
            ctx.fillStyle = asphaltPat;
            ctx.fillRect(0, horizonY, W, H - horizonY);
        }

        // 5. 午後寫實斜射建築陰影與陽光受光帶（左後建築投下柔和斜影，中央舞台沐浴暖陽）
        ctx.fillStyle = 'rgba(22, 38, 62, 0.18)';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.lineTo(isPlay ? 175 : 145, horizonY);
        ctx.lineTo(isPlay ? 72 : 54, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(W, horizonY);
        ctx.lineTo(W - (isPlay ? 130 : 96), horizonY);
        ctx.lineTo(W - (isPlay ? 32 : 18), H);
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        const sunWash = ctx.createRadialGradient(W * 0.48, 625, 20, W * 0.48, 625, 270);
        sunWash.addColorStop(0, 'rgba(255, 248, 220, 0.24)');
        sunWash.addColorStop(1, 'rgba(255, 248, 220, 0)');
        ctx.fillStyle = sunWash;
        ctx.fillRect(0, horizonY, W, H - horizonY);

        ctx.restore();

        // 6. 廣場後緣真實不鏽鋼防撞車阻柱（嚴格放在 y ≈ 492 後景邊緣，絕不擋住前景角色！）
        const bollards = isPlay ? [196, 234, 306, 344] : [102, 146, 202, 246, 310];
        bollards.forEach((bx) => {
            ctx.save();
            // 柱影
            ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
            ctx.beginPath(); ctx.ellipse(bx + 5, 496, 7, 2.2, 0.2, 0, Math.PI * 2); ctx.fill();
            // 不鏽鋼金屬漸層柱身
            const bg = ctx.createLinearGradient(bx - 3, 0, bx + 3, 0);
            bg.addColorStop(0, '#64748b');
            bg.addColorStop(0.4, '#f1f5f9');
            bg.addColorStop(1, '#475569');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.roundRect(bx - 2.8, 478, 5.6, 18, [2, 2, 0, 0]);
            ctx.fill();
            // 紅白反光警示環
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(bx - 2.8, 481.5, 5.6, 2.8);
            ctx.restore();
        });
    }

    // ========================================================================
    // 主場景 A（bg-plaza）：捷運西門站 6 號出口 × 西門紅樓 × 6號彩虹廣場 × 漢中街入口
    // ========================================================================
    static drawPlaza(ctx, W, H) {
        const cam = XimendingArt.makeCamera(294, 486, 430, 1.65);

        // 1. 台北午後晴空與遠方中華路天際線
        XimendingArt.drawTaipeiSkyAndSkyline(ctx, W, 488, 'plaza');

        // 2. 漢中街徒步區縱深峽谷（位於 6號出口右緣 x≈238 與轉角大樓左緣 x≈354 之間，層次分明不互擋！）
        const canyonBuildings = [
            { side: 'left', xEdge: -3.4, z0: 27, z1: 40, height: 18, floors: 4, wallLight: '#d5cfc4', wallShade: '#b2aba0', shopColor: '#7c3aed', shopTitle: '選物', seed: 11 },
            { side: 'right', xEdge: 3.6, z0: 25, z1: 39, height: 21, floors: 5, wallLight: '#ded6c9', wallShade: '#bcb3a5', shopColor: '#ea580c', shopTitle: '影城', seed: 22 }
        ];
        canyonBuildings.forEach((b) => XimendingArt.draw3DStreetBuilding(ctx, cam, b));

        // 漢中街峽谷兩側交錯不重疊的 3D 招牌群（全數落在 x: 246..348 街道開口內！）
        const signs = [
            { side: 'left', xWall: -3.4, z: 33, yBot: 8.5, yTop: 15.8, protrude: 1.5, bg: '#be123c', text: '萬年影城' },
            { side: 'left', xWall: -3.4, z: 27.5, yBot: 4.5, yTop: 10.6, protrude: 1.55, bg: '#15803d', text: '阿宗麵線' },
            { side: 'right', xWall: 3.6, z: 33, yBot: 9.0, yTop: 16.5, protrude: 1.5, bg: '#1d4ed8', text: 'KTV歡唱' },
            { side: 'right', xWall: 3.6, z: 26.5, yBot: 4.6, yTop: 10.8, protrude: 1.55, bg: '#b45309', text: '幸福珍奶' }
        ];
        signs.forEach((s) => XimendingArt.drawProjectingSign(ctx, cam, s));

        // 3. 左後方：古蹟「西門紅樓」八角堂＋樟樹＋成都路計程車與綠底路名牌
        XimendingArt.drawXimenRedHouse(ctx, 42, 488, 0.92);
        XimendingArt.drawRealisticCamphorTree(ctx, 96, 488, 0.72, 17);
        XimendingArt.drawRealisticCamphorTree(ctx, -4, 489, 0.82, 43);
        XimendingArt.drawChengduRoadDetails(ctx);

        // 4. 右側近景地標：漢中街 × 成都路弧形巨幕轉角大樓
        XimendingArt.drawHanzhongCornerBuilding(ctx, W);

        // 5. 遠景漢中街徒步區入口人潮剪影（位於 x: 252..348, y ≈ 488）
        XimendingArt.drawDistantCrowd(ctx, 252, 348, 488, 16, 55);

        // 6. 地面鋪面系統（含 6號彩虹 TAIPEI 柏油彩繪斑馬線與紅灰透水磚廣場）
        XimendingArt.drawXimendingGround(ctx, W, H, cam, 'plaza');

        // 7. 左中主角地標：捷運西門站 6 號出口鋼構玻璃雨庇亭
        XimendingArt.drawXimenExit6(ctx);

        // 8. 寫實城市陽光空氣感微調
        XimendingArt.applyRealisticGrading(ctx, W, H);
    }

    // ========================================================================
    // 主場景 B（bg-play）：西門町徒步區核心十字路口（漢中街 × 武昌／峨眉街口，萬年大樓 × 玻璃旗艦店）
    // ========================================================================
    static drawPlayStreet(ctx, W, H) {
        const cam = XimendingArt.makeCamera(270, 486, 435, 1.65);

        // 1. 天空與徒步區盡頭遠景天際線
        XimendingArt.drawTaipeiSkyAndSkyline(ctx, W, 488, 'play');

        // 2. 十字徒步路口 (z0 = 13.2m) 往深處延伸的西門町商業大樓峽谷（遠 → 近）
        const leftBlocks = [
            { side: 'left', xEdge: -4.8, z0: 27, z1: 38, height: 21, floors: 4, wallLight: '#d4cec3', wallShade: '#b5afa4', shopColor: '#0284c7', shopTitle: '唱片', seed: 101 },
            { side: 'left', xEdge: -4.8, z0: 19.5, z1: 27, height: 23, floors: 5, wallLight: '#dfd6c7', wallShade: '#bfb5a6', shopColor: '#dc2626', shopTitle: '阿宗麵線', seed: 102 },
            // 近景左側轉角經典地標：西門「萬年商業大樓」深翠綠二丁掛磁磚大樓 (z: 13.2..19.5m -> x: 0..116 完美入鏡！)
            { side: 'left', xEdge: -4.8, z0: 13.2, z1: 19.5, height: 22, floors: 5, wallLight: '#2d6a4f', wallShade: '#1b4332', shopColor: '#d97706', shopTitle: '萬年美食・炸雞珍奶', seed: 103 }
        ];
        const rightBlocks = [
            { side: 'right', xEdge: 4.8, z0: 27, z1: 38, height: 22, floors: 5, wallLight: '#d9d2c7', wallShade: '#b7b0a5', shopColor: '#7c3aed', shopTitle: 'KTV', seed: 201 },
            { side: 'right', xEdge: 4.8, z0: 19.5, z1: 27, height: 21, floors: 4, wallLight: '#e8e0d5', wallShade: '#c7bfb4', shopColor: '#0d9488', shopTitle: '藥妝', seed: 202 }
        ];
        leftBlocks.slice(0, 2).forEach((b) => XimendingArt.draw3DStreetBuilding(ctx, cam, b));
        rightBlocks.forEach((b) => XimendingArt.draw3DStreetBuilding(ctx, cam, b));
        XimendingArt.draw3DStreetBuilding(ctx, cam, leftBlocks[2]);

        // 右側十字路口轉角地標：現代玻璃帷幕＆LED 潮流百貨旗艦店 (z: 13.2..19.5m -> x: 424..540 完美入鏡！)
        XimendingArt.drawRightFlagshipStore(ctx, cam);

        // 左側十字路口轉角萬年大樓正面招牌與電影街海報牆、夾娃娃機粉紫霓虹騎樓
        XimendingArt.decorateWannianLandmark(ctx, cam);

        // 3. 兩側由遠到近的 3D 鐵架突出式西門町招牌海（全數精準落在 x: 130..415, y: 225..425 黃金可視區！）
        const streetSigns = [
            { side: 'left', xWall: -4.8, z: 32, yBot: 8.5, yTop: 16.5, bg: '#1d4ed8', text: '西門影城' },
            { side: 'right', xWall: 4.8, z: 31, yBot: 9.0, yTop: 17.0, bg: '#be123c', text: '星聚KTV' },
            { side: 'left', xWall: -4.8, z: 25, yBot: 6.5, yTop: 13.8, bg: '#b91c1c', text: '阿宗麵線' },
            { side: 'right', xWall: 4.8, z: 24.5, yBot: 6.2, yTop: 13.5, bg: '#0f766e', text: '日系藥妝' },
            { side: 'left', xWall: -4.8, z: 20.5, yBot: 7.2, yTop: 13.8, bg: '#6d28d9', text: '刺青潮流' },
            { side: 'right', xWall: 4.8, z: 20.0, yBot: 7.0, yTop: 13.5, bg: '#eab308', text: '運動球鞋', textColor: '#0f172a' },
            { side: 'left', xWall: -4.8, z: 16.5, yBot: 6.2, yTop: 11.8, protrude: 1.75, bg: '#15803d', text: '萬年大樓', subColor: '#fef08a' },
            { side: 'left', xWall: -4.8, z: 13.8, yBot: 4.2, yTop: 8.6, protrude: 1.55, bg: '#db2777', text: '夾娃娃機' },
            { side: 'right', xWall: 4.8, z: 16.2, yBot: 6.0, yTop: 11.6, protrude: 1.75, bg: '#dc2626', text: '潮流旗艦' },
            { side: 'right', xWall: 4.8, z: 13.6, yBot: 4.2, yTop: 8.5, protrude: 1.55, bg: '#0284c7', text: '24H百貨', subColor: '#fde047' }
        ];
        streetSigns.forEach((s) => XimendingArt.drawProjectingSign(ctx, cam, s));

        // 4. 西門町徒步區雙臂古典深綠街燈與「西門徒步區」路燈旗
        XimendingArt.drawPedestrianLamps(ctx, cam);

        // 5. 徒步區深處逛街人潮剪影（y ≈ 488）
        XimendingArt.drawDistantCrowd(ctx, 204, 336, 488, 24, 99);

        // 6. 西門町徒步區紅灰交錯透水磚地面、鑄鐵水溝蓋與午後斜陽光影
        XimendingArt.drawXimendingGround(ctx, W, H, cam, 'play');

        // 7. 寫實城市陽光空氣感微調
        XimendingArt.applyRealisticGrading(ctx, W, H);
    }

    static decorateWannianLandmark(ctx, cam) {
        ctx.save();
        const z0 = 13.2;
        // 萬年大樓面向十字路口的正立面巨幅電影海報看板 (x: 8..108, y: 245..355！)
        const p0 = cam(-8.1, 5.6, z0);
        const p1 = cam(-5.1, 5.6, z0);
        const p2 = cam(-5.1, 9.2, z0);
        const p3 = cam(-8.1, 9.2, z0);
        const mg = ctx.createLinearGradient(p0.x, p3.y, p1.x, p1.y);
        mg.addColorStop(0, '#0f172a');
        mg.addColorStop(0.55, '#1e3a8a');
        mg.addColorStop(1, '#be123c');
        XimendingArt.fillPoly(ctx, [p0, p1, p2, p3], mg, '#e2e8f0', 1.1);
        ctx.fillStyle = '#fde047';
        ctx.font = `900 8.5px ${FONT_SERIF}`;
        ctx.textAlign = 'center';
        ctx.fillText('西門電影街', (p0.x + p1.x) / 2, (p0.y + p3.y) / 2 - 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 7px ${FONT_NUM}`;
        ctx.fillText('IMAX CINEMA', (p0.x + p1.x) / 2, (p0.y + p3.y) / 2 + 8);

        // 萬年大樓正面橫招「萬年商業大樓・鐘錶模型B1美食」(x: 6..110, y: 362..402！)
        const w0 = cam(-8.2, 4.15, z0);
        const w1 = cam(-5.0, 4.15, z0);
        const w2 = cam(-5.0, 5.35, z0);
        const w3 = cam(-8.2, 5.35, z0);
        XimendingArt.fillPoly(ctx, [w0, w1, w2, w3], '#14532d', '#bbf7d0', 1.1);
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 10.5px ${FONT_SERIF}`;
        ctx.fillText('萬年商業大樓', (w0.x + w1.x) / 2, (w0.y + w3.y) / 2 - 5);
        ctx.fillStyle = '#ffffff';
        ctx.font = `700 7.2px ${FONT_SERIF}`;
        ctx.fillText('鐘錶 · 模型 · B1美食', (w0.x + w1.x) / 2, (w0.y + w3.y) / 2 + 7);

        // 一樓騎樓內夾娃娃機粉紫霓虹櫥窗與炸雞珍奶暖光 (x: 6..110, y: 405..486)
        const c0 = cam(-8.2, 0.15, z0 + 0.4);
        const c1 = cam(-5.1, 0.15, z0 + 0.4);
        const c2 = cam(-5.1, 3.6, z0 + 0.4);
        const c3 = cam(-8.2, 3.6, z0 + 0.4);
        const cg = ctx.createLinearGradient(c0.x, c3.y, c1.x, c0.y);
        cg.addColorStop(0, '#ec4899');
        cg.addColorStop(0.5, '#fdf2f8');
        cg.addColorStop(1, '#f59e0b');
        XimendingArt.fillPoly(ctx, [c0, c1, c2, c3], cg, '#1e293b', 0.9);
        ctx.restore();
    }

    static drawRightFlagshipStore(ctx, cam) {
        ctx.save();
        const xW = 4.8, z0 = 13.2, z1 = 19.5, h = 22.5, arcH = 4.2;
        // 現代深灰鋁合金玻璃帷幕側立面 (z: 13.2..19.5m)
        const b0 = cam(xW, arcH, z0);
        const b1 = cam(xW, arcH, z1);
        const b2 = cam(xW, h, z1);
        const b3 = cam(xW, h, z0);
        const fg = ctx.createLinearGradient(b3.x, b3.y, b1.x, b1.y);
        fg.addColorStop(0, '#38597a');
        fg.addColorStop(0.35, '#8ec5e8');
        fg.addColorStop(0.7, '#e0f2fe');
        fg.addColorStop(1, '#476b8e');
        XimendingArt.fillPoly(ctx, [b0, b1, b2, b3], fg, '#1e293b', 1.2);

        for (let fl = 1; fl <= 4; fl++) {
            const yF = arcH + fl * ((h - arcH) / 4);
            const l0 = cam(xW, yF, z0);
            const l1 = cam(xW, yF, z1);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(l0.x, l0.y); ctx.lineTo(l1.x, l1.y); ctx.stroke();

            const glow0 = cam(xW, yF - 1.1, z0 + 0.25);
            const glow1 = cam(xW, yF - 1.1, z1 - 0.25);
            ctx.strokeStyle = 'rgba(254, 243, 199, 0.58)';
            ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.moveTo(glow0.x, glow0.y); ctx.lineTo(glow1.x, glow1.y); ctx.stroke();
        }
        for (let gz = z0 + 1.5; gz < z1; gz += 1.6) {
            const m0 = cam(xW, arcH, gz);
            const m1 = cam(xW, h, gz);
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke();
        }

        // 面向十字路口的正立面牆 (x: 428..540！)
        const rBL = cam(xW + 3.8, 0, z0);
        const rBM = cam(xW, 0, z0);
        const rTM = cam(xW, h, z0);
        const rTL = cam(xW + 3.8, h, z0);
        XimendingArt.fillPoly(ctx, [rBL, rBM, rTM, rTL], '#e5e2dc', '#1e293b', 1.1);

        // 正立面玻璃櫥窗格 (x: 436..534, y: 225..345)
        const gw0 = cam(xW + 0.25, 5.8, z0);
        const gw1 = cam(xW + 3.3, 5.8, z0);
        const gw2 = cam(xW + 3.3, 10.2, z0);
        const gw3 = cam(xW + 0.25, 10.2, z0);
        XimendingArt.fillPoly(ctx, [gw0, gw1, gw2, gw3], '#7dd3fc', '#1e293b', 1.1);

        // 紅底白字大型方塊旗艦 Logo（精準落在 x ≈ 482, y ≈ 252..302！）
        const lg0 = cam(xW + 0.9, 7.1, z0);
        const lg1 = cam(xW + 2.5, 7.1, z0);
        const lg2 = cam(xW + 2.5, 8.7, z0);
        const lg3 = cam(xW + 0.9, 8.7, z0);
        XimendingArt.fillPoly(ctx, [lg0, lg1, lg2, lg3], '#dc2626', '#ffffff', 1.2);
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 10.5px ${FONT_NUM}`;
        ctx.textAlign = 'center';
        ctx.fillText('UNI', (lg0.x + lg1.x) / 2, (lg0.y + lg3.y) / 2 - 5);
        ctx.fillText('STYLE', (lg0.x + lg1.x) / 2, (lg0.y + lg3.y) / 2 + 7);

        // 黃底黑字 24H 日系百貨橫招（精準落在 x ≈ 484, y ≈ 364..398！）
        const dk0 = cam(xW + 0.25, 4.3, z0);
        const dk1 = cam(xW + 3.3, 4.3, z0);
        const dk2 = cam(xW + 3.3, 5.4, z0);
        const dk3 = cam(xW + 0.25, 5.4, z0);
        XimendingArt.fillPoly(ctx, [dk0, dk1, dk2, dk3], '#facc15', '#0f172a', 1.2);
        ctx.fillStyle = '#0f172a';
        ctx.font = `900 10px ${FONT_SERIF}`;
        ctx.fillText('24H 日系百貨', (dk0.x + dk1.x) / 2, (dk0.y + dk3.y) / 2 + 1);

        // 一樓明亮開放式旗艦店正面與側面入口 (x: 428..540, y: 404..488)
        const f0 = cam(xW + 3.3, 0, z0);
        const f1 = cam(xW + 0.2, 0, z0);
        const f2 = cam(xW + 0.2, arcH * 0.92, z0);
        const f3 = cam(xW + 3.3, arcH * 0.92, z0);
        XimendingArt.fillPoly(ctx, [f0, f1, f2, f3], '#fffbeb', '#1e293b', 1.0);

        const a0 = cam(xW, 0, z0);
        const a1 = cam(xW, 0, z1);
        const a2 = cam(xW, arcH, z1);
        const a3 = cam(xW, arcH, z0);
        const entG = ctx.createLinearGradient(0, a3.y, 0, a0.y);
        entG.addColorStop(0, '#0284c7');
        entG.addColorStop(0.28, '#fffbeb');
        entG.addColorStop(1, '#fef3c7');
        XimendingArt.fillPoly(ctx, [a0, a1, a2, a3], entG, '#1e293b', 1.0);
        ctx.restore();
    }

    static drawPedestrianLamps(ctx, cam) {
        ctx.save();
        [[-4.3, 14.5], [4.3, 14.5], [-4.3, 24], [4.3, 24]].forEach(([lx, lz]) => {
            const pB = cam(lx, 0, lz);
            const pT = cam(lx, 5.4, lz);
            ctx.strokeStyle = '#1f2937';
            ctx.lineWidth = Math.max(1.1, pB.s * 0.055);
            ctx.beginPath(); ctx.moveTo(pB.x, pB.y); ctx.lineTo(pT.x, pT.y); ctx.stroke();
            // 路燈暖光球
            const armX = pT.x + (lx < 0 ? 6 : -6);
            ctx.beginPath(); ctx.moveTo(pT.x, pT.y + 3); ctx.quadraticCurveTo(pT.x, pT.y - 2, armX, pT.y); ctx.stroke();
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath(); ctx.arc(armX, pT.y + 1.5, Math.max(1.8, pB.s * 0.08), 0, Math.PI * 2); ctx.fill();
            // 「西門徒步區」垂直路燈旗
            if (lz < 18) {
                const fx = pB.x + (lx < 0 ? 1.5 : -7.5);
                const fy = pT.y + 9;
                ctx.fillStyle = '#0284c7';
                ctx.fillRect(fx, fy, 6, 17);
                ctx.fillStyle = '#fde047';
                ctx.fillRect(fx, fy + 14, 6, 3);
            }
        });
        ctx.restore();
    }

    static applyRealisticGrading(ctx, W, H) {
        ctx.save();
        // 極細膩底片空氣感暗角與午後斜陽丁達爾微光，讓角色立繪與真實街景自然融合
        const sunRay = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.65);
        sunRay.addColorStop(0, 'rgba(255, 247, 224, 0.14)');
        sunRay.addColorStop(0.5, 'rgba(255, 247, 224, 0.03)');
        sunRay.addColorStop(1, 'rgba(15, 23, 42, 0.04)');
        ctx.fillStyle = sunRay;
        ctx.fillRect(0, 0, W, H);

        const vig = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.42, W / 2, H * 0.5, H * 0.78);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(15, 23, 42, 0.18)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
    }
}
