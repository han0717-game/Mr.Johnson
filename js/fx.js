/**
 * ============================================================================
 * 4. SHARED VISUAL FX & COMIC UI HELPERS（對齊《街友本色 I》暗巷漫畫印刷風）
 * ============================================================================
 */
const FxTextures = {
    generate(scene) {
        const make = (key, w, h, draw) => {
            if (scene.textures.exists(key)) return;
            const canvasTex = scene.textures.createCanvas(key, w, h);
            draw(canvasTex.getContext(), w, h);
            canvasTex.refresh();
        };

        make('fx-glow', 128, 128, (ctx, w, h) => {
            const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
            g.addColorStop(0.6, 'rgba(255,255,255,0.12)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
        });

        make('fx-mist', 128, 128, (ctx, w, h) => {
            for (let i = 0; i < 9; i++) {
                const a = (i / 9) * Math.PI * 2;
                const r = 18 + (i % 3) * 7;
                const cx = w / 2 + Math.cos(a) * 16;
                const cy = h / 2 + Math.sin(a) * 14;
                const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r + 14);
                g.addColorStop(0, 'rgba(255,255,255,0.3)');
                g.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
            }
        });

        make('fx-spark', 16, 16, (ctx) => {
            const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
            g.addColorStop(0, 'rgba(255,255,230,1)');
            g.addColorStop(0.4, 'rgba(255,190,80,0.9)');
            g.addColorStop(1, 'rgba(255,80,0,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 16, 16);
        });

        make('fx-confetti', 12, 8, (ctx) => {
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(1, 1, 10, 6);
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.strokeRect(1, 1, 10, 6);
        });

        make('fx-sweat', 14, 20, (ctx) => {
            ctx.fillStyle = '#bae6fd';
            ctx.strokeStyle = '#0c4a6e';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(7, 1);
            ctx.quadraticCurveTo(13, 12, 7, 18);
            ctx.quadraticCurveTo(1, 12, 7, 1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        });

        make('fx-rain', 4, 64, (ctx, w, h) => {
            const g = ctx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, 'rgba(200,225,255,0)');
            g.addColorStop(1, 'rgba(200,225,255,0.9)');
            ctx.fillStyle = g;
            ctx.fillRect(1, 0, 2, h);
        });

        // 淡晴空邊框與社死閃紅
        const vignette = (rgb) => (ctx, w, h) => {
            const g = ctx.createRadialGradient(w / 2, h * 0.48, w * 0.34, w / 2, h * 0.5, h * 0.64);
            g.addColorStop(0, `rgba(${rgb},0)`);
            g.addColorStop(1, `rgba(${rgb},1)`);
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
        };
        make('fx-vignette', 270, 480, vignette('14,116,144'));
        make('fx-vignette-red', 270, 480, vignette('225,29,72'));

        // 極淡印刷顆粒
        make('fx-grain', 128, 128, (ctx, w, h) => {
            const img = ctx.createImageData(w, h);
            for (let i = 0; i < img.data.length; i += 4) {
                const v = Math.random() < 0.5 ? 200 : 255;
                img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
                img.data[i + 3] = Math.random() * 48;
            }
            ctx.putImageData(img, 0, 0);
        });

        // 清爽波普漫畫 Ben-Day 藍色網點（延續漫畫網點畫風，去掉暗黃舊紙感）
        make('fx-halftone', 10, 10, (ctx) => {
            ctx.fillStyle = 'rgba(2,132,199,0.16)';
            ctx.beginPath();
            ctx.arc(5, 5, 1.7, 0, Math.PI * 2);
            ctx.fill();
        });

        // 反光墨鏡圖示（對應《街友本色 I》菸屁股圖示）
        make('icon-shades', 46, 18, (ctx) => {
            ctx.scale(1, 1);
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#d9893a';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(2, 3, 18, 12, [2, 2, 6, 6]);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.roundRect(26, 3, 18, 12, [2, 2, 6, 6]);
            ctx.fill(); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(20, 7);
            ctx.lineTo(26, 7);
            ctx.stroke();
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(6, 5); ctx.lineTo(11, 12);
            ctx.moveTo(30, 5); ctx.lineTo(35, 12);
            ctx.stroke();
        });
    }
};

// 尬度計漸層（完全對齊《街友本色 I》燙度計：下綠 → 黃金區 → 上橘紅）
function ensureGaugeTexture(scene, target) {
    const key = `fx-cringe-${target.id}`;
    if (scene.textures.exists(key)) return key;
    const w = 40, h = 600;
    const canvasTex = scene.textures.createCanvas(key, w, h);
    const ctx = canvasTex.getContext();
    const lo = target.sweetMin / 100;
    const hi = target.sweetMax / 100;
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, '#15803d');
    g.addColorStop(Math.max(0.05, lo - 0.08), '#65a30d');
    g.addColorStop(lo, '#facc15');
    g.addColorStop(hi, '#f59e0b');
    g.addColorStop(Math.min(1, hi + 0.04), '#f97316');
    g.addColorStop(1, '#dc2626');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(w * 0.18, 0, w * 0.14, h);
    canvasTex.refresh();
    return key;
}

