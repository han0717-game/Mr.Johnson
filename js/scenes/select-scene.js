// ----------------------------------------------------------------------------
// SCENE D: SELECT CHARACTER SCENE（明亮捷運百貨廣場＋6 位全身站立怪人學員＋名單卡片）
// ----------------------------------------------------------------------------
class SelectTargetScene extends Phaser.Scene {
    constructor() {
        super({ key: 'SelectTargetScene' });
    }

    create() {
        setupView(this);
        const W = GAME_W;
        const H = GAME_H;
        this.picking = false;
        this.cameras.main.fadeIn(320, 224, 242, 254);

        addArtImage(this, 'bg-plaza', 0);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.06, grain: 0.03 });
        drawViewfinderCorners(this, 14, 14, W - 28, H - 28, { len: 22, color: 0xffffff, depth: 9 });

        // Top Header Comic Panel (陽光奶油白 + 晴空藍雙框)
        drawComicPanel(this, 14, 48, W - 28, 76, { fill: PAPER, alpha: 0.97, accent: 0x0284c7, shadow: 6, halftone: true, depth: 20 });
        const headTxt = this.add.text(W / 2, 74, '請選擇你要扮演的「單身直男學員」', {
            fontFamily: FONT_UI, fontSize: '19px', fontStyle: '900', color: '#e11d48'
        }).setOrigin(0.5).setDepth(21);
        placeIconBeforeText(this, headTxt, W / 2, 74, 0.5, 0.85);
        this.add.text(W / 2, 102, wrapCJK('每位學員都有專屬尷尬台詞，越怪越容易大社死、衝高節目熱度倍率！', `bold 11.8px ${FONT_UI}`, W - 56), {
            fontFamily: FONT_UI, fontSize: '11.8px', fontStyle: 'bold', color: '#334155', align: 'center'
        }).setOrigin(0.5).setDepth(21);

        // 放大兩排交錯站立在西門站 6 號出口彩虹地景與紅灰地磚上的 6 位可選學員
        const standSlots = [
            { x: 86, y: 486, h: 248, d: 10.2 },
            { x: 266, y: 480, h: 248, d: 10.1 },
            { x: 446, y: 488, h: 248, d: 10.2 },
            { x: 146, y: 634, h: 276, d: 11.4 },
            { x: 300, y: 638, h: 276, d: 11.5 },
            { x: 454, y: 634, h: 276, d: 11.4 }
        ];
        this.hotspots = WEIRD_TARGETS.map((target, idx) => {
            const sl = standSlots[idx];
            const color = target.accentHex;
            const sk = ComicSprites.studentKey(this, target.id, 'idle');
            const dispH = ComicSprites.targetHeight(target.id, sl.h);
            const baseScale = ComicSprites.scaleForHeight(this, sk.key, sk.isReal, dispH);
            const originY = sk.isReal ? 1 : FULL_SIZE.footY / FULL_SIZE.h;

            const groundShadow = this.add.ellipse(sl.x, sl.y, dispH * 0.44, 20, 0x0f172a, 0.36).setDepth(sl.d - 0.5);
            const glow = this.add.image(sl.x, sl.y - dispH * 0.48, glowKey(this, color)).setBlendMode(ADD).setScale(1.32).setAlpha(0.28).setDepth(sl.d - 0.2);
            const spr = this.add.image(sl.x, sl.y, sk.key)
                .setOrigin(0.5, originY)
                .setScale(baseScale)
                .setDepth(sl.d);

            const tagY = sl.y - dispH - 14;
            const tag = this.add.circle(sl.x, tagY, 15, color, 1).setStrokeStyle(3, 0x0f172a).setDepth(13);
            const num = this.add.text(sl.x, tagY, `${idx + 1}`, {
                fontFamily: FONT_NUM, fontSize: '18px', fontStyle: '800', color: '#ffffff', stroke: '#0f172a', strokeThickness: 4.5
            }).setOrigin(0.5).setDepth(14);

            const namePlate = this.add.text(sl.x, sl.y + 10, target.shortName, {
                fontFamily: FONT_UI, fontSize: '12.5px', fontStyle: '900', color: '#ffffff', stroke: '#0f172a', strokeThickness: 4.5
            }).setOrigin(0.5).setDepth(14);

            const hit = this.add.rectangle(sl.x, sl.y - dispH * 0.5, 110, dispH, 0x000000, 0)
                .setInteractive({ useHandCursor: true }).setDepth(15);
            hit.on('pointerover', () => {
                this.setHover(idx);
                this.scrollCardIntoView(idx);
            });
            hit.on('pointerout', () => this.setHover(-1));
            hit.on('pointerdown', () => this.selectTarget(target));

            this.tweens.add({
                targets: spr, scaleY: baseScale * 1.02,
                duration: 1100 + idx * 140, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });

            return { glow, tag, num, spr, baseScale, groundShadow, namePlate, cardHi: null };
        });

        this.createCardList();
    }

    createCardList() {
        const W = GAME_W;
        const H = GAME_H;
        const cardH = 74;
        const gap = 6;
        const slot = cardH + gap;
        const visibleCards = 3.65;
        const count = WEIRD_TARGETS.length;
        const contentH = count * cardH + (count - 1) * gap;
        const scrollable = count > visibleCards;
        const viewTop = scrollable
            ? H - (Math.floor(visibleCards) * slot + cardH * (visibleCards % 1))
            : H - 14 - contentH;

        this.scroller = {
            top: viewTop, cardH, slot, count, scroll: 0,
            maxScroll: scrollable ? contentH - (H - 14 - viewTop) : 0,
            vel: 0, drag: null, tween: null
        };
        this.hoverIdx = -1;

        this.cardList = this.add.container(0, viewTop).setDepth(20);
        WEIRD_TARGETS.forEach((t, idx) => {
            const cy = idx * slot + cardH / 2;
            const color = t.accentHex;
            const cardHi = this.add.rectangle(W / 2, cy, W - 28, cardH, 0x0284c7, 1).setAlpha(0);
            this.hotspots[idx].cardHi = cardHi;

            const descFont = `bold 11.5px ${FONT_UI}`;
            const wrappedDesc = wrapCJK(t.desc, descFont, W - 144);
            const hasRealAv = ComicSprites.hasValidTex(this, `img-avatar-${t.id}`);
            const avKey = hasRealAv ? `img-avatar-${t.id}` : `avatar-${t.id}`;
            const avImg = this.textures.get(avKey).getSourceImage();
            const avScale = 58 / Math.max(1, (avImg && avImg.width) ? avImg.width : 140);

            const frame = this.add.rectangle(56, cy, 60, 60, 0xe0f2fe, 1).setStrokeStyle(3, color, 1);

            this.cardList.add([
                ...drawComicPanel(this, 14, cy - cardH / 2, W - 28, cardH, { fill: PAPER, alpha: 0.97, shadow: 4, border: 2.5 }),
                this.add.rectangle(14, cy, 9, cardH, color, 1).setOrigin(0, 0.5),
                frame,
                this.add.image(56, cy, avKey).setScale(avScale),
                cardHi,
                this.add.text(96, cy - 27, `${idx + 1}. ${t.name}`, {
                    fontFamily: FONT_UI, fontSize: '15.5px', fontStyle: '900', color: '#0f172a'
                }),
                this.add.text(W - 26, cy - 25, `${t.difficultyLabel} ${t.stars} | x${t.scoreMultiplier.toFixed(1)}`, {
                    fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: '900', color: '#0f172a',
                    backgroundColor: t.badgeColor, padding: { x: 5, y: 1 }
                }).setOrigin(1, 0),
                this.add.text(96, cy - 2, wrappedDesc, {
                    fontFamily: FONT_UI, fontSize: '11.5px', fontStyle: 'bold', color: '#475569', lineSpacing: 3
                })
            ]);
        });

        const zone = this.add.zone(W / 2, (viewTop + H) / 2, W, H - viewTop).setInteractive({ useHandCursor: true }).setDepth(23);
        zone.on('pointerdown', (pointer) => {
            if (this.picking) return;
            this.stopListMotion();
            const y = this.toWorldY(pointer);
            this.scroller.drag = { startY: y, lastY: y, lastT: this.time.now, startScroll: this.scroller.scroll, idx: this.cardAt(y), moved: false };
            this.setHover(this.scroller.drag.idx);
        });
        this.input.on('pointermove', (pointer) => {
            const y = this.toWorldY(pointer);
            const drag = this.scroller.drag;
            if (drag && pointer.isDown) {
                if (!drag.moved && Math.abs(y - drag.startY) > 12) { drag.moved = true; this.setHover(-1); }
                if (drag.moved) {
                    const now = this.time.now;
                    const dt = Math.max(1, now - drag.lastT);
                    this.scroller.vel = 0.7 * ((drag.lastY - y) / dt) + 0.3 * this.scroller.vel;
                    drag.lastY = y; drag.lastT = now;
                    this.setListScroll(drag.startScroll - (y - drag.startY));
                }
            } else if (!pointer.isDown && y >= this.scroller.top) this.setHover(this.cardAt(y));
            else if (y >= this.scroller.top) this.setHover(-1);
        });
        const release = (pointer) => {
            const drag = this.scroller.drag;
            if (!drag) return;
            this.scroller.drag = null;
            if (!drag.moved || this.time.now - drag.lastT > 80) this.scroller.vel = 0;
            if (drag.moved) return;
            const idx = this.cardAt(this.toWorldY(pointer));
            if (idx >= 0 && idx === drag.idx) this.selectTarget(WEIRD_TARGETS[idx]);
            else this.setHover(-1);
        };
        this.input.on('pointerup', release);
        this.input.on('pointerupoutside', release);
        zone.on('pointerout', () => { if (!this.scroller.drag) this.setHover(-1); });

        const cancelDrag = () => {
            if (!this.scroller.drag) return;
            this.scroller.drag = null; this.scroller.vel = 0; this.setHover(-1);
        };
        const onVisibility = () => { if (document.hidden) cancelDrag(); };
        window.addEventListener('blur', cancelDrag);
        document.addEventListener('visibilitychange', onVisibility);
        this.events.once('shutdown', () => {
            window.removeEventListener('blur', cancelDrag);
            document.removeEventListener('visibilitychange', onVisibility);
        });

        if (!scrollable) return;
        const maskShape = this.make.graphics({ add: false });
        maskShape.fillStyle(0xffffff, 1).fillRect(0, viewTop - 3, W, H - viewTop + 3);
        this.cardList.setMask(maskShape.createGeometryMask());

        const trackTop = viewTop + 4;
        const trackH = H - 18 - trackTop;
        const thumbH = Math.max(28, trackH * (H - 14 - viewTop) / contentH);
        this.scroller.thumbRange = { top: trackTop, travel: trackH - thumbH };
        this.add.rectangle(W - 5, trackTop, 3, trackH, 0x0f172a, 0.14).setOrigin(0.5, 0).setDepth(24);
        this.scrollThumb = this.add.rectangle(W - 5, trackTop, 3, thumbH, 0x0284c7, 0.85).setOrigin(0.5, 0).setDepth(24);

        this.input.on('wheel', (pointer, over, dx, dy) => {
            if (this.picking || this.scroller.drag) return;
            const y = this.toWorldY(pointer);
            if (y < this.scroller.top) return;
            this.stopListMotion();
            const lineMode = pointer.event && pointer.event.deltaMode === 1;
            this.setListScroll(this.scroller.scroll + (lineMode ? dy * 24 : dy) * 0.65);
            this.setHover(this.cardAt(y));
        });
    }

    update(time, delta) {
        const list = this.scroller;
        if (!list || list.drag || list.vel === 0) return;
        this.setListScroll(list.scroll + list.vel * delta);
        list.vel *= Math.pow(0.994, delta);
        if (Math.abs(list.vel) < 0.02 || list.scroll <= 0 || list.scroll >= list.maxScroll) list.vel = 0;
    }

    toWorldY(pointer) { return this.cameras.main.getWorldPoint(pointer.x, pointer.y).y; }

    cardAt(worldY) {
        const { top, scroll, slot, cardH, count } = this.scroller;
        const y = worldY - top + scroll;
        const idx = Math.floor(y / slot);
        if (idx < 0 || idx >= count || y - idx * slot > cardH) return -1;
        return idx;
    }

    setListScroll(value) {
        const list = this.scroller;
        list.scroll = Phaser.Math.Clamp(value, 0, list.maxScroll);
        this.cardList.y = list.top - list.scroll;
        if (this.scrollThumb) this.scrollThumb.y = list.thumbRange.top + list.thumbRange.travel * (list.scroll / list.maxScroll);
    }

    stopListMotion() {
        this.scroller.vel = 0;
        if (this.scroller.tween) { this.scroller.tween.stop(); this.scroller.tween = null; }
    }

    scrollCardIntoView(idx) {
        const list = this.scroller;
        if (!list.maxScroll || list.drag) return;
        const cardTop = idx * list.slot;
        const viewH = GAME_H - 14 - list.top;
        let target = list.scroll;
        if (cardTop < list.scroll) target = cardTop;
        else if (cardTop + list.cardH > list.scroll + viewH) target = cardTop + list.cardH - viewH;
        if (target === list.scroll) return;
        this.stopListMotion();
        list.tween = this.tweens.addCounter({
            from: list.scroll, to: Phaser.Math.Clamp(target, 0, list.maxScroll),
            duration: 220, ease: 'Sine.easeOut',
            onUpdate: (tw) => this.setListScroll(tw.getValue()),
            onComplete: () => { list.tween = null; }
        });
    }

    setHover(idx) {
        if (idx === this.hoverIdx) return;
        if (this.hoverIdx >= 0) this.highlight(this.hoverIdx, false);
        this.hoverIdx = idx;
        if (idx >= 0) this.highlight(idx, true);
    }

    highlight(idx, on) {
        const h = this.hotspots[idx];
        h.cardHi.setAlpha(on ? 0.12 : 0);
        h.tag.setScale(on ? 1.25 : 1);
        h.num.setScale(on ? 1.25 : 1);
        h.spr.setScale(h.baseScale * (on ? 1.12 : 1));
        h.glow.setAlpha(on ? 0.72 : 0.32);
    }

    selectTarget(target) {
        if (this.picking) return;
        this.picking = true;
        GAME_STATE.selectedTarget = target;
        audioEngine.playSprayClick();

        const W = GAME_W;
        const H = GAME_H;
        this.cameras.main.flash(180, 255, 240, 200);

        const veil = this.add.rectangle(W / 2, H / 2, W, H, 0x0284c7, 0.62).setDepth(45).setAlpha(0);
        const hKey = ComicSprites.studentKey(this, target.id, 'talk');
        const hDispH = ComicSprites.targetHeight(target.id, 470);
        const hScale = ComicSprites.scaleForHeight(this, hKey.key, hKey.isReal, hDispH);
        const hero = this.add.image(W / 2, 720, hKey.key)
            .setOrigin(0.5, hKey.isReal ? 1 : FULL_SIZE.footY / FULL_SIZE.h)
            .setScale(hScale * 0.92).setDepth(50).setAlpha(0);

        const captionTop = H - 196;
        const caption = [
            ...drawComicPanel(this, 20, captionTop, W - 40, 134, { fill: PAPER, alpha: 0.98, accent: 0x0284c7, shadow: 7, halftone: true, depth: 60 }),
            this.add.text(W / 2, captionTop + 44, `🎭 你選擇扮演【${target.name}】`, {
                fontFamily: FONT_UI, fontSize: '21px', fontStyle: '900', color: '#e11d48'
            }).setOrigin(0.5).setDepth(61),
            this.add.text(W / 2, captionTop + 88, `準備跟其他五位搞笑學員\n一起前往徒步區廣場集合挑戰！`, {
                fontFamily: FONT_UI, fontSize: '15px', fontStyle: 'bold', color: INK, align: 'center', lineSpacing: 6
            }).setOrigin(0.5).setDepth(61)
        ];
        caption.forEach(o => o.setAlpha(0));

        this.tweens.add({ targets: veil, alpha: 1, duration: 200 });
        this.tweens.add({ targets: hero, alpha: 1, scale: hScale, duration: 300, ease: 'Back.easeOut' });
        this.tweens.add({
            targets: caption, alpha: 1, delay: 140, duration: 240,
            onComplete: () => {
                this.time.delayedCall(920, () => {
                    this.cameras.main.fadeOut(260, 224, 242, 254);
                    this.time.delayedCall(270, () => this.scene.start('BriefingScene'));
                });
            }
        });
    }
}
