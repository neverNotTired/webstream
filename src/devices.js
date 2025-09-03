// Device discovery + helpers
export async function listDevices({ prompt = false } = {}) {
    // Only prompt if explicitly asked
    if (prompt) {
        try { 
            await navigator.mediaDevices.getUserMedia({ video: true, audio: true }); 
        } catch {}
    }

    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter(d => d.kind === 'videoinput');
    const mics = devices.filter(d => d.kind === 'audioinput');
    const outs = devices.filter(d => d.kind === 'audiooutput');

    const capCam = cams.find(d => /hdmi|capture|uvc/i.test(d.label));
    const capMic = mics.find(d => /hdmi|capture|uvc/i.test(d.label));

    return { cams, mics, outs, capCam, capMic };
}

export async function findMatchingMic(videoDeviceId) {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const cam = devs.find(d => d.kind === 'videoinput' && d.deviceId === videoDeviceId);
    const mic = devs.find(d => d.kind === 'audioinput' && cam && d.groupId === cam.groupId);
    return mic && mic.deviceId;
}
