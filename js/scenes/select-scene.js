// ----------------------------------------------------------------------------
// SCENE D: WEIRD TARGET SELECTION (明亮捷運站百貨廣場 + 漫畫頭像拉線熱點)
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
        this.cameras.main.fadeIn(350, 0, 0, 0);

        addArtImage(this, 'bg-plaza', 0);
        addDaylightMotes(this, { density: 0.7 });
        addFilmFinish(this, { vignette: 0.2, grain: 0.1 });

        // Top Header Comic Panel
        drawComicPanel(this, 14, 48, W - 28, 76, { fill: PAPER, alpha: 0.97, shadow: 6, halftone: true, depth: 20 });
        const headTxt = this.add.text(W / 2, 74, '請選擇你要扮演的「怪人學生」', {
            fontFamily: FONT_UI,
            fontSize: '19px',
            fontStyle: '900',
            color: '#b91c1c'
        }).setOrigin(0.5).setDepth(21);
        placeIconBeforeText(this, headTxt, W / 2, 74, 0.5, 0.85);
        this.add.text(W / 2, 102, '選好後會和其他怪人一起到捷運站前集合聽訓！', {
            fontFamily: FONT_UI,
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#44403c'
        }).setOrigin(0.5).setDepth(21);

        // Clean framed comic avatar hotspots standing across the bright MRT plaza
        this.hotspots = WEIRD_TARGETS.map((target, idx) => {
            const { x, y } = target.plazaPos;
            const color = target.accentHex;
            const avKey = this.textures.exists(`img-avatar-${target.id}`) ? `img-avatar-${target.id}` : `avatar-${target.id}`;
            const avScale = this.textures.exists(`img-avatar-${target.id}`) ? 0.44 : 0.52;

            const glow = this.add.image(x, y, glowKey(this, color)).setBlendMode(ADD).setScale(0.95).setAlpha(0.45).setDepth(10);
            const shadow = this.add.rectangle(x + 4, y + 4, 78, 78, 0x000000, 0.7).setDepth(10.5);
            const frame = this.add.rectangle(x, y, 78, 78, 0x0b0e14, 1).setStrokeStyle(3.5, color, 1).setDepth(11);
            const avatar = this.add.image(x, y, avKey).setScale(avScale).setDepth(11.5);
            const outerInk = this.add.rectangle(x, y, 81, 81).setStrokeStyle(2.5, 0x000000, 1).setDepth(12);

            const tagY = y + (target.tagOffsetY || -54);
            const leader = this.add.graphics().setDepth(11);
            leader.lineStyle(4, 0x000000, 0.9);
            leader.lineBetween(x, y - 39, x, tagY + 13);
            leader.lineStyle(2, 0xffffff, 1);
            leader.lineBetween(x, y - 39, x, tagY + 13);

            const tag = this.add.circle(x, tagY, 13, color, 1).setStrokeStyle(3, 0x000000).setDepth(13);
            const num = this.add.text(x, tagY, `${idx + 1}`, {
                fontFamily: FONT_NUM,
                fontSize: '17px',
                fontStyle: '900',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5).setDepth(14);

            const namePlate = this.add.text(x, y + 48, target.shortName, {
                fontFamily: FONT_UI,
                fontSize: '11.5px',
                fontStyle: '900',
                color: '#fef3c7',
                stroke: '#000000',
                strokeThickness: 4
            }).setOrigin(0.5).setDepth(14);

            const hit = this.add.circle(x, y, 44, 0x000000, 0).setInteractive({ useHandCursor: true }).setDepth(15);
            hit.on('pointerover', () => {
                this.setHover(idx);
                this.scrollCardIntoView(idx);
            });
            hit.on('pointerout', () => this.setHover(-1));
            hit.on('pointerdown', () => this.selectTarget(target));

            this.tweens.add({ targets: [shadow, frame, avatar, outerInk], y: '-=4', duration: 1400 + idx * 140, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
            this.tweens.add({ targets: glow, alpha: 0.25, duration: 750, yoyo: true, repeat: -1 });

            return { glow, tag, num, frame, avatar, outerInk, namePlate, cardHi: null };
        });

        this.createCardList();
    }

    createCardList() {
        const W = GAME_W;
        const H = GAME_H;
        const cardH = 72;
        const gap = 6;
        const slot = cardH + gap;
        const visibleCards = 4.5;
        const count = WEIRD_TARGETS.length;
        const contentH = count * cardH + (count - 1) * gap;
        const scrollable = count > visibleCards;
        const viewTop = scrollable
            ? H - (Math.floor(visibleCards) * slot + cardH * (visibleCards % 1))
            : H - 14 - contentH;

        this.scroller = {
            top: viewTop,
            cardH,
            slot,
            count,
            scroll: 0,
            maxScroll: scrollable ? contentH - (H - 14 - viewTop) : 0,
            vel: 0,
            drag: null,
            tween: null
        };
        this.hoverIdx = -1;

        this.cardList = this.add.container(0, viewTop).setDepth(20);
        WEIRD_TARGETS.forEach((t, idx) => {
            const cy = idx * slot + cardH / 2;
            const color = t.accentHex;
            const cardHi = this.add.rectangle(W / 2, cy, W - 28, cardH, 0xffffff, 1).setAlpha(0);
            this.hotspots[idx].cardHi = cardHi;

            const descFont = `bold 11.5px ${FONT_UI}`;
            const wrappedDesc = wrapCJK(t.desc, descFont, W - 138);
            const avKey = this.textures.exists(`img-avatar-${t.id}`) ? `img-avatar-${t.id}` : `avatar-${t.id}`;
            const avScale = this.textures.exists(`img-avatar-${t.id}`) ? 0.34 : 0.39;

            const frame = this.add.rectangle(54, cy, 56, 56, 0x0b0e14, 1).setStrokeStyle(2.5, color, 1);

            this.cardList.add([
                ...drawComicPanel(this, 14, cy - cardH / 2, W - 28, cardH, { fill: 0x0e1218, alpha: 0.94, shadow: 5 }),
                this.add.rectangle(14, cy, 8, cardH, color, 1).setOrigin(0, 0.5),
                frame,
                this.add.image(54, cy, avKey).setScale(avScale),
                cardHi,
                this.add.text(92, cy - 27, `${idx + 1}. ${t.name}`, {
                    fontFamily: FONT_UI,
                    fontSize: '15.5px',
                    fontStyle: '900',
                    color: '#ffffff'
                }),
                this.add.text(W - 26, cy - 25, `${t.difficultyLabel} ${t.stars} | x${t.scoreMultiplier.toFixed(1)}`, {
                    fontFamily: FONT_UI,
                    fontSize: '11.5px',
                    fontStyle: 'bold',
                    color: t.badgeColor
                }).setOrigin(1, 0),
                this.add.text(92, cy - 1, wrappedDesc, {
                    fontFamily: FONT_UI,
                    fontSize: '11.5px',
                    color: '#a8a29e',
                    lineSpacing: 3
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
                if (!drag.moved && Math.abs(y - drag.startY) > 8) {
                    drag.moved = true;
                    this.setHover(-1);
                }
                if (drag.moved) {
                    const now = this.time.now;
                    const dt = Math.max(1, now - drag.lastT);
                    this.scroller.vel = 0.7 * ((drag.lastY - y) / dt) + 0.3 * this.scroller.vel;
                    drag.lastY = y;
                    drag.lastT = now;
                    this.setListScroll(drag.startScroll - (y - drag.startY));
                }
            } else if (!pointer.isDown && y >= this.scroller.top) {
                this.setHover(this.cardAt(y));
            } else if (y >= this.scroller.top) {
                this.setHover(-1);
            }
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
            this.scroller.drag = null;
            this.scroller.vel = 0;
            this.setHover(-1);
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
        this.add.rectangle(W - 5, trackTop, 3, trackH, 0xffffff, 0.12).setOrigin(0.5, 0).setDepth(24);
        this.scrollThumb = this.add.rectangle(W - 5, trackTop, 3, thumbH, 0xffffff, 0.6).setOrigin(0.5, 0).setDepth(24);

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

    toWorldY(pointer) {
        return this.cameras.main.getWorldPoint(pointer.x, pointer.y).y;
    }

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
        if (this.scrollThumb) {
            this.scrollThumb.y = list.thumbRange.top + list.thumbRange.travel * (list.scroll / list.maxScroll);
        }
    }

    stopListMotion() {
        this.scroller.vel = 0;
        if (this.scroller.tween) {
            this.scroller.tween.stop();
            this.scroller.tween = null;
        }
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
            from: list.scroll,
            to: Phaser.Math.Clamp(target, 0, list.maxScroll),
            duration: 220,
            ease: 'Sine.easeOut',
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
        h.cardHi.setAlpha(on ? 0.1 : 0);
        h.tag.setScale(on ? 1.25 : 1);
        h.num.setScale(on ? 1.25 : 1);
        h.glow.setScale(on ? 1.25 : 0.95);
    }

    selectTarget(target) {
        if (this.picking) return;
        this.picking = true;
        GAME_STATE.selectedTarget = target;
        audioEngine.playSprayClick();

        const W = GAME_W;
        const H = GAME_H;
        this.cameras.main.flash(180, 255, 240, 200);

        const veil = this.add.rectangle(W / 2, H / 2, W, H, 0x0f172a, 0.72).setDepth(45).setAlpha(0);
        const avKey = this.textures.exists(`img-avatar-${target.id}`) ? `img-avatar-${target.id}` : `avatar-${target.id}`;
        const card = this.add.container(W / 2, 420, [
            this.add.rectangle(8, 8, 320, 320, 0x000000, 0.85),
            this.add.rectangle(0, 0, 320, 320, 0xf2e8cf, 1).setStrokeStyle(6, 0x000000),
            this.add.image(0, 0, avKey).setDisplaySize(294, 294),
            this.add.rectangle(0, 0, 294, 294).setStrokeStyle(3, target.accentHex)
        ]).setDepth(50).setAlpha(0).setScale(0.8);

        const captionTop = H - 196;
        const caption = [
            ...drawComicPanel(this, 20, captionTop, W - 40, 134, { fill: PAPER, alpha: 0.98, shadow: 7, halftone: true, depth: 60 }),
            this.add.text(W / 2, captionTop + 44, `🎭 你選擇扮演【${target.name}】`, {
                fontFamily: FONT_UI,
                fontSize: '21px',
                fontStyle: '900',
                color: '#b91c1c'
            }).setOrigin(0.5).setDepth(61),
            this.add.text(W / 2, captionTop + 88, `準備跟其他五位怪人學員\n一起前往明亮的捷運站前集合！`, {
                fontFamily: FONT_UI,
                fontSize: '15px',
                fontStyle: 'bold',
                color: INK,
                align: 'center',
                lineSpacing: 6
            }).setOrigin(0.5).setDepth(61)
        ];
        caption.forEach(o => o.setAlpha(0));

        this.tweens.add({ targets: veil, alpha: 1, duration: 200 });
        this.tweens.add({ targets: card, alpha: 1, scale: 1, duration: 280, ease: 'Back.easeOut' });
        this.tweens.add({
            targets: caption,
            alpha: 1,
            delay: 140,
            duration: 240,
            onComplete: () => {
                this.time.delayedCall(950, () => {
                    this.cameras.main.fadeOut(260, 0, 0, 0);
                    this.time.delayedCall(270, () => this.scene.start('BriefingScene'));
                });
            }
        });
    }
}
