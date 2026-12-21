/**
 * Interactive 12,700-character classical Zhuge Shensuan lookup matrix (v2 ceremonial ritual).
 * Renders a 10x10 right-to-left vertical woodblock page with cell-by-cell scanning,
 * intermediate page flips, giant hero character bloom, and shrink-and-fly into the verse ribbon.
 */
(function () {
    'use strict';

    var activeSessions = new WeakMap();
    var BASE_PACE_SCALE = 2;
    var FAST_CELL_BASE_MS = 7;
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var curlSeq = 0;

    var COPY = {
        'zh-hans': {
            title: '古籍字表 · 逐格查寻',
            page: function (n, range) { return '第 ' + n + ' 页（' + range + '）'; },
            skip: '跳过动画',
            replay: '重看查字',
            speedSlow: '1× 细观',
            speedFast: '2× 加速',
            scanning: function (idx, target) {
                return target
                    ? '逐格数算：第 ' + idx + ' 格 → 目标 ' + target
                    : '逐格数算：第 ' + idx + ' 格';
            },
            flipping: function (page, target) {
                return '翻至第 ' + page + ' 页 · 继续数往第 ' + target + ' 格';
            },
            start: function (n) { return '起查第 ' + n + ' 格'; },
            jump: function (prev, curr) { return '第 ' + prev + ' 格 + 384 → 第 ' + curr + ' 格'; },
            leadSkip: '第 ' + '{idx}' + ' 格为空位 ○，依古法再数 384 格',
            leadSub: '空位跳过 · 再数 384 格',
            hitCaption: function (page, idx, ord) {
                return '第 ' + page + ' 页 · 第 ' + idx + ' 格 · 第 ' + ord + ' 字';
            },
            hitChar: function (ord, ch) { return '查得第 ' + ord + ' 字「' + ch + '」'; },
            termStop: '再遇 ○ 空位，取字止',
            termSub: '遇 ○ 终止 · 原签查讫',
            dictEnd: '已至 12,700 字表尽头，取字止',
            done: function (count) { return '共得 ' + count + ' 字 · 依模 384 步长查讫'; },
            ribbonLabel: '查得原签',
            stopSeal: '止',
            punctStart: '原字齐备 · 朱笔句读断句',
            punctFormula: '朱笔句读 · 断句点校',
            punctStep: function (mark, n, total) {
                return '朱笔点校断句「' + mark + '」（' + n + '/' + total + '）';
            },
            leafBadge: function (n) { return '第 ' + n + ' 页'; }
        },
        'zh-hant': {
            title: '古籍字表 · 逐格查尋',
            page: function (n, range) { return '第 ' + n + ' 頁（' + range + '）'; },
            skip: '跳過動畫',
            replay: '重看查字',
            speedSlow: '1× 細觀',
            speedFast: '2× 加速',
            scanning: function (idx, target) {
                return target
                    ? '逐格數算：第 ' + idx + ' 格 → 目標 ' + target
                    : '逐格數算：第 ' + idx + ' 格';
            },
            flipping: function (page, target) {
                return '翻至第 ' + page + ' 頁 · 繼續數往第 ' + target + ' 格';
            },
            start: function (n) { return '起查第 ' + n + ' 格'; },
            jump: function (prev, curr) { return '第 ' + prev + ' 格 + 384 → 第 ' + curr + ' 格'; },
            leadSkip: '第 {idx} 格為空位 ○，依古法再數 384 格',
            leadSub: '空位跳過 · 再數 384 格',
            hitCaption: function (page, idx, ord) {
                return '第 ' + page + ' 頁 · 第 ' + idx + ' 格 · 第 ' + ord + ' 字';
            },
            hitChar: function (ord, ch) { return '查得第 ' + ord + ' 字「' + ch + '」'; },
            termStop: '再遇 ○ 空位，取字止',
            termSub: '遇 ○ 終止 · 原籤查訖',
            dictEnd: '已至 12,700 字表盡頭，取字止',
            done: function (count) { return '共得 ' + count + ' 字 · 依模 384 步長查訖'; },
            ribbonLabel: '查得原籤',
            stopSeal: '止',
            punctStart: '原字齊備 · 朱筆句讀斷句',
            punctFormula: '朱筆句讀 · 斷句點校',
            punctStep: function (mark, n, total) {
                return '朱筆點校斷句「' + mark + '」（' + n + '/' + total + '）';
            },
            leafBadge: function (n) { return '第 ' + n + ' 頁'; }
        },
        en: {
            title: '12,700-Character Matrix · Cell-by-Cell Lookup',
            page: function (n, range) { return 'Page ' + n + ' (' + range + ')'; },
            skip: 'Skip',
            replay: 'Replay',
            speedSlow: '1× Pace',
            speedFast: '2× Fast',
            scanning: function (idx, target) {
                return target
                    ? 'Counting cell #' + idx + ' → #' + target
                    : 'Counting cell #' + idx;
            },
            flipping: function (page, target) {
                return 'Flipping page ' + page + ' → #' + target;
            },
            start: function (n) { return 'Start #' + n; },
            jump: function (prev, curr) { return '#' + prev + ' + 384 → #' + curr; },
            leadSkip: 'Cell #{idx} is ○ placeholder — count +384 more',
            leadSub: 'Empty ○ · +384 stride',
            hitCaption: function (page, idx, ord) {
                return 'Page ' + page + ' · Cell #' + idx + ' · Char #' + ord;
            },
            hitChar: function (ord, ch) { return 'Found char #' + ord + ': ' + ch; },
            termStop: 'Closing ○ reached — lookup complete',
            termSub: 'Closing ○ · Verse complete',
            dictEnd: 'End of 12,700-cell matrix — lookup complete',
            done: function (count) { return count + ' characters found via +384 stride'; },
            ribbonLabel: 'Classical verse',
            stopSeal: '止',
            punctStart: 'All characters gathered · marking classical clause breaks',
            punctFormula: 'Classical Punctuation · 句讀',
            punctStep: function (mark, n, total) {
                return 'Marking punctuation "' + mark + '" (' + n + '/' + total + ')';
            },
            leafBadge: function (n) { return 'Page ' + n; }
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

    function removeHero(session) {
        if (session && session.floatingEl) {
            if (session.floatingEl.parentNode) {
                session.floatingEl.parentNode.removeChild(session.floatingEl);
            }
            session.floatingEl = null;
        }
    }

    function clearTimers(session) {
        if (!session) return;
        if (session.timers && session.timers.length) {
            session.timers.forEach(function (id) { clearTimeout(id); });
            session.timers = [];
        }
        if (session.rafId !== null && session.rafId !== undefined) {
            if (typeof window.cancelAnimationFrame === 'function') {
                window.cancelAnimationFrame(session.rafId);
            } else {
                clearTimeout(session.rafId);
            }
            session.rafId = null;
        }
    }

    function clearPageTurn(ui) {
        if (!ui) return;
        if (ui.pageStage) {
            var stageOverlays = ui.pageStage.querySelectorAll('.om-curl-old, .om-curl-svg');
            stageOverlays.forEach(function (node) {
                if (node.parentNode) node.parentNode.removeChild(node);
            });
        }
        if (ui.gridFrame) {
            ui.gridFrame.classList.remove('is-turning');
            var overlays = ui.gridFrame.querySelectorAll(
                '.om-turn-leaf, .om-turn-under-shadow, .om-curl-old, .om-curl-svg'
            );
            overlays.forEach(function (node) {
                if (node.parentNode) node.parentNode.removeChild(node);
            });
        }
        if (ui.pageEl) {
            ui.pageEl.classList.remove('is-page-bump');
        }
    }

    function reset(container) {
        if (!container) return;
        var prev = activeSessions.get(container);
        if (prev) {
            prev.cancelled = true;
            clearTimers(prev);
            removeHero(prev);
            if (prev.ui) clearPageTurn(prev.ui);
            activeSessions.delete(container);
        }
        container.replaceChildren();
    }

    function paceMs(session, ms) {
        return Math.max(8, Math.round((ms * BASE_PACE_SCALE) / (session.speed || 1)));
    }

    function rawSleep(session, ms) {
        return new Promise(function (resolve) {
            if (!session || session.cancelled || session.finished) {
                resolve(false);
                return;
            }
            var wait = Math.max(8, Math.round(ms));
            var id = setTimeout(function () {
                if (session.cancelled || session.finished) {
                    resolve(false);
                } else {
                    resolve(true);
                }
            }, wait);
            session.timers.push(id);
        });
    }

    function sleep(session, ms) {
        if (!session || session.cancelled || session.finished) {
            return Promise.resolve(false);
        }
        return rawSleep(session, paceMs(session, ms));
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
        var speedBtn = createEl('button', 'om-btn om-btn-speed', copy.speedSlow);
        speedBtn.type = 'button';
        speedBtn.setAttribute('aria-pressed', 'false');
        var skipBtn = createEl('button', 'om-btn om-btn-skip', copy.skip);
        skipBtn.type = 'button';
        var replayBtn = createEl('button', 'om-btn om-btn-replay', copy.replay);
        replayBtn.type = 'button';
        replayBtn.hidden = true;
        controls.append(speedBtn, skipBtn, replayBtn);
        header.append(titleWrap, controls);

        var statusBar = createEl('div', 'om-status-bar');
        var formulaEl = createEl('span', 'om-formula', '');
        var noteEl = createEl('span', 'om-note', '');
        statusBar.append(formulaEl, noteEl);

        var gridFrame = createEl('div', 'om-grid-frame');
        var pageStage = createEl('div', 'om-page-stage');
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
        pageStage.appendChild(grid);
        gridFrame.appendChild(pageStage);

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
            pageStage: pageStage,
            grid: grid,
            cells: cells,
            ribbon: ribbon,
            ribbonChars: ribbonChars,
            speedBtn: speedBtn,
            skipBtn: skipBtn,
            replayBtn: replayBtn
        };
    }

    function centerMatrixCard(root) {
        if (!root || typeof root.scrollIntoView !== 'function') return;
        var rect = root.getBoundingClientRect();
        var blockMode = rect.height > window.innerHeight - 24 ? 'start' : 'center';
        root.scrollIntoView({ behavior: 'smooth', block: blockMode });
    }

    function buildPunctMap(trace) {
        var map = {};
        var list = trace && Array.isArray(trace.punctuation_breaks) ? trace.punctuation_breaks : [];
        list.forEach(function (item) {
            if (!item || typeof item.after_char !== 'number' || typeof item.mark !== 'string') return;
            var idx = Math.floor(item.after_char);
            if (idx >= 1 && item.mark) map[idx] = item.mark;
        });
        return map;
    }

    async function animatePunctuation(session, ui, trace, charTiles, copy) {
        var punctMap = buildPunctMap(trace);
        var breaks = Object.keys(punctMap)
            .map(function (k) { return { after_char: parseInt(k, 10), mark: punctMap[k] }; })
            .filter(function (b) { return b.after_char >= 1 && b.after_char <= charTiles.length; })
            .sort(function (a, b) { return a.after_char - b.after_char; });
        if (!breaks.length) return true;

        var ribbonRect = ui.ribbon.getBoundingClientRect();
        if (ribbonRect.bottom > window.innerHeight - 16 || ribbonRect.top < 12) {
            ui.ribbon.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            if (!(await sleep(session, 180))) return false;
        }

        ui.formulaEl.textContent = copy.punctFormula;
        ui.noteEl.textContent = copy.punctStart;
        if (!(await sleep(session, 320))) return false;

        for (var i = 0; i < breaks.length; i += 1) {
            if (session.cancelled || session.finished) return false;
            var brk = breaks[i];
            var tile = charTiles[brk.after_char - 1];
            if (!tile) continue;

            var punctEl = createEl('span', 'om-punct-mark', brk.mark);
            punctEl.setAttribute('aria-hidden', 'false');
            tile.insertAdjacentElement('afterend', punctEl);
            ui.noteEl.textContent = copy.punctStep(brk.mark, i + 1, breaks.length);

            void punctEl.offsetWidth;
            punctEl.classList.add('is-shown', 'is-stamped');
            tile.classList.add('is-clause-end');

            var waitMs = i === breaks.length - 1 ? 420 : 300;
            if (!(await sleep(session, waitMs))) return false;
        }

        return !(session.cancelled || session.finished);
    }

    function pageCharAt(trace, pageNum, index) {
        var raw = trace.pages[String(pageNum)];
        if (!raw) return '○';
        return typeof raw === 'string' ? (raw.charAt(index) || '○') : (raw[index] || '○');
    }

    function paintPage(ui, trace, pageNum, hitSlots, activeSlot, copy) {
        var start = (pageNum - 1) * 100 + 1;
        var end = start + 99;
        ui.pageEl.textContent = copy.page(pageNum, start + '–' + end);

        for (var i = 0; i < 100; i += 1) {
            var ch = pageCharAt(trace, pageNum, i);
            var cell = ui.cells[i];
            cell.textContent = ch;
            cell.className = 'om-cell';
            if (ch === '○') cell.classList.add('is-placeholder');
            if (hitSlots[pageNum + ':' + i]) cell.classList.add('is-visited');
            if (i === activeSlot) cell.classList.add('is-active');
        }
    }

    function createSvgEl(tag, attrs) {
        var el = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                el.setAttribute(k, String(attrs[k]));
            });
        }
        return el;
    }

    function clipPolygonHalfPlane(poly, evalFn, keepPositive) {
        if (!poly.length) return [];
        var out = [];
        var n = poly.length;
        for (var i = 0; i < n; i += 1) {
            var a = poly[i];
            var b = poly[(i + 1) % n];
            var fa = evalFn(a);
            var fb = evalFn(b);
            var aIn = keepPositive ? fa >= 0 : fa <= 0;
            var bIn = keepPositive ? fb >= 0 : fb <= 0;
            if (aIn && bIn) {
                out.push(b);
            } else if (aIn && !bIn) {
                var t1 = fa / (fa - fb);
                out.push({ x: a.x + t1 * (b.x - a.x), y: a.y + t1 * (b.y - a.y) });
            } else if (!aIn && bIn) {
                var t2 = fa / (fa - fb);
                out.push({ x: a.x + t2 * (b.x - a.x), y: a.y + t2 * (b.y - a.y) });
                out.push(b);
            }
        }
        return out;
    }

    function reflectPolygon(poly, nx, ny, s, height, curlFactor) {
        var factor = 2 * (curlFactor || 0.88);
        return poly.map(function (p) {
            var dist = s - (nx * p.x + ny * (height - p.y));
            if (dist <= 0) return { x: p.x, y: p.y };
            return {
                x: p.x + factor * dist * nx,
                y: p.y - factor * dist * ny
            };
        });
    }

    function polyToCssPoints(poly) {
        return poly.map(function (p) {
            return p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px';
        }).join(', ');
    }

    function polyToSvgPoints(poly) {
        return poly.map(function (p) {
            return p.x.toFixed(1) + ',' + p.y.toFixed(1);
        }).join(' ');
    }

    function flipToPage(session, ui, trace, fromPage, nextPage, hitSlots, copy, durationBase) {
        if (session.cancelled || session.finished) return Promise.resolve(false);
        clearPageTurn(ui);
        clearScanTrail(ui);

        var stage = ui.pageStage || ui.gridFrame;
        var W = stage.clientWidth || 300;
        var H = stage.clientHeight || 300;

        var oldLeaf = createEl('div', 'om-curl-old');
        var oldGridClone = ui.grid.cloneNode(true);
        oldGridClone.removeAttribute('aria-label');
        oldGridClone.classList.add('om-curl-old-grid');
        oldLeaf.append(oldGridClone, createEl('span', 'om-curl-badge', copy.leafBadge(fromPage)));

        paintPage(ui, trace, nextPage, hitSlots, -1, copy, false);

        ui.pageEl.classList.remove('is-page-bump');
        void ui.pageEl.offsetWidth;
        ui.pageEl.classList.add('is-page-bump');

        curlSeq += 1;
        var uid = 'omc' + curlSeq;
        var svg = createSvgEl('svg', {
            class: 'om-curl-svg',
            viewBox: '0 0 ' + W + ' ' + H,
            'aria-hidden': 'true'
        });
        var defs = createSvgEl('defs');

        var filter = createSvgEl('filter', {
            id: uid + 'shadow',
            x: '-30%',
            y: '-30%',
            width: '160%',
            height: '160%'
        });
        filter.appendChild(createSvgEl('feGaussianBlur', { stdDeviation: 6 }));
        var comp = createSvgEl('feComponentTransfer');
        comp.appendChild(createSvgEl('feFuncA', { type: 'linear', slope: 0.24 }));
        filter.appendChild(comp);
        defs.appendChild(filter);

        var flapGrad = createSvgEl('linearGradient', {
            id: uid + 'flap',
            gradientUnits: 'userSpaceOnUse',
            x1: 0, y1: H, x2: W * 0.5, y2: H * 0.5
        });
        flapGrad.append(
            createSvgEl('stop', { offset: '0%', 'stop-color': '#cbb896' }),
            createSvgEl('stop', { offset: '28%', 'stop-color': '#ede0c4' }),
            createSvgEl('stop', { offset: '68%', 'stop-color': '#e4d2b0' }),
            createSvgEl('stop', { offset: '100%', 'stop-color': '#d6c199' })
        );
        defs.appendChild(flapGrad);

        var underGrad = createSvgEl('linearGradient', {
            id: uid + 'under',
            gradientUnits: 'userSpaceOnUse',
            x1: 0, y1: H, x2: 0, y2: H
        });
        underGrad.append(
            createSvgEl('stop', { offset: '0%', 'stop-color': 'rgba(48, 30, 14, 0.25)' }),
            createSvgEl('stop', { offset: '100%', 'stop-color': 'rgba(48, 30, 14, 0)' })
        );
        defs.appendChild(underGrad);
        svg.appendChild(defs);

        var underShadowPoly = createSvgEl('polygon', { fill: 'url(#' + uid + 'under)' });
        var flapShadowPoly = createSvgEl('polygon', {
            fill: 'rgba(48, 30, 14, 0.85)',
            filter: 'url(#' + uid + 'shadow)'
        });
        var flapPoly = createSvgEl('polygon', {
            fill: 'url(#' + uid + 'flap)',
            stroke: '#baa37d',
            'stroke-width': 0.7,
            'stroke-opacity': 0.78
        });
        svg.append(underShadowPoly, flapShadowPoly, flapPoly);
        stage.append(oldLeaf, svg);

        var durMs = Math.max(220, paceMs(session, durationBase || 280));
        var rect = [
            { x: 0, y: 0 },
            { x: W, y: 0 },
            { x: W, y: H },
            { x: 0, y: H }
        ];
        var nowFn = (window.performance && typeof window.performance.now === 'function')
            ? function () { return window.performance.now(); }
            : function () { return Date.now(); };
        var rafFn = typeof window.requestAnimationFrame === 'function'
            ? function (cb) { return window.requestAnimationFrame(cb); }
            : function (cb) { return setTimeout(function () { cb(nowFn()); }, 16); };

        return new Promise(function (resolve) {
            var startTime = nowFn();

            function tick(now) {
                session.rafId = null;
                if (session.cancelled || session.finished) {
                    clearPageTurn(ui);
                    resolve(false);
                    return;
                }

                var rawT = Math.min(1, Math.max(0, (now - startTime) / durMs));
                var u = rawT < 0.5
                    ? 2 * rawT * rawT
                    : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

                var theta = 0.68 + 0.16 * u;
                var nx = Math.cos(theta);
                var ny = Math.sin(theta);
                var maxS = nx * W + ny * H;
                var s = u * maxS * 1.04;

                var evalFn = function (p) { return nx * p.x + ny * (H - p.y) - s; };
                var remainPoly = clipPolygonHalfPlane(rect, evalFn, true);
                oldLeaf.style.clipPath = remainPoly.length >= 3
                    ? 'polygon(' + polyToCssPoints(remainPoly) + ')'
                    : 'polygon(0 0, 0 0, 0 0)';

                var peeledPoly = clipPolygonHalfPlane(rect, evalFn, false);
                var tailOpacity = u > 0.78 ? Math.max(0, 1 - (u - 0.78) / 0.22) : 1;

                if (peeledPoly.length >= 3) {
                    var reflected = reflectPolygon(peeledPoly, nx, ny, s, H, 0.88);
                    var creasePts = peeledPoly.filter(function (p) {
                        return Math.abs(evalFn(p)) < 0.75;
                    });
                    var midX;
                    var midY;
                    if (creasePts.length >= 2) {
                        midX = creasePts.reduce(function (acc, p) { return acc + p.x; }, 0) / creasePts.length;
                        midY = creasePts.reduce(function (acc, p) { return acc + p.y; }, 0) / creasePts.length;
                    } else {
                        midX = Math.max(0, Math.min(W, s * nx * 0.5));
                        midY = Math.max(0, Math.min(H, H - s * ny * 0.5));
                    }

                    var maxDepth = 24;
                    reflected.forEach(function (r) {
                        var d = nx * (r.x - midX) - ny * (r.y - midY);
                        if (d > maxDepth) maxDepth = d;
                    });

                    flapGrad.setAttribute('x1', midX.toFixed(1));
                    flapGrad.setAttribute('y1', midY.toFixed(1));
                    flapGrad.setAttribute('x2', (midX + maxDepth * nx).toFixed(1));
                    flapGrad.setAttribute('y2', (midY - maxDepth * ny).toFixed(1));

                    underGrad.setAttribute('x1', midX.toFixed(1));
                    underGrad.setAttribute('y1', midY.toFixed(1));
                    underGrad.setAttribute('x2', (midX - 32 * nx).toFixed(1));
                    underGrad.setAttribute('y2', (midY + 32 * ny).toFixed(1));

                    var band = clipPolygonHalfPlane(peeledPoly, function (p) {
                        return evalFn(p) + 32;
                    }, true);
                    underShadowPoly.setAttribute('points', band.length >= 3 ? polyToSvgPoints(band) : '');
                    underShadowPoly.setAttribute('opacity', tailOpacity.toFixed(3));

                    var shadowShift = reflected.map(function (r) {
                        return { x: r.x + 9 * nx, y: r.y - 9 * ny };
                    });
                    flapShadowPoly.setAttribute('points', polyToSvgPoints(shadowShift));
                    flapShadowPoly.setAttribute('opacity', tailOpacity.toFixed(3));

                    flapPoly.setAttribute('points', polyToSvgPoints(reflected));
                    flapPoly.setAttribute('opacity', tailOpacity.toFixed(3));
                } else {
                    underShadowPoly.setAttribute('points', '');
                    flapShadowPoly.setAttribute('points', '');
                    flapPoly.setAttribute('points', '');
                }

                if (rawT < 1) {
                    session.rafId = rafFn(tick);
                } else {
                    clearPageTurn(ui);
                    resolve(true);
                }
            }

            session.rafId = rafFn(tick);
        });
    }

    function clearScanTrail(ui) {
        for (var i = 0; i < 100; i += 1) {
            ui.cells[i].classList.remove('is-scanning', 'is-trail-1', 'is-trail-2', 'is-trail-3');
        }
    }

    function markScanCursor(ui, slot) {
        clearScanTrail(ui);
        if (slot >= 0 && slot < 100) ui.cells[slot].classList.add('is-scanning');
        if (slot - 1 >= 0) ui.cells[slot - 1].classList.add('is-trail-1');
        if (slot - 2 >= 0) ui.cells[slot - 2].classList.add('is-trail-2');
        if (slot - 3 >= 0) ui.cells[slot - 3].classList.add('is-trail-3');
    }

    function sweepFastPage(session, ui, pageNum, fromSlot, toSlot, targetGlobal, copy) {
        if (fromSlot > toSlot) return Promise.resolve(true);
        if (session.cancelled || session.finished) return Promise.resolve(false);
        var pageBase = (pageNum - 1) * 100;
        var nowFn = (window.performance && typeof window.performance.now === 'function')
            ? function () { return window.performance.now(); }
            : function () { return Date.now(); };
        var rafFn = typeof window.requestAnimationFrame === 'function'
            ? function (cb) { return window.requestAnimationFrame(cb); }
            : function (cb) { return setTimeout(function () { cb(nowFn()); }, 16); };

        return new Promise(function (resolve) {
            var lastTime = nowFn();
            var progress = 0;
            var lastPainted = -1;
            var holdingEnd = false;

            function tick(now) {
                session.rafId = null;
                if (session.cancelled || session.finished) {
                    resolve(false);
                    return;
                }
                if (holdingEnd) {
                    resolve(true);
                    return;
                }

                var dt = Math.min(60, Math.max(0, now - lastTime));
                lastTime = now;
                var msPerCell = (FAST_CELL_BASE_MS * BASE_PACE_SCALE) / (session.speed || 1);
                progress += dt / msPerCell;
                var slot = Math.min(toSlot, fromSlot + Math.floor(progress));

                if (slot !== lastPainted) {
                    markScanCursor(ui, slot);
                    ui.noteEl.textContent = copy.scanning(pageBase + slot + 1, targetGlobal);
                    lastPainted = slot;
                }

                if (slot >= toSlot) {
                    holdingEnd = true;
                    session.rafId = rafFn(tick);
                } else {
                    session.rafId = rafFn(tick);
                }
            }

            markScanCursor(ui, fromSlot);
            ui.noteEl.textContent = copy.scanning(pageBase + fromSlot + 1, targetGlobal);
            lastPainted = fromSlot;
            if (fromSlot >= toSlot) {
                holdingEnd = true;
            }
            session.rafId = rafFn(tick);
        });
    }

    async function sweepSlots(session, ui, pageNum, fromSlot, toSlot, targetGlobal, copy, opts) {
        if (fromSlot > toSlot) return true;
        var total = toSlot - fromSlot + 1;
        var slowTail = Boolean(opts && opts.slowFinish);
        var exitBoost = Boolean(opts && opts.exitSweep);
        var pageBase = (pageNum - 1) * 100;

        for (var s = fromSlot; s <= toSlot; s += 1) {
            if (session.cancelled || session.finished) return false;
            markScanCursor(ui, s);
            ui.noteEl.textContent = copy.scanning(pageBase + s + 1, targetGlobal);

            var remaining = toSlot - s;
            var delay;
            if (exitBoost) {
                delay = 14;
            } else if (slowTail) {
                if (remaining === 0) delay = 120;
                else if (remaining === 1) delay = 92;
                else if (remaining <= 3) delay = 64;
                else if (remaining <= 6) delay = 44;
                else if (total > 20 && remaining > 12) delay = 14;
                else delay = 28;
            } else {
                delay = total > 24 ? 14 : 26;
            }
            var ok = await sleep(session, delay);
            if (!ok) return false;
        }
        return true;
    }

    async function animateHeroCharacter(session, ui, ch, captionText, destTile, isPlaceholder) {
        removeHero(session);
        var frameRect = ui.gridFrame.getBoundingClientRect();
        var centerX = frameRect.left + frameRect.width / 2;
        var centerY = frameRect.top + frameRect.height / 2;

        var hero = createEl('div', 'om-hero-float' + (isPlaceholder ? ' is-placeholder-hero' : ''));
        var glyph = createEl('span', 'om-hero-glyph', ch);
        var caption = createEl('span', 'om-hero-caption', captionText);
        hero.append(glyph, caption);
        hero.style.left = centerX + 'px';
        hero.style.top = centerY + 'px';
        document.body.appendChild(hero);
        session.floatingEl = hero;

        // Force layout then bloom in
        void hero.offsetWidth;
        hero.classList.add('is-bloom');

        var holdMs = isPlaceholder ? 560 : 540;
        var ok = await sleep(session, 220 + holdMs);
        if (!ok) {
            removeHero(session);
            return false;
        }

        if (!destTile) {
            hero.classList.add('is-fading');
            await sleep(session, 220);
            removeHero(session);
            return !(session.cancelled || session.finished);
        }

        // Scroll destination gently if below viewport fold
        var destRect = destTile.getBoundingClientRect();
        if (destRect.bottom > window.innerHeight - 24 || destRect.top < 16) {
            destTile.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            await sleep(session, 160);
            if (session.cancelled || session.finished) {
                removeHero(session);
                return false;
            }
            destRect = destTile.getBoundingClientRect();
        }

        var heroRect = hero.getBoundingClientRect();
        var heroCX = heroRect.left + heroRect.width / 2;
        var heroCY = heroRect.top + heroRect.height / 2;
        var destCX = destRect.left + destRect.width / 2;
        var destCY = destRect.top + destRect.height / 2;
        var dx = destCX - heroCX;
        var dy = destCY - heroCY;
        var targetScale = Math.max(0.22, Math.min(0.45, destRect.width / Math.max(heroRect.width, 1)));
        var flyMs = Math.max(220, paceMs(session, 360));

        caption.classList.add('is-hidden');
        hero.style.transition =
            'transform ' + flyMs + 'ms cubic-bezier(0.22, 0.78, 0.25, 1), opacity ' + flyMs + 'ms ease';
        hero.style.transform =
            'translate(-50%, -50%) translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px) scale(' +
            targetScale.toFixed(3) + ')';
        hero.style.opacity = '0.92';

        var arrived = await rawSleep(session, flyMs + 20);
        removeHero(session);
        if (!arrived) return false;

        destTile.classList.add('is-shown', 'is-landed');
        return true;
    }

    function runSequence(container, trace, options) {
        var copy = getCopy(options.lang);
        var themeClass = options.lang === 'en' ? 'om-theme-en' : 'om-theme-zh';
        var ui = buildUI(container, copy, themeClass);

        var session = {
            cancelled: false,
            finished: false,
            timers: [],
            rafId: null,
            floatingEl: null,
            speed: 1,
            ui: ui
        };
        activeSessions.set(container, session);

        if (typeof window.requestAnimationFrame === 'function') {
            window.requestAnimationFrame(function () {
                if (!session.cancelled && !session.finished) {
                    centerMatrixCard(ui.root);
                }
            });
        } else {
            centerMatrixCard(ui.root);
        }

        var steps = trace.steps || [];
        var reduced = window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var charCountTotal = steps.filter(function (s) { return s.role === 'character'; }).length;

        function finish(resolve) {
            if (session.finished) return;
            session.finished = true;
            clearTimers(session);
            removeHero(session);
            clearPageTurn(ui);
            clearScanTrail(ui);

            ui.ribbonChars.replaceChildren();
            var punctMap = buildPunctMap(trace);
            var hitSlots = {};
            var lastPage = steps.length ? steps[steps.length - 1].page_number : 1;
            var lastSlot = -1;
            var collected = 0;

            steps.forEach(function (step) {
                var slot = (step.global_index - 1) % 100;
                if (step.role === 'character') {
                    hitSlots[step.page_number + ':' + slot] = true;
                    collected += 1;
                    ui.ribbonChars.appendChild(createEl('span', 'om-char-tile is-shown', step.value));
                    if (punctMap[collected]) {
                        ui.ribbonChars.appendChild(
                            createEl('span', 'om-punct-mark is-shown', punctMap[collected])
                        );
                    }
                } else if (step.role === 'terminator') {
                    lastPage = step.page_number;
                    lastSlot = slot;
                }
            });

            if (steps.length) {
                paintPage(ui, trace, lastPage, hitSlots, lastSlot, copy, false);
                if (lastSlot >= 0 && ui.cells[lastSlot]) {
                    ui.cells[lastSlot].classList.add('is-terminator');
                }
            }

            if (trace.termination_reason === 'dictionary_end') {
                ui.noteEl.textContent = copy.dictEnd;
            } else {
                ui.noteEl.textContent = copy.done(collected);
                ui.ribbonChars.appendChild(createEl('span', 'om-stop-seal', copy.stopSeal));
            }
            ui.formulaEl.textContent = copy.start(trace.start_index) + ' · +384';
            ui.speedBtn.hidden = true;
            ui.skipBtn.hidden = true;
            ui.replayBtn.hidden = false;

            if (typeof options.onComplete === 'function') options.onComplete();
            resolve(true);
        }

        return new Promise(function (resolve) {
            ui.speedBtn.addEventListener('click', function () {
                if (session.speed === 1) {
                    session.speed = 2;
                    ui.speedBtn.textContent = copy.speedFast;
                    ui.speedBtn.setAttribute('aria-pressed', 'true');
                } else {
                    session.speed = 1;
                    ui.speedBtn.textContent = copy.speedSlow;
                    ui.speedBtn.setAttribute('aria-pressed', 'false');
                }
            });
            ui.skipBtn.addEventListener('click', function () {
                finish(resolve);
            });
            ui.replayBtn.addEventListener('click', function () {
                runSequence(container, trace, Object.assign({}, options, { onComplete: null }));
            });

            if (reduced || !steps.length || charCountTotal === 0) {
                finish(resolve);
                return;
            }

            (async function runRitual() {
                var hitSlots = {};
                var currentPage = 1;
                var currentSlot = -1;
                var prevGlobal = null;
                var charOrd = 0;
                var charTiles = [];
                var hasTerminator = false;

                paintPage(ui, trace, 1, hitSlots, -1, copy, false);
                if (!(await sleep(session, 320))) return;

                for (var idx = 0; idx < steps.length; idx += 1) {
                    if (session.cancelled || session.finished) return;

                    var step = steps[idx];
                    var targetPage = step.page_number;
                    var targetSlot = (step.global_index - 1) % 100;

                    ui.formulaEl.textContent = prevGlobal === null
                        ? copy.start(step.global_index)
                        : copy.jump(prevGlobal, step.global_index);

                    if (prevGlobal === null) {
                        // First lookup: sweep every non-hit page 0->99 at 4x speed, curling from bottom-left
                        if (targetPage > 1) {
                            for (var fp = 1; fp < targetPage; fp += 1) {
                                if (!(await sweepFastPage(session, ui, fp, 0, 99, step.global_index, copy))) return;
                                ui.noteEl.textContent = copy.flipping(fp + 1, step.global_index);
                                if (!(await flipToPage(session, ui, trace, fp, fp + 1, hitSlots, copy, 280))) return;
                                currentPage = fp + 1;
                            }
                        }
                        var initFrom = targetSlot > 32 ? Math.max(0, targetSlot - 28) : 0;
                        if (initFrom > 0) {
                            if (!(await sweepFastPage(
                                session, ui, targetPage, 0, initFrom - 1, step.global_index, copy
                            ))) return;
                        }
                        if (!(await sweepSlots(
                            session, ui, targetPage, initFrom, targetSlot, step.global_index, copy,
                            { slowFinish: true }
                        ))) return;
                    } else {
                        // Subsequent +384 jump: finish current page to bottom-left (99) at 4x, curl through non-hit pages at 4x
                        if (currentPage === targetPage) {
                            if (!(await sweepSlots(
                                session, ui, currentPage, currentSlot + 1, targetSlot, step.global_index, copy,
                                { slowFinish: true }
                            ))) return;
                        } else {
                            if (currentSlot + 1 <= 99) {
                                if (!(await sweepFastPage(
                                    session, ui, currentPage, currentSlot + 1, 99, step.global_index, copy
                                ))) return;
                            }
                            while (currentPage < targetPage) {
                                var nextP = currentPage + 1;
                                ui.noteEl.textContent = copy.flipping(nextP, step.global_index);
                                var flipDur = nextP === targetPage ? 300 : 280;
                                if (!(await flipToPage(
                                    session, ui, trace, currentPage, nextP, hitSlots, copy, flipDur
                                ))) return;
                                currentPage = nextP;
                                if (currentPage < targetPage) {
                                    if (!(await sweepFastPage(
                                        session, ui, currentPage, 0, 99, step.global_index, copy
                                    ))) return;
                                }
                            }
                            var landFrom = Math.max(0, targetSlot - 15);
                            if (landFrom > 0) {
                                if (!(await sweepFastPage(
                                    session, ui, targetPage, 0, landFrom - 1, step.global_index, copy
                                ))) return;
                            }
                            if (!(await sweepSlots(
                                session, ui, targetPage, landFrom, targetSlot, step.global_index, copy,
                                { slowFinish: true }
                            ))) return;
                        }
                    }

                    if (session.cancelled || session.finished) return;
                    clearScanTrail(ui);
                    currentPage = targetPage;
                    currentSlot = targetSlot;
                    prevGlobal = step.global_index;

                    if (step.role === 'leading_placeholder') {
                        paintPage(ui, trace, targetPage, hitSlots, targetSlot, copy, false);
                        ui.cells[targetSlot].classList.add('is-leading');
                        ui.noteEl.textContent = copy.leadSkip.replace('{idx}', String(step.global_index));
                        if (!(await animateHeroCharacter(session, ui, '○', copy.leadSub, null, true))) {
                            return;
                        }
                    } else if (step.role === 'character') {
                        charOrd += 1;
                        hitSlots[targetPage + ':' + targetSlot] = true;
                        paintPage(ui, trace, targetPage, hitSlots, targetSlot, copy, false);
                        ui.cells[targetSlot].classList.add('is-hit');
                        ui.noteEl.textContent = copy.hitChar(charOrd, step.value);

                        var destTile = createEl('span', 'om-char-tile is-target-pending', step.value);
                        ui.ribbonChars.appendChild(destTile);
                        charTiles.push(destTile);
                        var caption = copy.hitCaption(targetPage, step.global_index, charOrd);
                        if (!(await animateHeroCharacter(session, ui, step.value, caption, destTile, false))) {
                            return;
                        }
                        if (!(await sleep(session, 150))) return;
                    } else if (step.role === 'terminator') {
                        paintPage(ui, trace, targetPage, hitSlots, targetSlot, copy, false);
                        ui.cells[targetSlot].classList.add('is-terminator');
                        ui.noteEl.textContent = copy.termStop;
                        hasTerminator = true;
                        if (!(await animateHeroCharacter(session, ui, copy.stopSeal, copy.termSub, null, true))) {
                            return;
                        }
                    }
                }

                if (!(await animatePunctuation(session, ui, trace, charTiles, copy))) return;
                if (hasTerminator || trace.termination_reason !== 'dictionary_end') {
                    ui.ribbonChars.appendChild(createEl('span', 'om-stop-seal is-stamped', copy.stopSeal));
                    if (!(await sleep(session, 320))) return;
                }
                finish(resolve);
            }());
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
