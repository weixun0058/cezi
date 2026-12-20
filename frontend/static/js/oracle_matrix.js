/**
 * Interactive 12,700-character classical Zhuge Shensuan lookup matrix.
 * Renders a 10x10 right-to-left vertical woodblock page and steps through +384 jumps.
 */
(function () {
    'use strict';

    var activeSessions = new WeakMap();

    var COPY = {
        'zh-hans': {
            title: '古籍字表推演',
            page: function (n, range) { return '第 ' + n + ' 页（' + range + '）'; },
            skip: '跳过动画',
            replay: '重看查字',
            start: function (n) { return '起查第 ' + n + ' 格'; },
            jump: function (prev, curr) { return '第 ' + prev + ' 格 + 384 → 第 ' + curr + ' 格'; },
            leadSkip: '起点为 ○ 空位，依古法 +384 跳过',
            hitChar: function (ord, ch) { return '得第 ' + ord + ' 字「' + ch + '」'; },
            termStop: '再遇 ○，取字止',
            dictEnd: '已至 12,700 字表尽头，取字止',
            done: function (count) { return '共得 ' + count + ' 字 · 依模 384 步长查讫'; },
            ribbonLabel: '查得原签',
            stopSeal: '止'
        },
        'zh-hant': {
            title: '古籍字表推演',
            page: function (n, range) { return '第 ' + n + ' 頁（' + range + '）'; },
            skip: '跳過動畫',
            replay: '重看查字',
            start: function (n) { return '起查第 ' + n + ' 格'; },
            jump: function (prev, curr) { return '第 ' + prev + ' 格 + 384 → 第 ' + curr + ' 格'; },
            leadSkip: '起點為 ○ 空位，依古法 +384 跳過',
            hitChar: function (ord, ch) { return '得第 ' + ord + ' 字「' + ch + '」'; },
            termStop: '再遇 ○，取字止',
            dictEnd: '已至 12,700 字表盡頭，取字止',
            done: function (count) { return '共得 ' + count + ' 字 · 依模 384 步長查訖'; },
            ribbonLabel: '查得原籤',
            stopSeal: '止'
        },
        en: {
            title: '12,700-Character Matrix Lookup',
            page: function (n, range) { return 'Page ' + n + ' (' + range + ')'; },
            skip: 'Skip',
            replay: 'Replay',
            start: function (n) { return 'Start #' + n; },
            jump: function (prev, curr) { return '#' + prev + ' + 384 → #' + curr; },
            leadSkip: 'Leading ○ placeholder — skip +384',
            hitChar: function (ord, ch) { return 'Char #' + ord + ': ' + ch; },
            termStop: 'Reached closing ○ — lookup complete',
            dictEnd: 'End of 12,700-cell matrix — lookup complete',
            done: function (count) { return count + ' characters found via +384 stride'; },
            ribbonLabel: 'Classical verse',
            stopSeal: '止'
        }
    };

    function getCopy(lang) {
        if (lang === 'en') return COPY.en;
        if (lang === 'zh-hans') return COPY['zh-hans'];
        return COPY['zh-hant'];
    }

    function createEl(tag, className, text) {
        var el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined && text !== null) el.textContent = text;
        return el;
    }

    function clearTimer(session) {
        if (session && session.timer) {
            clearTimeout(session.timer);
            session.timer = null;
        }
    }

    function reset(container) {
        if (!container) return;
        var prev = activeSessions.get(container);
        if (prev) {
            prev.cancelled = true;
            clearTimer(prev);
            activeSessions.delete(container);
        }
        container.replaceChildren();
    }

    function buildUI(container, copy, themeClass) {
        container.replaceChildren();
        var root = createEl('div', 'om-card ' + themeClass);

        var header = createEl('div', 'om-header');
        var titleWrap = createEl('div', 'om-title-wrap');
        var titleEl = createEl('div', 'om-title', copy.title);
        var pageEl = createEl('div', 'om-page-label', '');
        titleWrap.append(titleEl, pageEl);

        var controls = createEl('div', 'om-controls');
        var skipBtn = createEl('button', 'om-btn om-btn-skip', copy.skip);
        skipBtn.type = 'button';
        var replayBtn = createEl('button', 'om-btn om-btn-replay', copy.replay);
        replayBtn.type = 'button';
        replayBtn.hidden = true;
        controls.append(skipBtn, replayBtn);
        header.append(titleWrap, controls);

        var statusBar = createEl('div', 'om-status-bar');
        var formulaEl = createEl('span', 'om-formula', '');
        var noteEl = createEl('span', 'om-note', '');
        statusBar.append(formulaEl, noteEl);

        var gridFrame = createEl('div', 'om-grid-frame');
        var grid = createEl('div', 'om-grid');
        grid.setAttribute('aria-label', copy.title);
        var cells = [];
        for (var slot = 0; slot < 100; slot += 1) {
            var col = Math.floor(slot / 10) + 1;
            var row = (slot % 10) + 1;
            var cell = createEl('span', 'om-cell', '○');
            cell.style.gridColumn = String(11 - col);
            cell.style.gridRow = String(row);
            grid.appendChild(cell);
            cells.push(cell);
        }
        gridFrame.appendChild(grid);

        var ribbon = createEl('div', 'om-ribbon');
        var ribbonLabel = createEl('span', 'om-ribbon-label', copy.ribbonLabel);
        var ribbonChars = createEl('div', 'om-ribbon-chars');
        ribbon.append(ribbonLabel, ribbonChars);

        root.append(header, statusBar, gridFrame, ribbon);
        container.appendChild(root);

        return {
            root: root,
            pageEl: pageEl,
            formulaEl: formulaEl,
            noteEl: noteEl,
            gridFrame: gridFrame,
            cells: cells,
            ribbonChars: ribbonChars,
            skipBtn: skipBtn,
            replayBtn: replayBtn
        };
    }

    function paintPage(ui, trace, pageNum, hitSlots, activeSlot, copy) {
        var pageKey = String(pageNum);
        var chars = trace.pages[pageKey] || [];
        var start = (pageNum - 1) * 100 + 1;
        var end = start + 99;
        ui.pageEl.textContent = copy.page(pageNum, start + '–' + end);

        for (var i = 0; i < 100; i += 1) {
            var ch = chars[i] || '○';
            var cell = ui.cells[i];
            cell.textContent = ch;
            cell.className = 'om-cell';
            if (ch === '○') cell.classList.add('is-placeholder');
            if (hitSlots[pageNum + ':' + i]) cell.classList.add('is-visited');
            if (i === activeSlot) cell.classList.add('is-active');
        }
    }

    function runSequence(container, trace, options) {
        var copy = getCopy(options.lang);
        var themeClass = options.lang === 'en' ? 'om-theme-en' : 'om-theme-zh';
        var ui = buildUI(container, copy, themeClass);

        var session = { cancelled: false, timer: null, finished: false };
        activeSessions.set(container, session);

        var steps = trace.steps || [];
        var reduced = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var hopDelay = steps.length > 18 ? 220 : 320;
        var charCountTotal = steps.filter(function (s) { return s.role === 'character'; }).length;

        function finish(resolve) {
            if (session.finished) return;
            session.finished = true;
            clearTimer(session);

            ui.ribbonChars.replaceChildren();
            var hitSlots = {};
            var lastPage = steps.length ? steps[steps.length - 1].page_number : 1;
            var lastSlot = -1;
            var collected = 0;

            steps.forEach(function (step) {
                var slot = (step.global_index - 1) % 100;
                if (step.role === 'character') {
                    hitSlots[step.page_number + ':' + slot] = true;
                    collected += 1;
                    var tile = createEl('span', 'om-char-tile is-shown', step.value);
                    ui.ribbonChars.appendChild(tile);
                } else if (step.role === 'terminator') {
                    lastPage = step.page_number;
                    lastSlot = slot;
                }
            });

            if (steps.length) {
                paintPage(ui, trace, lastPage, hitSlots, lastSlot, copy);
                if (lastSlot >= 0 && ui.cells[lastSlot]) {
                    ui.cells[lastSlot].classList.add('is-terminator');
                }
            }

            if (trace.termination_reason === 'dictionary_end') {
                ui.noteEl.textContent = copy.dictEnd;
            } else {
                ui.noteEl.textContent = copy.done(collected);
                var seal = createEl('span', 'om-stop-seal', copy.stopSeal);
                ui.ribbonChars.appendChild(seal);
            }
            ui.formulaEl.textContent = copy.start(trace.start_index) + ' · +384';
            ui.skipBtn.hidden = true;
            ui.replayBtn.hidden = false;

            if (typeof options.onComplete === 'function') options.onComplete();
            resolve(true);
        }

        return new Promise(function (resolve) {
            ui.skipBtn.addEventListener('click', function () {
                finish(resolve);
            });
            ui.replayBtn.addEventListener('click', function () {
                runSequence(container, trace, Object.assign({}, options, { onComplete: null }));
            });

            if (reduced || !steps.length) {
                finish(resolve);
                return;
            }

            var index = 0;
            var currentPage = null;
            var prevGlobal = null;
            var charOrd = 0;
            var hitSlots = {};

            function tick() {
                if (session.cancelled || session.finished) return;
                if (index >= steps.length) {
                    finish(resolve);
                    return;
                }

                var step = steps[index];
                var slot = (step.global_index - 1) % 100;
                var pageChanged = currentPage !== null && currentPage !== step.page_number;
                currentPage = step.page_number;

                if (pageChanged) {
                    ui.gridFrame.classList.remove('is-turning');
                    void ui.gridFrame.offsetWidth;
                    ui.gridFrame.classList.add('is-turning');
                }

                if (prevGlobal === null) {
                    ui.formulaEl.textContent = copy.start(step.global_index);
                } else {
                    ui.formulaEl.textContent = copy.jump(prevGlobal, step.global_index);
                }
                prevGlobal = step.global_index;

                if (step.role === 'leading_placeholder') {
                    paintPage(ui, trace, step.page_number, hitSlots, slot, copy);
                    ui.cells[slot].classList.add('is-leading');
                    ui.noteEl.textContent = copy.leadSkip;
                } else if (step.role === 'character') {
                    charOrd += 1;
                    hitSlots[step.page_number + ':' + slot] = true;
                    paintPage(ui, trace, step.page_number, hitSlots, slot, copy);
                    ui.cells[slot].classList.add('is-hit');
                    ui.noteEl.textContent = copy.hitChar(charOrd, step.value);
                    var tile = createEl('span', 'om-char-tile', step.value);
                    ui.ribbonChars.appendChild(tile);
                    requestAnimationFrame(function () {
                        tile.classList.add('is-shown');
                    });
                } else if (step.role === 'terminator') {
                    paintPage(ui, trace, step.page_number, hitSlots, slot, copy);
                    ui.cells[slot].classList.add('is-terminator');
                    ui.noteEl.textContent = copy.termStop;
                    var seal = createEl('span', 'om-stop-seal', copy.stopSeal);
                    ui.ribbonChars.appendChild(seal);
                }

                index += 1;
                var wait = index === steps.length ? 420 : (pageChanged ? hopDelay + 90 : hopDelay);
                session.timer = setTimeout(tick, wait);
            }

            if (charCountTotal === 0) {
                finish(resolve);
                return;
            }
            tick();
        });
    }

    async function play(container, signNumber, options) {
        if (!container) return false;
        var opts = options || {};
        reset(container);
        var num = parseInt(signNumber, 10);
        if (!Number.isInteger(num) || num < 1 || num > 384) return false;

        try {
            var response = await fetch('/api/oracle-matrix/' + num, {
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) return false;
            var payload = await response.json();
            var trace = payload && payload.success ? payload.data : null;
            if (!trace || !Array.isArray(trace.steps) || !trace.steps.length) return false;
            container.classList.remove('hidden');
            container.hidden = false;
            await runSequence(container, trace, opts);
            return true;
        } catch (_err) {
            return false;
        }
    }

    window.OracleMatrix = {
        play: play,
        reset: reset
    };
}());
