/**
 * ============================================================================
 * 7. INITIALIZE PHASER 3 GAME, AD BAR LAYOUT & GUARDS
 * ============================================================================
 */
let phaserGame = null;
let adBlockDetected = false;

function silenceAllMedia() {
    audioEngine.setTalkSound(false);
    if (audioEngine.ctx && audioEngine.ctx.state === 'running') {
        audioEngine.ctx.suspend().catch(() => { });
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

function setupMobileAudioUnlock() {
    const unlock = () => {
        if (adBlockDetected) return;
        audioEngine.init();
        if (audioEngine.bgmWanted && !audioEngine.isPlayingBGM) {
            audioEngine.startContinuousBGM();
        }
        if (audioEngine.ctx && audioEngine.ctx.state === 'running') {
            window.removeEventListener('pointerdown', unlock, true);
            window.removeEventListener('touchstart', unlock, true);
            window.removeEventListener('click', unlock, true);
            window.removeEventListener('keydown', unlock, true);
        }
    };
    window.addEventListener('pointerdown', unlock, { passive: true, capture: true });
    window.addEventListener('touchstart', unlock, { passive: true, capture: true });
    window.addEventListener('click', unlock, { passive: true, capture: true });
    window.addEventListener('keydown', unlock, { passive: true, capture: true });
}

function setupVisibilityGuard() {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            silenceAllMedia();
        } else if (!adBlockDetected) {
            audioEngine.init();
            if (audioEngine.bgmWanted && !audioEngine.isPlayingBGM) {
                audioEngine.startContinuousBGM();
            }
        }
    });
}

/**
 * 底部固定橫幅廣告（468x60）：螢幕比 468px 窄時（手機直向）等比例縮小，避免左右被裁切，
 * 並同步更新 --ad-slot-h 讓 #game-wrapper 扣掉實際廣告高度，重新置中 Phaser 畫布。
 */
function setupAdBarLayout() {
    const AD_W = 468;
    const AD_H = 60;

    const refreshPhaserScale = () => {
        if (phaserGame && phaserGame.scale) {
            phaserGame.scale.getParentBounds();
            phaserGame.scale.refresh();
        }
    };

    const fitAdBar = () => {
        const adSlot = document.getElementById('ad-slot');
        if (!adSlot) return;
        const vw = document.documentElement.clientWidth || window.innerWidth;
        const scale = Math.min(1, vw / AD_W);
        adSlot.style.transform = scale < 1 ? `scale(${scale})` : '';
        document.documentElement.style.setProperty('--ad-slot-h', `${Math.ceil(AD_H * scale)}px`);
        refreshPhaserScale();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fitAdBar, { once: true });
    } else {
        fitAdBar();
    }
    window.addEventListener('resize', fitAdBar);
    window.addEventListener('orientationchange', () => {
        fitAdBar();
        setTimeout(fitAdBar, 200);
    });
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', fitAdBar);
    }

    const container = document.getElementById('phaser-container');
    if (container && window.ResizeObserver) {
        new ResizeObserver(refreshPhaserScale).observe(container);
    }

    return fitAdBar;
}

/**
 * 禁止開啟廣告遮蔽器：與《街友本色 I》相同的四層偵測（底部廣告腳本載入失敗、廣告網域連線測試、
 * EasyList 誘餌元素、#ad-bar DOM 狀態）；確認非單純斷線後蓋上提示畫面並停止遊戲。
 */
