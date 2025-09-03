// Shows decoded size, track info, and FPS using rVFC if available
let rVFCcancel = null;

export function startQualityMonitor(stream, { videoEl, statsEl }) {
    if (!stream) return;
    statsEl.hidden = false;

    const vt = stream.getVideoTracks()[0];
    let frames = 0, lastTs = 0, fps = 0;

    const renderStats = (ts) => {
        const s = vt.getSettings ? vt.getSettings() : {};
        const renderedW = videoEl.videoWidth || 0;
        const renderedH = videoEl.videoHeight || 0;

        statsEl.textContent =
            `Video:  ${renderedW}x${renderedH} @ ${fps.toFixed(1)}fps
            Device: ${s.deviceId ? s.deviceId.slice(0,8)+'…' : 'default'}
            Muted:  ${vt.muted ? 'yes' : 'no'} | Ready: ${videoEl.readyState}`;

        // if rVFC exists, we're called each frame elsewhere
    };

    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
        const onFrame = (now) => {
            frames++;
            if (!lastTs) lastTs = now;
            const dt = now - lastTs;
            if (dt >= 1000) { fps = (frames * 1000) / dt; frames = 0; lastTs = now; }
            renderStats(now);
            videoEl.requestVideoFrameCallback(onFrame);
        };
        videoEl.requestVideoFrameCallback(onFrame);
        rVFCcancel = () => {};
    } else {
        // Fallback: estimate via currentTime deltas
        let lastTime = videoEl.currentTime;
        const id = setInterval(() => {
            const t = videoEl.currentTime;
            const dt = t - lastTime;
            if (dt > 0) fps = 1 / dt;
            lastTime = t;
            renderStats(performance.now());
        }, 500);
        rVFCcancel = () => clearInterval(id);
    }

    videoEl.addEventListener('resize', () => renderStats(performance.now()));
    vt.onmute = vt.onunmute = vt.onended = () => renderStats(performance.now());
    renderStats(performance.now());
}

export function stopQualityMonitor({ statsEl }) {
    statsEl.hidden = true;
    if (rVFCcancel) rVFCcancel();
    rVFCcancel = null;
}
