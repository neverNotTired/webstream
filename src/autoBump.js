import { forceExactMode } from './streamModes.js';
import { findMatchingMic } from './devices.js';
import { sleep } from './utils.js';

export async function autoBumpResolution(streamRef, { videoEl, getCurrentStream, swapStream }) {
    const MAX_TRIES = 8;
    const THRESH_W = 1000;
    let tries = 0;

    const vt = streamRef.getVideoTracks()[0];
    const vidId = vt.getSettings().deviceId;
    const audId = await findMatchingMic(vidId).catch(() => undefined);

    while (getCurrentStream() === streamRef && tries < MAX_TRIES) {
        await sleep(5000);
        if (!getCurrentStream() || getCurrentStream() !== streamRef) return;
        if ((videoEl.videoWidth || 0) >= THRESH_W) return;

        const fixed = await forceExactMode({ vidId, audId }).catch(() => null);
        if (fixed) {
            // atomically swap if still current
            if (getCurrentStream() === streamRef) {
                swapStream(fixed);
            } else {
                fixed.getTracks().forEach(t => t.stop());
            }
            return;
        }
        tries++;
        console.log('Resolution bump failed, trying next resolution...', tries);
    }
}
