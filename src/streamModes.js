export const MODES = [
  { w:1920, h:1080, fps:60 },
  { w:1920, h:1080, fps:30 },
  { w:1280, h:720,  fps:60 },
  { w:1280, h:720,  fps:30 },
];

export async function forceExactMode({ vidId, audId }) {
  for (const m of MODES) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: vidId ? { exact: vidId } : undefined,
          width:    { exact: m.w },
          height:   { exact: m.h },
          frameRate:{ ideal: m.fps, max: m.fps },
          resizeMode: 'none'
        },
        audio: audId ? {
          deviceId: { exact: audId },
          channelCount: 2,
          sampleRate: 48000,
          echoCancellation:false, noiseSuppression:false, autoGainControl:false
        } : false
      });

      // sanity: verify we really got it
      await new Promise(r => setTimeout(r, 150));
      const st = s.getVideoTracks()[0].getSettings();
      if (st.width >= m.w && st.height >= m.h) return s;

      s.getTracks().forEach(t => t.stop());
    } catch {
      // try next mode
    }
  }
  return null;
}
