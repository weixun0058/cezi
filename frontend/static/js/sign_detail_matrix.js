/**
 * Lazy-loaded interactive 12,700-character matrix preview on 384 sign detail pages.
 * Does not fetch matrix data until the reader explicitly clicks the preview button.
 */
(function () {
    'use strict';

    var btn = document.getElementById('sign-matrix-demo-btn');
    var stage = document.getElementById('sign-matrix-stage');
    if (!btn || !stage) return;

    btn.addEventListener('click', function () {
        var signNumber = parseInt(btn.getAttribute('data-sign-number'), 10);
        var lang = btn.getAttribute('data-lang') || 'en';
        if (!Number.isInteger(signNumber) || signNumber < 1 || signNumber > 384) return;
        if (!window.OracleMatrix || typeof window.OracleMatrix.play !== 'function') return;

        btn.disabled = true;
        btn.hidden = true;
        stage.hidden = false;
        window.OracleMatrix.play(stage, signNumber, { lang: lang });
    });
}());