function setupAdBlockGuard() {
    const overlay = document.getElementById('guard-overlay');
    if (!overlay) return;

    // 本地開發／雙擊開檔時略過擋廣告遮罩，避免本機測試或舊 Service Worker 誤擋畫面；正式上線網域仍完整啟用四層偵測
    const isLocalDev = IS_LOCAL_FILE || /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname);
    if (isLocalDev) return;

    const reloadBtn = document.getElementById('guard-reload-btn');
    if (reloadBtn) reloadBtn.addEventListener('click', () => location.reload());

    let bait = null;
    let checkTimer = null;

    const activateBlock = (reason) => {
        if (adBlockDetected) return;
        adBlockDetected = true;
        console.warn('[AdGuard] 已觸發遮罩：', reason || 'unknown');
        if (checkTimer) {
            clearInterval(checkTimer);
            checkTimer = null;
        }
        overlay.hidden = false;
        const wrapper = document.getElementById('game-wrapper');
        if (wrapper) {
            wrapper.inert = true;
            wrapper.style.display = 'none';
        }
        overlay.focus();
        if (phaserGame) {
            if (phaserGame.input) phaserGame.input.enabled = false;
            phaserGame.pause();
        }
        silenceAllMedia();
    };

    const confirmOnlineThenBlock = (reason) => {
        if (adBlockDetected || navigator.onLine === false) return;
        if (!window.fetch) {
            activateBlock(reason);
            return;
        }
        const isRemoteHttp = !IS_LOCAL_FILE && !/^(localhost|127\.0\.0\.1|\[::1\])$/i.test(location.hostname);
        const pingUrl = isRemoteHttp
            ? `${location.pathname}?ping=${Date.now()}`
            : 'https://cdn.jsdelivr.net/npm/phaser@3.60.0/package.json';
        const pingOpts = isRemoteHttp
            ? { method: 'HEAD', cache: 'no-store' }
            : { method: 'HEAD', mode: 'no-cors', cache: 'no-store' };
        fetch(pingUrl, pingOpts)
            .then(r => {
                if ((!isRemoteHttp || r.ok || r.status > 0) && navigator.onLine !== false) activateBlock(reason);
            })
            .catch(() => { });
    };

    // 1. 監聽底部實際廣告腳本（bauval.org）是否被攔截
    window.addEventListener('error', (e) => {
        const t = e && e.target;
        if (t && t.tagName === 'SCRIPT' && /bauval\.org/i.test(t.src || '')) {
            confirmOnlineThenBlock('bauval-script-error');
        }
    }, true);

    // 2. 建立擋廣告規則（EasyList 等）會自動隱藏的誘餌元素
    const ensureBait = () => {
        if (bait || !document.body) return;
        bait = document.createElement('div');
        bait.className = 'adsbox ad-banner ad-placement pub_300x250 textads banner-ads';
        bait.setAttribute('aria-hidden', 'true');
        bait.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:300px;height:250px;pointer-events:none;';
        bait.innerHTML = '&nbsp;';
        document.body.appendChild(bait);
    };

    const isHiddenByFilter = (el, minSize) => {
        if (!el || !document.body.contains(el)) return true;
        const cs = window.getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) return true;
        if (el.offsetHeight < minSize || el.getBoundingClientRect().height < minSize) return true;
        return false;
    };

    // 3. 檢查誘餌元素與底部 #ad-bar / #ad-slot / 橫幅 iframe 是否被隱藏或移除
    const checkDomFilters = () => {
        if (adBlockDetected) return;
        ensureBait();
        if (bait && isHiddenByFilter(bait, 10)) {
            activateBlock('bait-hidden');
            return;
        }
        const adBar = document.getElementById('ad-bar');
        const adSlot = document.getElementById('ad-slot');
        if (isHiddenByFilter(adBar, 10)) {
            activateBlock('ad-bar-hidden');
            return;
        }
        if (isHiddenByFilter(adSlot, 10)) {
            activateBlock('ad-slot-hidden');
            return;
        }
        const iframes = adSlot.querySelectorAll('iframe');
        for (let i = 0; i < iframes.length; i++) {
            const ifr = iframes[i];
            if (Number(ifr.getAttribute('width')) >= 100 && Number(ifr.getAttribute('height')) >= 30) {
                if (ifr.style.display !== 'none' && isHiddenByFilter(ifr, 10)) {
                    activateBlock('ad-iframe-hidden');
                    return;
                }
            }
        }
    };

    // 4. 主動測試廣告網域連線
    const probeAdNetwork = () => {
        if (adBlockDetected || !window.fetch || navigator.onLine === false) return;
        fetch(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?_=${Date.now()}`, {
            mode: 'no-cors',
            cache: 'no-store'
        }).catch(() => {
            confirmOnlineThenBlock('adsbygoogle-probe-blocked');
        });
    };

    const startChecks = () => {
        ensureBait();
        setTimeout(checkDomFilters, 150);
        setTimeout(checkDomFilters, 800);
        checkTimer = setInterval(checkDomFilters, 2500);
        probeAdNetwork();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startChecks, { once: true });
    } else {
        startChecks();
    }
}

console.info(`搭訕大師 - Mr. Johnson 社死實戰班 v${APP_VERSION}`);
setupMobileAudioUnlock();
setupAdBlockGuard();
setupVisibilityGuard();
const fitAdBar = setupAdBarLayout();

function bootGame() {
    fitAdBar();
    if (phaserGame || adBlockDetected) return;
    if (typeof Phaser === 'undefined') {
        const box = document.getElementById('phaser-container');
        if (box) {
            box.innerHTML = '<div style="color:#0f172a;text-align:center;padding:32px;font-family:sans-serif;background:#fffdf7;border:3px solid #0f172a;border-radius:12px;"><h2>無法載入 Phaser 3 引擎</h2><p>請確認網路連線後重新整理頁面。</p></div>';
        }
        return;
    }

    const config = {
        type: IS_LOCAL_FILE ? Phaser.CANVAS : Phaser.AUTO,
        loader: { imageLoadType: IS_LOCAL_FILE ? 'HTMLImageElement' : 'XHR' },
        parent: 'phaser-container',
        width: GAME_W * RENDER_SCALE,
        height: GAME_H * RENDER_SCALE,
        backgroundColor: '#bae6fd',
        disableContextMenu: true,
        scale: {
            mode: Phaser.Scale.FIT,
            autoCenter: Phaser.Scale.CENTER_BOTH
        },
        scene: [BootScene, CoverScene, SelectTargetScene, BriefingScene, PlayScene, ResultScene]
    };

    phaserGame = new Phaser.Game(config);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootGame, { once: true });
} else {
    bootGame();
}
window.addEventListener('load', fitAdBar, { once: true });