function glowKey(scene, color) {
    const key = `fx-glow-${color.toString(16)}`;
    if (scene.textures.exists(key)) return key;
    const { r, g, b } = Phaser.Display.Color.IntegerToRGB(color);
    const canvasTex = scene.textures.createCanvas(key, 128, 128);
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.25, 0.55], [0.6, 0.12], [1, 0]].forEach(([stop, a]) => grad.addColorStop(stop, `rgba(${r},${g},${b},${a})`));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    canvasTex.refresh();
    return key;
}

function shadeKey(scene, rgb, topAlpha, bottomAlpha) {
    const key = `fx-shade-${rgb}-${topAlpha}-${bottomAlpha}`;
    if (scene.textures.exists(key)) return key;
    const canvasTex = scene.textures.createCanvas(key, 4, 256);
    const ctx = canvasTex.getContext();
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, `rgba(${rgb},${topAlpha})`);
    grad.addColorStop(1, `rgba(${rgb},${bottomAlpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
    canvasTex.refresh();
    return key;
}

function hexColor(str) {
    return Phaser.Display.Color.HexStringToColor(str).color;
}

function setupView(scene) {
    scene.cameras.main.setZoom(RENDER_SCALE).centerOn(GAME_W / 2, GAME_H / 2);
}

function fitCover(img) {
    const s = Math.max(GAME_W / img.width, GAME_H / img.height);
    img.setPosition(GAME_W / 2, GAME_H / 2).setScale(s);
    img.baseScale = s;
    return img;
}

function addArtImage(scene, key, depth = 0) {
    return fitCover(scene.add.image(GAME_W / 2, GAME_H / 2, key).setDepth(depth));
}

function kenBurns(scene, img, focus, zoom = 1.06, duration = 6000, yoyo = false) {
    scene.tweens.killTweensOf(img);
    const s = img.baseScale;
    img.setPosition(GAME_W / 2, GAME_H / 2).setScale(s);
    scene.tweens.add({
        targets: img,
        scale: s * zoom,
        x: focus.x + (GAME_W / 2 - focus.x) * zoom,
        y: focus.y + (GAME_H / 2 - focus.y) * zoom,
        duration,
        ease: 'Sine.easeInOut',
        yoyo,
        repeat: yoyo ? -1 : 0
    });
}

function trackArt(obj) {
    obj.artX = obj.x;
    obj.artY = obj.y;
    obj.artScaleX = obj.scaleX;
    obj.artScaleY = obj.scaleY;
    return obj;
}

function syncToArt(img, objs) {
    if (!img || !objs) return;
    const k = img.scale / img.baseScale;
    objs.forEach(o => {
        if (!o.active) return;
        o.x = img.x + (o.artX - GAME_W / 2) * k;
        o.y = img.y + (o.artY - GAME_H / 2) * k;
        o.setScale(o.artScaleX * k, o.artScaleY * k);
    });
}

// 霓虹招牌閃爍光暈（直接搬用《街友本色 I》質感）
function addNeonGlow(scene, signs, depth = 3) {
    const objs = [];
    (signs || []).forEach(sign => {
        const glow = scene.add.image(sign.x, sign.y, glowKey(scene, sign.color))
            .setDisplaySize(sign.w * 2.6 + 30, sign.h * 1.5 + 30)
            .setBlendMode(ADD)
            .setDepth(depth);
        const dim = scene.add.rectangle(sign.x, sign.y, sign.w, sign.h, 0x000000, 1)
            .setAlpha(0)
            .setDepth(depth);
        const base = Phaser.Math.FloatBetween(0.32, 0.46);
        glow.setAlpha(base);

        const flicker = () => {
            if (!glow.active) return;
            if (Math.random() < 0.12) {
                const steps = [[0, 0.05, 0.55], [60, base + 0.15, 0], [120, 0.08, 0.45], [190, base, 0]];
                steps.forEach(([delay, glowAlpha, dimAlpha]) => {
                    scene.time.delayedCall(delay, () => {
                        if (!glow.active) return;
                        glow.setAlpha(glowAlpha);
                        dim.setAlpha(dimAlpha);
                    });
                });
            } else {
                glow.setAlpha(base + Phaser.Math.FloatBetween(-0.06, 0.06));
            }
            scene.time.delayedCall(Phaser.Math.Between(140, 1100), flicker);
        };
        flicker();
        objs.push(trackArt(glow), trackArt(dim));
    });
    return objs;
}

function addLampGlow(scene, lamp, depth = 3) {
    if (!lamp) return [];
    const glow = scene.add.image(lamp.x, lamp.y, glowKey(scene, 0x9fe7ff))
        .setBlendMode(ADD)
        .setScale(1.1)
        .setAlpha(0.34)
        .setDepth(depth);
    scene.tweens.add({ targets: glow, alpha: 0.18, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return [trackArt(glow)];
}

function addRain(scene, opts = {}) {
    const density = opts.density ?? 1;
    return scene.add.particles(0, 0, 'fx-rain', {
        x: { min: -60, max: GAME_W + 20 },
        y: { min: -90, max: -20 },
        speedY: { min: 950, max: 1250 },
        speedX: { min: -150, max: -110 },
        rotate: 7,
        scaleX: 0.5,
        scaleY: { min: 0.5, max: 1.1 },
        alpha: { min: 0.1, max: 0.3 },
        lifespan: 1150,
        frequency: Math.round(22 / density),
        blendMode: ADD
    }).setDepth(opts.depth ?? 8);
}

// 乾淨明亮的百貨商圈微風光點（取代暗巷雨絲）
function addDaylightMotes(scene, opts = {}) {
    const density = opts.density ?? 1;
    return scene.add.particles(0, 0, 'fx-spark', {
        x: { min: 0, max: GAME_W },
        y: { min: 0, max: GAME_H * 0.72 },
        speedX: { min: -12, max: 18 },
        speedY: { min: -18, max: 8 },
        scale: { min: 0.14, max: 0.36 },
        alpha: { start: 0.38, end: 0 },
        lifespan: { min: 2200, max: 4200 },
        frequency: Math.round(280 / density),
        blendMode: ADD
    }).setDepth(opts.depth ?? 8);
}

// 輕盈晴空漫畫印刷質感（不再使用黑暗角與厚底片顆粒）
function addFilmFinish(scene, opts = {}) {
    const depth = opts.depth ?? 9;
    scene.add.image(GAME_W / 2, GAME_H / 2, 'fx-vignette')
        .setDisplaySize(GAME_W, GAME_H)
        .setAlpha(opts.vignette ?? 0.08)
        .setDepth(depth);
    const grain = scene.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'fx-grain')
        .setTileScale(0.6)
        .setAlpha(opts.grain ?? 0.04)
        .setDepth(depth);
    scene.time.addEvent({
        delay: 140,
        loop: true,
        callback: () => grain.setTilePosition(Phaser.Math.Between(0, 127), Phaser.Math.Between(0, 127))
    });
}

// 實境街拍取景框四角標記（《搭訕大師》專屬綜藝節目識別）
function drawViewfinderCorners(scene, x, y, w, h, opts = {}) {
    const len = opts.len ?? 24;
    const thick = opts.thick ?? 4;
    const color = opts.color ?? 0xffffff;
    const g = scene.add.graphics().setDepth(opts.depth ?? 11);
    const strokeSet = (c, lw, off) => {
        g.lineStyle(lw, c, opts.alpha ?? 0.92);
        // top-left
        g.lineBetween(x + off, y + off, x + len + off, y + off);
        g.lineBetween(x + off, y + off, x + off, y + len + off);
        // top-right
        g.lineBetween(x + w - len + off, y + off, x + w + off, y + off);
        g.lineBetween(x + w + off, y + off, x + w + off, y + len + off);
        // bottom-left
        g.lineBetween(x + off, y + h - len + off, x + off, y + h + off);
        g.lineBetween(x + off, y + h + off, x + len + off, y + h + off);
        // bottom-right
        g.lineBetween(x + w - len + off, y + h + off, x + w + off, y + h + off);
        g.lineBetween(x + w + off, y + h - len + off, x + w + off, y + h + off);
    };
    strokeSet(0x0f172a, thick + 3, 2);
    strokeSet(color, thick, 0);
    return g;
}

function setEmitting(emitter, on) {
    if (on && !emitter.emitting) emitter.start();
    else if (!on && emitter.emitting) emitter.stop();
}

function drawComicPanel(scene, x, y, w, h, opts = {}) {
    const depth = opts.depth ?? 20;
    const shadow = opts.shadow ?? 5;
    const parts = [];
    const g = scene.add.graphics().setDepth(depth);
    if (shadow) {
        g.fillStyle(0x0f172a, 0.9);
        g.fillRect(x + shadow, y + shadow, w, h);
    }
    g.fillStyle(opts.fill ?? PAPER, opts.alpha ?? 0.96);
    g.fillRect(x, y, w, h);
    parts.push(g);
    if (opts.halftone) {
        parts.push(scene.add.tileSprite(x + w / 2, y + h / 2, w, h, 'fx-halftone')
            .setTileScale(0.65)
            .setAlpha(0.65)
            .setDepth(depth));
    }
    const frame = scene.add.graphics().setDepth(depth);
    frame.lineStyle(opts.border ?? 3, 0x0f172a, 1);
    frame.strokeRect(x, y, w, h);
    if (opts.accent !== undefined) {
        frame.lineStyle(2, opts.accent, opts.accentAlpha ?? 0.92);
        frame.strokeRect(x + 4, y + 4, w - 8, h - 8);
    }
    parts.push(frame);
    return parts;
}

function addTagLabel(scene, x, y, label, opts = {}) {
    const text = scene.add.text(0, 0, label, {
        fontFamily: opts.fontFamily ?? FONT_UI,
        fontSize: opts.fontSize ?? '15px',
        fontStyle: '900',
        color: opts.color ?? '#ffffff'
    }).setOrigin(0.5);
    const padX = opts.padX ?? 13;
    const padY = opts.padY ?? 4;
    const w = text.width + padX * 2;
    const h = text.height + padY * 2;
    const shadow = opts.shadow ?? 4;
    const g = scene.add.graphics();
    if (shadow) {
        g.fillStyle(0x0f172a, 0.92);
        g.fillRect(-w / 2 + shadow, -h / 2 + shadow, w, h);
    }
    g.fillStyle(opts.fill ?? 0xe11d48, 1);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.lineStyle(opts.border ?? 3, 0x0f172a, 1);
    g.strokeRect(-w / 2, -h / 2, w, h);
    const tag = scene.add.container(x, y, [g, text]).setDepth(opts.depth ?? 21);
    if (opts.angle) tag.setAngle(opts.angle);
    tag.boxW = w;
    tag.boxH = h;
    return tag;
}

function createComicButton(scene, x, y, w, h, label, opts = {}) {
    const shadow = opts.shadow ?? 5;
    const g = scene.add.graphics();
    g.fillStyle(0x0f172a, 0.92);
    g.fillRect(-w / 2 + shadow, -h / 2 + shadow, w, h);
    g.fillStyle(opts.fill ?? 0xffd60a, 1);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle(0xffffff, opts.shine ?? 0.28);
    g.fillRect(-w / 2, -h / 2, w, h * 0.42);
    g.lineStyle(opts.border ?? 3.5, 0x0f172a, 1);
    g.strokeRect(-w / 2, -h / 2, w, h);
    const text = scene.add.text(0, 1, label, {
        fontFamily: FONT_UI,
        fontSize: opts.fontSize ?? '21px',
        fontStyle: '900',
        color: opts.color ?? '#0f172a'
    }).setOrigin(0.5);
    const parts = [g, text];
    if (opts.icon) parts.push(...placeIconBeforeText(scene, text, 0, 1, 0.5, opts.iconScale));
    const btn = scene.add.container(x, y, parts).setDepth(opts.depth ?? 25);
    btn.setSize(w, h).setInteractive({ useHandCursor: true });
    return btn;
}

function placeIconBeforeText(scene, text, x, y, originX = 0.5, iconScale = 1) {
    const icon = scene.add.image(0, y, 'icon-shades').setScale(iconScale * 0.68);
    const gap = 6;
    const left = x - (icon.displayWidth + gap + text.width) * originX;
    icon.x = left + icon.displayWidth / 2;
    text.setOrigin(0, 0.5).setPosition(left + icon.displayWidth + gap, y);
    if (text.depth) icon.setDepth(text.depth);
    return [icon];
}

function wrapCJK(text, font, maxWidth) {
    const ctx = wrapCJK.ctx || (wrapCJK.ctx = document.createElement('canvas').getContext('2d'));
    ctx.font = font;
    return text.split('\n').map(para => {
        const lines = [];
        let line = '';
        for (const ch of para) {
            if (line && ctx.measureText(line + ch).width > maxWidth) {
                lines.push(line);
                line = ch;
            } else {
                line += ch;
            }
        }
        lines.push(line);
        return lines.join('\n');
    }).join('\n');
}

function splitShout(line) {
    const chars = Array.from(line);
    let best = line;
    let bestMax = chars.length;
    chars.forEach((ch, i) => {
        if (ch !== '！' || i === chars.length - 1) return;
        const longest = Math.max(i + 1, chars.length - i - 1);
        if (longest < bestMax) {
            bestMax = longest;
            best = `${chars.slice(0, i + 1).join('')}\n${chars.slice(i + 1).join('')}`;
        }
    });
    return best;
}

function drawShoutBurst(g, w, h, tail) {
    const spikes = 16;
    const pts = [];
    for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 1 + ((i * 7) % 5) * 0.025 : 0.8;
        pts.push({ x: Math.cos(a) * (w / 2) * r, y: Math.sin(a) * (h / 2) * r });
    }
    const tailPts = [
        { x: tail.baseX - 24, y: tail.baseY },
        { x: tail.baseX + 24, y: tail.baseY },
        { x: tail.x, y: tail.y }
    ];
    const offset = (list, d) => list.map(p => ({ x: p.x + d, y: p.y + d }));
    g.fillStyle(0x000000, 0.85);
    g.fillPoints(offset(tailPts, 6), true);
    g.fillPoints(offset(pts, 7), true);
    g.fillStyle(0xffffff, 1);
    g.fillPoints(tailPts, true);
    g.lineStyle(4, 0x000000, 1);
    g.strokePoints(tailPts, true, true);
    g.fillStyle(0xffffff, 1);
    g.fillPoints(pts, true);
    g.fillStyle(0xfde047, 1);
    g.fillPoints(pts.map(p => ({ x: p.x * 0.82, y: p.y * 0.82 })), true);
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(0, 0, w * 0.74, h * 0.62);
    g.lineStyle(4, 0x000000, 1);
    g.strokePoints(pts, true, true);
}

function loadWebFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    const sample = [
        '搭訕大師社死實戰班都會捷運站點擊進入遊戲跳過劇情繼續挑戰古龍水殘量剩餘時間總分尬度黃金聊得來區學分結算分享戰績',
        '壓住此處不放啟動自信話術太尬前要閉嘴降溫冷場尷尬再挑戰一次回到遊戲封面',
        '台北西門町紅樓六號出口彩虹地景廣場漢中街成都路二段徒步區萬年商業大樓影城阿宗麵線香香炸雞黑糖珍奶幸福美妝藥妝免稅買一送一時尚沙龍麻辣鍋拍貼機夾娃娃機刺青潮流運動球鞋日系百貨星聚歡唱鐘錶模型美食板南線',
        ...WEIRD_TARGETS.map(t => t.name + t.subtitle + t.desc + t.difficultyLabel)
    ].join('');
    const jobs = [500, 700, 900].flatMap(weight => [
        document.fonts.load(`${weight} 20px "Noto Sans TC"`, sample),
        document.fonts.load(`${weight === 900 ? 800 : 700} 20px "Plus Jakarta Sans"`, 'Mr. Johnson: Pickup Master Combo 0123456789.s%x()|+-NT$ REC ON AIR')
    ]).map(p => p.catch(() => { }));
    return Promise.race([Promise.all(jobs), new Promise(resolve => setTimeout(resolve, 2500))]);
}
