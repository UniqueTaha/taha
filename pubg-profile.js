/* Unique Taha - PUBG Mobile profile page: copy buttons, messages, picture fallback, mouse-only tilt. */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    var feedback = document.getElementById('copyFeedback');
    var feedbackText = feedback ? feedback.querySelector('.feedback-text') : null;
    var feedbackTimer = null;

    /* ---------- message under the rows (aria-live="polite") ---------- */
    function showFeedback(kind, message) {
        if (!feedback || !feedbackText) { return; }
        clearTimeout(feedbackTimer);
        feedback.classList.remove('is-success', 'is-error');
        feedbackText.textContent = '';                       // empty first so a repeated message is announced again
        window.setTimeout(function () {
            feedbackText.textContent = message;
            feedback.classList.add(kind === 'success' ? 'is-success' : 'is-error');
        }, 40);
        feedbackTimer = window.setTimeout(function () {
            feedback.classList.remove('is-success', 'is-error');
            feedbackText.textContent = '';
        }, 6000);
    }

    /* ---------- copy to clipboard (modern API first, old way as a fallback) ---------- */
    function legacyCopy(text) {
        return new Promise(function (resolve, reject) {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
            document.body.appendChild(area);
            area.select();
            area.setSelectionRange(0, text.length);
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            document.body.removeChild(area);
            if (ok) { resolve(); } else { reject(new Error('copy failed')); }
        });
    }
    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
        }
        return legacyCopy(text);
    }
    function selectValue(id) {
        try {
            var el = document.getElementById(id), range = document.createRange(), sel = window.getSelection();
            range.selectNodeContents(el);
            sel.removeAllRanges();
            sel.addRange(range);
        } catch (e) { /* selecting is only a convenience */ }
    }

    /* ---------- one copy button ---------- */
    function bindCopy(button) {
        var row = button.closest('.data-row');
        var text = button.querySelector('.copy-text');
        var isEnglish = document.documentElement.lang.toLowerCase().indexOf('en') === 0;
        function getLabel() {
            if (!isEnglish) return button.getAttribute('data-label') || '';
            return row && row.getAttribute('data-kind') === 'id' ? 'Player ID' : 'In-game name';
        }
        function word(persian, english) { return isEnglish ? english : persian; }
        var value = button.getAttribute('data-copy') || '';
        var targetId = button.getAttribute('data-target');
        var resetTimer = null;

        function reset() {
            button.removeAttribute('data-state');
            button.disabled = false;
            button.removeAttribute('aria-busy');
            if (row) { row.classList.remove('is-copied', 'is-failed'); }
            if (text) { text.textContent = word('کپی', 'Copy'); }
        }
        function ripple(event) {
            var box = button.getBoundingClientRect();
            var x = event && event.clientX ? ((event.clientX - box.left) / box.width) * 100 : 50;
            var y = event && event.clientY ? ((event.clientY - box.top) / box.height) * 100 : 50;
            button.style.setProperty('--rx', x + '%');
            button.style.setProperty('--ry', y + '%');
            button.classList.remove('is-ripple');
            void button.offsetWidth;
            button.classList.add('is-ripple');
        }

        button.addEventListener('click', function (event) {
            clearTimeout(resetTimer);
            reset();
            if (!reduceMotion) { ripple(event); }
            button.setAttribute('aria-busy', 'true');
            var shown = '\u2068' + value + '\u2069';        // keeps Latin text in the right order inside a Persian sentence
            copyText(value).then(function () {
                button.setAttribute('data-state', 'success');
                if (text) { text.textContent = word('کپی شد', 'Copied'); }
                if (row) { row.classList.remove('is-failed'); row.classList.add('is-copied'); }
                showFeedback('success', isEnglish ? getLabel() + ' copied: ' + value : getLabel() + ' کپی شد: ' + shown);
                if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) { /* not supported */ } }
            }, function () {
                button.setAttribute('data-state', 'error');
                if (text) { text.textContent = word('دوباره', 'Try Again'); }
                if (row) { row.classList.remove('is-copied'); row.classList.add('is-failed'); }
                if (targetId) { selectValue(targetId); }
                showFeedback('error', word('کپی نشد. مقدار انتخاب شد؛ آن را نگه دار یا Ctrl+C بزن، یا دوباره امتحان کن.', 'Copy failed. The value is selected; hold it or press Ctrl+C, then try again.'));
            }).then(function () {
                button.removeAttribute('aria-busy');
                resetTimer = window.setTimeout(reset, 2400);
            });
        });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.copy-button'), bindCopy);

    /* ---------- pictures: a clear note if one of them cannot load ---------- */
    Array.prototype.forEach.call(document.querySelectorAll('img.lobby-image, img.profile-image'), function (img) {
        function broken() {
            var box = img.closest('.lobby, .shot-frame');
            var note = box ? box.querySelector('.broken-note') : null;
            img.style.visibility = 'hidden';
            if (note) { note.hidden = false; }
        }
        img.addEventListener('error', broken);
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) { broken(); }
    });

    /* ---------- mouse-only depth effect (never on touch screens, never with reduced motion) ---------- */
    if (finePointer && !reduceMotion) {
        var lobby = document.querySelector('.lobby');
        var lobbyImage = document.querySelector('.lobby-image');
        var frame = document.querySelector('.shot-frame');
        var frameBusy = false, lobbyBusy = false;

        if (lobby && lobbyImage) {
            lobby.addEventListener('pointermove', function (e) {
                if (lobbyBusy) { return; }
                lobbyBusy = true;
                window.requestAnimationFrame(function () {
                    var box = lobby.getBoundingClientRect();
                    var nx = (e.clientX - box.left) / box.width - 0.5, ny = (e.clientY - box.top) / box.height - 0.5;
                    lobbyImage.style.setProperty('--px', (nx * -14).toFixed(1) + 'px');
                    lobbyImage.style.setProperty('--py', (ny * -9).toFixed(1) + 'px');
                    lobbyBusy = false;
                });
            });
            lobby.addEventListener('pointerleave', function () {
                lobbyImage.style.setProperty('--px', '0px');
                lobbyImage.style.setProperty('--py', '0px');
            });
        }
        if (frame) {
            frame.addEventListener('pointermove', function (e) {
                if (frameBusy) { return; }
                frameBusy = true;
                window.requestAnimationFrame(function () {
                    var box = frame.getBoundingClientRect();
                    var nx = (e.clientX - box.left) / box.width - 0.5, ny = (e.clientY - box.top) / box.height - 0.5;
                    frame.style.setProperty('--ry2', (nx * 6).toFixed(2) + 'deg');
                    frame.style.setProperty('--rx2', (ny * -5).toFixed(2) + 'deg');
                    frameBusy = false;
                });
            });
            frame.addEventListener('pointerleave', function () {
                frame.style.setProperty('--ry2', '0deg');
                frame.style.setProperty('--rx2', '0deg');
            });
        }
    }
}());
