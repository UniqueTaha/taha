    /* FX v2: drop-in intro, radar minimap, supply drop. Pure decoration; each part is isolated so one failing never breaks the others. */
    (function () {
        'use strict';
        var root = document.documentElement;
        var calm = root.classList.contains('fx-calm');          // OS asks for reduced motion: same features, no movement
        var query = location.search;
        var CANON = 'https://uniquetaha.ir/';
        var blockers = {};
        var introDone = false, introCallbacks = [];
        var api = {};
        window.__fxBlocking = false;

        function slice(list) { return Array.prototype.slice.call(list); }
        function rnd(a, b) { return a + Math.random() * (b - a); }
        function block(key, on) { if (on) { blockers[key] = 1; } else { delete blockers[key]; } window.__fxBlocking = Object.keys(blockers).length > 0; }
        function store(key, value) { try { if (value === undefined) { return sessionStorage.getItem(key); } sessionStorage.setItem(key, value); } catch (e) { return null; } }
        function guard(name, fn) { try { fn(); } catch (e) { try { console.warn('[unique-taha fx: ' + name + ']', e); } catch (_) {} } }
        function remove(node) { if (node && node.parentNode) { node.parentNode.removeChild(node); } }
        function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
        function onIntroDone(cb) { if (introDone) { cb(); } else { introCallbacks.push(cb); } }
        function markIntroDone() { if (introDone) { return; } introDone = true; introCallbacks.splice(0).forEach(function (cb) { guard('after-intro', cb); }); }
        function typing(t) { return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }
        var modal = document.getElementById('vpnModal');
        function modalOpen() { return !!modal && modal.classList.contains('active'); }

        /* ================= 1) DROP-IN INTRO ================= */
        var introHTML = '';
        /* C-130 fly-by: front view approaches, turns into the side view as it passes (the jumper leaves from the rear ramp),
           then the rear 3/4 view banks away. Position, scale, banking and yaw are computed per frame for a 3D feel. */
        function makePlane(el) {
            var craft = el.querySelector('.dropin-craft');
            if (!craft) { return function () {}; }
            var front = craft.querySelector('.dropin-v-front'), side = craft.querySelector('.dropin-sidegrp'), rear = craft.querySelector('.dropin-v-rear');
            var W = window.innerWidth, H = window.innerHeight;
            var Wp = Math.max(230, Math.min(600, W * 0.46)), Hp = Wp * 0.386;
            craft.style.setProperty('--pw', Wp + 'px');
            var P0x = W * 0.44, P0y = H * 0.27;                          // where the jumper leaves the plane at t = 0.7s (rear ramp)
            var RX = 0.2, RY = 0.66;                                     // ramp position inside the side sprite
            var cx0 = P0x - (RX - 0.5) * Wp, cy0 = P0y - (RY - 0.5) * Hp, v = W * 0.4;
            var jump = el.querySelector('.dropin-jumper');
            if (jump) { jump.style.setProperty('--jx', (P0x - W / 2) + 'px'); jump.style.setProperty('--jy', (P0y - H * 0.54) + 'px'); }
            function lerp(a, b, u) { return a + (b - a) * u; }
            function c01(u) { return Math.min(Math.max(u, 0), 1); }
            function eo(u) { u = c01(u); return 1 - Math.pow(1 - u, 3); }
            function ei(u) { u = c01(u); return u * u * u; }
            return function (t) {
                if (t > 2.7) { craft.style.opacity = '0'; return; }
                var x, y, s, rz, ry;
                if (t < 0.5) {                                           // 1) front view comes in from far away
                    var u = eo(t / 0.5);
                    x = lerp(W * 0.3, cx0 + v * (0.5 - 0.7), u); y = lerp(H * 0.09, cy0, u); s = lerp(0.18, 0.96, u); rz = lerp(6, 0, u); ry = 0;
                } else if (t < 1.5) {                                    // 2) side view passes the camera
                    x = cx0 + v * (t - 0.7); y = cy0 + 5 * Math.sin((t - 0.5) * 2.4); s = lerp(0.96, 1.04, c01((t - 0.5) / 0.6)) - 0.1 * c01((t - 1.1) / 0.4); rz = -1.2 * Math.sin((t - 0.5) * 1.6); ry = lerp(-11, 9, c01((t - 0.5) / 1.0));
                } else {                                                 // 3) rear 3/4 view banks away to the right
                    var w = c01((t - 1.5) / 1.1);
                    x = cx0 + v * (t - 0.7) + ei(w) * W * 0.14; y = cy0 - ei(w) * H * 0.18; s = lerp(0.94, 0.34, eo(w)); rz = lerp(-1, -9, eo(w)); ry = lerp(9, 30, eo(w));
                }
                craft.style.transform = 'translate3d(' + (x - Wp / 2).toFixed(1) + 'px,' + (y - Hp / 2).toFixed(1) + 'px,0) rotateZ(' + rz.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(' + s.toFixed(3) + ')';
                craft.style.opacity = String(c01(t / 0.12));
                var of = 1 - c01((t - 0.42) / 0.18), os = c01((t - 0.4) / 0.2) * (1 - c01((t - 1.5) / 0.22)), orr = c01((t - 1.5) / 0.22) * (1 - c01((t - 2.1) / 0.5));
                front.style.opacity = String(of); side.style.opacity = String(os); rear.style.opacity = String(orr);
            };
        }
        function playIntro() {
            var el = document.getElementById('dropIn');
            if (!el) { markIntroDone(); return; }
            // the three aircraft sprites are downloaded only now (returning visitors and calm mode never fetch them)
            if (!calm) {
                Array.prototype.forEach.call(el.querySelectorAll('img[data-src]'), function (im) {
                    if (!im || !im.getAttribute) { return; }
                    var src = im.getAttribute('data-src');
                    if (src && !im.getAttribute('src')) { im.setAttribute('src', src); }
                });
            }
            window.__fxIntroStarted = true;
            var done = false, timers = [], raf = 0;
            var altEl = el.querySelector('.dropin-alt'), statusEl = el.querySelector('.dropin-status');
            var plane = calm ? null : makePlane(el);
            function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
            function status(text, cls) { if (statusEl) { statusEl.textContent = text; statusEl.className = 'dropin-status' + (cls ? ' ' + cls : ''); } }
            function ease(x) { return 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3); }
            var t0 = now();
            el.classList.add('is-run');
            // One clock for everything: the plane, the HUD and the CSS animations (jumper, chute, ...) read the same animation time,
            // so a slow first frame can never separate the jumper from the plane's rear ramp.
            var clockAnim = null;
            try { var cl = el.querySelector('.dropin-clock'), list = cl && cl.getAnimations ? cl.getAnimations() : []; clockAnim = list.length ? list[0] : null; } catch (e) { clockAnim = null; }
            function clockT() {
                if (clockAnim && clockAnim.currentTime !== null && clockAnim.currentTime !== undefined) { return Number(clockAnim.currentTime) / 1000; }
                return (now() - t0) / 1000;
            }
            var stage = 0;
            function tick() {
                if (done) { return; }
                var t = clockT(), a;
                if (!calm) {
                    if (t >= 0.7 && stage < 1) { stage = 1; status('FREEFALL', 'is-fall'); }
                    if (t >= 1.6 && stage < 2) { stage = 2; status('CHUTE OPEN', 'is-open'); }
                    if (t >= 2.7 && stage < 3) { stage = 3; status('LANDED', 'is-land'); }
                    if (t >= 3.75) { finish(); return; }
                }
                if (plane) { plane(t); }
                if (t < 0.7) { a = 1200; } else if (t < 1.6) { a = 1200 - 920 * ease((t - 0.7) / 0.9); } else if (t < 2.7) { a = 280 * (1 - ease((t - 1.6) / 1.1)); } else { a = 0; }
                if (altEl) { altEl.textContent = String(Math.max(0, Math.round(a))); }
                raf = requestAnimationFrame(tick);
            }
            function finish() {
                if (done) { return; }
                done = true;
                if (raf) { cancelAnimationFrame(raf); }
                timers.forEach(clearTimeout);
                el.classList.add('is-gone');
                block('intro', false);
                store('introSeen', '1');
                setTimeout(function () { remove(el); }, 450);
                markIntroDone();
            }
            block('intro', true);
            if (calm) {
                if (altEl) { altEl.textContent = '0'; }
                status('LANDED', 'is-land');
                at(1700, finish);
            } else {
                if (altEl) { altEl.textContent = '1200'; }
                status('JUMP READY', 'is-ready');
                if (plane) { plane(0); }
                raf = requestAnimationFrame(tick);
                at(5200, finish);                                  // safety net; normally the shared clock ends it at 3.75s
            }
            var skip = el.querySelector('.dropin-skip');
            if (skip) { skip.addEventListener('click', function (e) { e.stopPropagation(); finish(); }); }
            el.addEventListener('click', finish);
            function onKey(e) {
                if (done) { document.removeEventListener('keydown', onKey); return; }
                if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); }
            }
            document.addEventListener('keydown', onKey);
        }
        function replayIntro() {
            if (window.__fxBlocking || document.getElementById('dropIn') || !introHTML) { return; }
            root.classList.remove('no-intro');
            document.body.insertAdjacentHTML('afterbegin', introHTML);
            playIntro();
        }
        guard('intro', function () {
            var first = document.getElementById('dropIn');
            if (first) { introHTML = first.outerHTML; }
            if (!first || root.classList.contains('no-intro')) { remove(first); markIntroDone(); return; }
            playIntro();
        });
        // If anything above failed, never leave the overlay on screen.
        setTimeout(function () { if (!introDone && !window.__fxIntroStarted) { remove(document.getElementById('dropIn')); markIntroDone(); } }, 800);

        
        /* ================= ERANGEL SCROLL CAMERA ================= */
        guard('erangel-map', function () {
            var map = document.querySelector('.erangel-map');
            if (!map) { return; }
            var ticking = false;
            function updateMap() {
                ticking = false;
                var doc = document.documentElement;
                var max = Math.max(1, doc.scrollHeight - window.innerHeight);
                var progress = Math.min(1, Math.max(0, window.scrollY / max));
                map.style.setProperty('--map-y', (progress * 100).toFixed(3) + '%');
            }
            function onScroll() {
                if (ticking) return;
                ticking = true;
                window.requestAnimationFrame(updateMap);
            }
            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onScroll, { passive: true });
            updateMap();
        });
        window.uniqueTahaFx = { replayIntro: function () { replayIntro(); } };
        root.setAttribute('data-fx', 'ready');
    })();
