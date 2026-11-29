    /* PWA: service worker, install prompt (Android/desktop), iOS instructions, app shortcuts */
    (function () {
        'use strict';
        var root = document.documentElement;
        function mq(q) { try { return window.matchMedia(q).matches; } catch (e) { return false; } }
        function detectStandalone() {
            return mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || mq('(display-mode: minimal-ui)') ||
                window.navigator.standalone === true || (document.referrer || '').indexOf('android-app://') === 0;
        }
        var standalone = detectStandalone();
        if (standalone) root.classList.add('is-app');

        var ua = navigator.userAgent || '';
        var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var bar = document.getElementById('appInstall'), go = document.getElementById('appInstallGo'), later = document.getElementById('appInstallLater');
        var btn = document.getElementById('appInstallBtn'), desc = document.getElementById('appInstallDesc'), steps = document.getElementById('appInstallSteps');
        var toast = document.getElementById('appToast'), toastBtn = document.getElementById('appToastBtn');
        var deferred = null, openTimer = null, closeTimer = null, SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        function whenFree(cb, extraMs) {
            var t0 = Date.now();
            (function poll() {
                var busy = window.__fxBlocking || document.getElementById('dropIn') || document.hidden;
                if (!busy && Date.now() - t0 >= (extraMs || 0)) { cb(); return; }
                if (Date.now() - t0 > 120000) return;
                setTimeout(poll, 500);
            })();
        }
        function setMode() {
            if (!steps || !desc || !go || !later) return;
            steps.hidden = true; steps.innerHTML = '';
            if (deferred) {
                desc.textContent = 'برای دسترسی راحت‌تر، نسخهٔ برنامه را روی دستگاه نصب کن.';
                go.textContent = 'نصب';
                go.hidden = false;
                later.textContent = 'فعلاً نه';
                return;
            }
            go.hidden = true; steps.hidden = false;
            if (isIOS) {
                desc.textContent = 'برای افزودن سایت به صفحهٔ اصلی آیفون یا آیپد:';
                steps.innerHTML = '<li>دکمهٔ اشتراک‌گذاری ' + SHARE + ' را در مرورگر بزن.</li><li>«Add to Home Screen» را انتخاب و افزودن را تأیید کن.</li><li>اگر این گزینه را نمی‌بینی، صفحه را در Safari باز کن.</li>';
            } else {
                desc.textContent = 'اگر مرورگرت پشتیبانی کند، می‌توانی سایت را به صفحهٔ اصلی یا برنامه‌ها اضافه کنی:';
                steps.innerHTML = '<li>منوی مرورگر (⋮ یا ⋯) را باز کن.</li><li>اگر گزینهٔ «Install app» یا «Add to Home screen» را دیدی، انتخابش کن.</li><li>اگر گزینه‌ای ندیدی، سایت را همین‌طور در مرورگر استفاده کن.</li>';
            }
            later.textContent = 'بستن';
        }
        function open() {
            if (standalone || !bar) return;
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            var ic = bar.querySelector('img[data-src]'); if (ic && !ic.getAttribute('src')) { ic.src = ic.getAttribute('data-src'); }
            setMode(); bar.hidden = false;
            openTimer = setTimeout(function () { if (!bar.hidden) bar.classList.add('is-open'); }, 30);
        }
        function close() {
            if (!bar) return;
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            bar.classList.remove('is-open');
            closeTimer = setTimeout(function () { bar.hidden = true; }, 380);
        }

        if (!standalone) {
            if (btn) {
                btn.hidden = false;
                btn.addEventListener('click', function () { open(); });
            }
            window.addEventListener('beforeinstallprompt', function (e) {
                e.preventDefault();
                deferred = e;
                if (bar && !bar.hidden) setMode();
            });
            window.addEventListener('appinstalled', function () {
                deferred = null;
                standalone = true;
                root.classList.add('is-app');
                if (btn) btn.hidden = true;
                close();
            });
            if (go) {
                go.addEventListener('click', function () {
                    if (!deferred) { close(); return; }
                    var d = deferred; deferred = null;
                    try {
                        var promptResult = d.prompt();
                        Promise.resolve(d.userChoice || promptResult).then(function () { close(); }, function (error) {
                            console.error('Could not complete the app installation prompt:', error);
                            close();
                        });
                    } catch (error) {
                        console.error('Could not show the app installation prompt:', error);
                        close();
                    }
                });
            }
            if (later) { later.addEventListener('click', close); }
            if (bar) {
                document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !bar.hidden && bar.classList.contains('is-open') && !window.__fxBlocking) close(); });
            }
            if (/[?&]install\b/.test(location.search)) whenFree(open, 0);
        }

        /* service worker (needs https or localhost) */
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
            var hadController = !!navigator.serviceWorker.controller;
            window.addEventListener('load', function () {
                navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function (error) {
                    console.error('Could not register the offline app support:', error);
                });
            });
            navigator.serviceWorker.addEventListener('controllerchange', function () {
                if (!hadController) { hadController = true; return; }
                if (!toast) return;
                toast.hidden = false; setTimeout(function () { toast.classList.add('is-open'); }, 30);
            });
            if (toastBtn) toastBtn.addEventListener('click', function () { location.reload(); });
        }

        /* app shortcuts: long-press the icon -> ?go=live / ?go=donate */
        var m = /[?&]go=(live|donate)\b/.exec(location.search);
        if (m) {
            whenFree(function () {
                try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
                var el = m[1] === 'live' ? document.getElementById('liveCta') : document.querySelector('a.vpn-link-btn[href*="reymit.ir"]');
                if (el) el.click();
            }, 300);
        }

        window.uniqueTahaApp = { showInstall: open, isStandalone: function () { return standalone; } };
    })();
    
