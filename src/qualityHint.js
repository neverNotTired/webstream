import { hintEl, videoEl } from './dom.js';
import { sleep } from './utils.js';

const BAD_W = 1000;
const BAD_H = 600;

const SECONDS_START = 30;
const MAX_ATTEMPTS  = 2;

let seconds = SECONDS_START;
let attempts = 0;
let countdownId = null;
let qualityTimer = null;

function isBadQuality() {
    const w = videoEl.videoWidth | 0;
    const h = videoEl.videoHeight | 0;
    if (!w || !h) return false;
    return (w < BAD_W || h < BAD_H);
}

function updateQualityHint() {
    const w = videoEl.videoWidth | 0;
    const h = videoEl.videoHeight | 0;
    if (!w || !h) { hintEl.hidden = true; return; }

    if (isBadQuality()) {
        hintEl.hidden = false;
        const label = seconds === 1 ? 'second' : 'seconds';
        if (Math.min(attempts + 1, MAX_ATTEMPTS) === MAX_ATTEMPTS) {
            return; // last attempt—don’t render misleading countdown
        }
        hintEl.innerHTML =
            `Low quality detected (${w}×${h}).<br>` +
            `Please wait ${seconds} ${label}… ` +
            `(attempt ${Math.min(attempts + 1, MAX_ATTEMPTS)} of ${MAX_ATTEMPTS}).`;
    } else {
        hintEl.hidden = true;
    }
}

async function safeRestart({ start, stop }) {
    try {
        stop();
        await sleep(150);
        await start();
        await sleep(300);
    } catch (e) {
        console.warn('safeRestart failed:', e);
    }
}

function startQualityWatch() {
    stopQualityWatch();
    qualityTimer = setInterval(updateQualityHint, 1000);
}
function stopQualityWatch() {
    if (qualityTimer) clearInterval(qualityTimer), qualityTimer = null;
    hintEl.hidden = true;
}

function startCountdownImpl(api) {
    if (countdownId) clearInterval(countdownId);
    seconds = SECONDS_START;

    countdownId = setInterval(async () => {
        seconds = Math.max(0, seconds - 1);

        if (seconds === 0) {
            clearInterval(countdownId);
            countdownId = null;

            if (isBadQuality()) {
                if (attempts >= MAX_ATTEMPTS) {
                    hintEl.hidden = false;
                    hintEl.innerHTML = ``; // exhausted attempts—show minimal UI
                    return;
                }
                attempts++;
                hintEl.hidden = false;
                hintEl.innerHTML = `Low quality detected.<br>Retrying… (attempt ${attempts} of ${MAX_ATTEMPTS})`;

                await safeRestart(api);
                startCountdownImpl(api);
                return;
            } else {
                attempts = 0;
                hintEl.hidden = true;
                return;
            }
        }

        updateQualityHint();
    }, 1000);
}

export function startQualityUI(api /* { start, stop } */) {
    updateQualityHint();
    startCountdownImpl(api);
    startQualityWatch();
}

export function stopQualityUI() {
    if (countdownId) clearInterval(countdownId), countdownId = null;
    stopQualityWatch();
}
