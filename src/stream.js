import { autoBumpResolution } from './autoBump.js';
import { startQualityMonitor, stopQualityMonitor } from './qualityMonitor.js';
import { videoEl, statsEl, startBtn, stopBtn } from './dom.js';

let currentStream = null;

export function getCurrentStream() { 
    return currentStream; 
}

function setButtons(running) {
    startBtn.disabled = running;
    stopBtn.disabled  = !running;
}

export function swapStream(newStream) {
    stopInternal({ keepButtons: true, keepVideoEl: false }); // stop old tracks safely
    currentStream = newStream;
    videoEl.srcObject = newStream;
}

async function openGeneric() {
    // Ask for video first; then try audio separately
    const v = await navigator.mediaDevices.getUserMedia({
        video: { width:{ideal:1920}, height:{ideal:1080}, frameRate:{ideal:60, max:60}, resizeMode:'none' },
        audio: false
    });

    let a = null;
    try {
        a = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
        console.warn('Mic denied/blocked; continuing with video only:', e.name);
    }

    return new MediaStream([
        ...v.getVideoTracks(),
        ...(a ? a.getAudioTracks() : [])
    ]);
}

export async function start() {
    stop(); // just in case
    const s = await openGeneric();
    currentStream = s;
    videoEl.srcObject = s;

    // kick off quality monitor + autobump
    startQualityMonitor(currentStream, { videoEl, statsEl });
    autoBumpResolution(currentStream, {
        videoEl,
        getCurrentStream,
        swapStream
    });

    setButtons(true);
}

function stopInternal({ keepButtons = false, keepVideoEl = false } = {}) {
    if (currentStream) {
        currentStream.getTracks().forEach(t => t.stop());
        currentStream = null;
    }
    if (!keepVideoEl) videoEl.srcObject = null;
    stopQualityMonitor({ statsEl });
    if (!keepButtons) setButtons(false);
}

export function stop() {
    stopInternal();
}
