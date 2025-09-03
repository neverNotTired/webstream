import { fsBtn, startBtn, stopBtn, videoEl } from './dom.js';
import { listDevices } from './devices.js';
import { start, stop } from './stream.js';
import { startQualityUI, stopQualityUI } from './qualityHint.js';

async function init() {
    // Buttons
    fsBtn.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else videoEl.requestFullscreen().catch(() => {});
    });

    startBtn.addEventListener('click', async () => {
        try {
            await start();
            startQualityUI({ start, stop });
        } catch (err) {
            const name = err?.name || 'Error';
            console.error('getUserMedia failed:', name, err?.message, err);
            alert(`${name}: ${err?.message || '(no message)'}`);
        }
    });

    stopBtn.addEventListener('click', () => {
        stopQualityUI();
        stop();
    });

    // Pre-populate devices WITHOUT prompting; labels may be blank until user grants
    try { 
        await listDevices({ prompt: false }); 
    } catch (e) {
        console.warn('listDevices failed (non-fatal):', e);
    }
}

init();
