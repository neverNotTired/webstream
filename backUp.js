

const statsEl = document.getElementById('stats');
let rVFCcancel = null; // simple guard

function showStats() { statsEl.hidden = false; }
function hideStats() { statsEl.hidden = true; }

function startQualityMonitor(stream) {
  if (!stream) return;
  showStats();

  const vt = stream.getVideoTracks()[0];
  let frames = 0, lastTs = 0, fps = 0;

  // Updates the text block with both *track settings* and *actual decoded size*
  function renderStats(ts) {
    const s = vt.getSettings ? vt.getSettings() : {};
    const renderedW = videoEl.videoWidth || 0;
    const renderedH = videoEl.videoHeight || 0;

    // FPS estimator using requestVideoFrameCallback (Chromium); fallback timer if unavailable
    statsEl.textContent =
// `Track:  ${s.width || '?'}x${s.height || '?'} @ ${s.frameRate || '?'}fps

`Video:  ${renderedW}x${renderedH} @ ${fps.toFixed(1)}fps
Device: ${s.deviceId ? s.deviceId.slice(0,8)+'…' : 'default'}
Muted:  ${vt.muted ? 'yes' : 'no'} | Ready: ${videoEl.readyState}`;

    // schedule next
    if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
      // no-op: rVFC loop will update fps + call render on each frame
    }
  }

  // Track FPS via rVFC if available
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const onFrame = (now /* DOMHighResTimeStamp */, metadata) => {
      frames++;
      if (!lastTs) lastTs = now;
      const dt = now - lastTs;
      if (dt >= 1000) { fps = (frames * 1000) / dt; frames = 0; lastTs = now; }
      renderStats(now);
      videoEl.requestVideoFrameCallback(onFrame);
    };
    videoEl.requestVideoFrameCallback(onFrame);
    rVFCcancel = () => { /* nothing to cancel in rVFC */ };
  } else {
    // Fallback: timer-based estimate using currentTime deltas
    let lastTime = videoEl.currentTime;
    setInterval(() => {
      const t = videoEl.currentTime;
      const dt = t - lastTime;
      if (dt > 0) fps = 1 / dt;
      lastTime = t;
      renderStats(performance.now());
    }, 500);
  }

  // Update when the decoded size changes (e.g., device mode switch)
  videoEl.addEventListener('resize', () => renderStats(performance.now()));

  // Also react to track state changes
  vt.onmute = vt.onunmute = vt.onended = () => renderStats(performance.now());

  // Initial render
  renderStats(performance.now());
}

function stopQualityMonitor() {
  hideStats();
  rVFCcancel = null;
}
  const videoEl   = document.getElementById('view');
  // const videoSel  = document.getElementById('videoSel');
  // const audioSel  = document.getElementById('audioSel');
  // const sinkSel   = document.getElementById('sinkSel');
  const startBtn  = document.getElementById('startBtn');
  const stopBtn   = document.getElementById('stopBtn');
  const fsBtn     = document.getElementById('fsBtn');
  let currentStream;

  // Populate device lists (needs a permission prompt in most browsers)
  async function listDevices() {
    // Kick a harmless permission request so labels populate
    try { await navigator.mediaDevices.getUserMedia({video:true, audio:true}); } catch {}
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter(d => d.kind === 'videoinput');
    const mics = devices.filter(d => d.kind === 'audioinput');
    const outs = devices.filter(d => d.kind === 'audiooutput');

    function fill(sel, items) {
      sel.innerHTML = items.map(d => `<option value="${d.deviceId}">${d.label || d.kind}</option>`).join('');
    }
    // fill(videoSel, cams);
    // fill(audioSel, mics);
    // fill(sinkSel, outs);

    // Try default selections (often your capture card has “HDMI Video”/“HDMI Audio” names)
    const capCam = cams.find(d => /hdmi|capture|uvc/i.test(d.label));
    const capMic = mics.find(d => /hdmi|capture|uvc/i.test(d.label));
    // if (capCam) videoSel.value = capCam.deviceId;
    // if (capMic) audioSel.value = capMic.deviceId;
  }


//   async function start() {
//     stop(); // clean up if already running
//     const constraints = {
//       video: {
//         // deviceId: videoSel.value ? {exact: videoSel.value} : undefined,
//         width:  {ideal: 1920}, height: {ideal: 1080},
//         frameRate: {ideal: 60, max: 60}
//       },
//       audio: {
//         // deviceId: audioSel.value ? {exact: audioSel.value} : undefined,
//         echoCancellation: false, noiseSuppression: false, autoGainControl: false
//       }
//     };
//     currentStream = await navigator.mediaDevices.getUserMedia(constraints);

//     // If the card exposes audio separately, merge the tracks into one stream for the video element
//     const vTrack = currentStream.getVideoTracks()[0];
//     const aTrack = currentStream.getAudioTracks()[0];
//     const merged = new MediaStream([vTrack, ...(aTrack ? [aTrack] : [])]);

//     videoEl.srcObject = merged;

//     // After you set videoEl.srcObject = merged;
// videoEl.srcObject = merged;
// startQualityMonitor(currentStream); // <— add this


//     // Route audio to chosen output device if supported (Chrome/Edge)
//     // if (videoEl.setSinkId && sinkSel.value) {
//     //   try { await videoEl.setSinkId(sinkSel.value); } catch (e) { console.warn('setSinkId failed:', e); }
//     // }

//     startBtn.disabled = true;
//     stopBtn.disabled = false;
//   }

const MODES = [
  { w:1920, h:1080, fps:60 },
  { w:1920, h:1080, fps:30 },
  { w:1280, h:720,  fps:60 },
  { w:1280, h:720,  fps:30 },
];

async function start() {
  stop();

  // Open generically to get deviceIds/groupIds
  const s = await navigator.mediaDevices.getUserMedia({
    video: { width:{ideal:1920}, height:{ideal:1080}, frameRate:{ideal:60, max:60}, resizeMode:'none' },
    audio: { echoCancellation:false, noiseSuppression:false, autoGainControl:false }
  });
  currentStream = s;
  videoEl.srcObject = s;
  autoBumpResolution(s); // <-- keep nudging until it locks
startQualityMonitor(currentStream); // <— add this
      startBtn.disabled = true;
    stopBtn.disabled = false;
}

async function autoBumpResolution(stream) {
  // Try up to N times or until user hits Stop
  const MAX_TRIES = 8;
  const THRESH_W = 1000; // consider anything below this "potato"
  let tries = 0;

  // Learn IDs for exact opens
  const vt = stream.getVideoTracks()[0];
  const vidId = vt.getSettings().deviceId;
  const audId = await findMatchingMic(vidId).catch(()=>undefined);

  while (currentStream === stream && tries < MAX_TRIES) {
    await sleep(5000);

    // Already good? bail.
    if (!currentStream || currentStream !== stream) return;
    if ((videoEl.videoWidth || 0) >= THRESH_W) return;

    // Try to force an exact mode
    const fixed = await forceExactMode(vidId, audId).catch(()=>null);
    if (fixed) {
      // swap streams atomically if user hasn't restarted
      if (currentStream === stream) {
        stop(); // stops old tracks
        currentStream = fixed;
        videoEl.srcObject = fixed;
      } else {
        fixed.getTracks().forEach(t=>t.stop());
      }
      return;
    }
    tries++;
    console.log('Resolution bump failed, trying next resolution...', tries);
  }
  // Give up quietly; user can still hit Stop/Start.
}

async function forceExactMode(vidId, audId) {
  for (const m of MODES) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: vidId ? {exact: vidId} : undefined,
                 width:{exact:m.w}, height:{exact:m.h},
                 frameRate:{ideal:m.fps, max:m.fps}, resizeMode:'none' },
        audio: audId ? {
          deviceId:{exact:audId}, channelCount:2, sampleRate:48000,
          echoCancellation:false, noiseSuppression:false, autoGainControl:false
        } : false
      });
      await sleep(150);
      const st = s.getVideoTracks()[0].getSettings();
      if (st.width >= m.w && st.height >= m.h) return s;
      s.getTracks().forEach(t=>t.stop());
    } catch { /* try next mode */ }
  }
  return null;
}

async function findMatchingMic(vidId) {
  const devs = await navigator.mediaDevices.enumerateDevices();
  const cam = devs.find(d => d.kind === 'videoinput' && d.deviceId === vidId);
  const mic = devs.find(d => d.kind === 'audioinput' && cam && d.groupId === cam.groupId);
  return mic && mic.deviceId;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));


async function forceExactMode(vidId, audId) {
  for (const m of MODES) {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: vidId ? { exact: vidId } : undefined,
          width:  { exact: m.w },
          height: { exact: m.h },
          frameRate: { ideal: m.fps, max: m.fps },
          resizeMode: 'none'
        },
        audio: audId ? {
          deviceId: { exact: audId },
          channelCount: 2,
          sampleRate: 48000,
          echoCancellation:false, noiseSuppression:false, autoGainControl:false
        } : false
      });

      // sanity: verify we *really* got the mode
      await new Promise(r => setTimeout(r, 150));
      const st = s.getVideoTracks()[0].getSettings();
      if (st.width >= m.w && st.height >= m.h) return s;

      s.getTracks().forEach(t=>t.stop());
    } catch { /* try next mode */ }
  }
  return null;
}


  function stop() {
    if (currentStream) {
      currentStream.getTracks().forEach(t => t.stop());
      currentStream = null;
    }
    startBtn.disabled = false;
    stopBtn.disabled = true;
    videoEl.srcObject = null;

    
// In stop()
stopQualityMonitor(); // <— add this

  }

  fsBtn.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else videoEl.requestFullscreen().catch(()=>{});
  });
  startBtn.addEventListener('click', () => start().catch(err => alert(err.message)));
  stopBtn.addEventListener('click', stop);
  listDevices();

const hintEl = document.getElementById('qualityHint');
// thresholds
const BAD_W = 1000;
const BAD_H = 600;

// retry policy
const SECONDS_START   = 30;  // seconds per countdown cycle
const MAX_ATTEMPTS    = 2;  // how many auto stop/start cycles max

let seconds   = SECONDS_START;
let attempts  = 0;
let countdownId = null;

// start the countdown loop
function startCountdown() {
  if (countdownId) clearInterval(countdownId);
  seconds = SECONDS_START;

  countdownId = setInterval(async () => {
    // tick
    seconds = Math.max(0, seconds - 1);

    // if we've hit zero, handle that first so we never render "waiting 0 seconds..."
    if (seconds === 0) {
      clearInterval(countdownId);
      countdownId = null;

      if (isBadQuality()) {
        // we've already used up attempts 0..MAX_ATTEMPTS-1
        if (attempts >= MAX_ATTEMPTS) {
          hintEl.hidden = false;
          hintEl.innerHTML = ``;
          return; // stop here; no more intervals running
        }

        attempts++;
        hintEl.hidden = false;
        hintEl.innerHTML = `Low quality detected.<br>Retrying… (attempt ${attempts} of ${MAX_ATTEMPTS})`;

        await safeRestart();
        startCountdown();
        return;
      } else {
        attempts = 0;
        hintEl.hidden = true;
        return;
      }
    }

    // normal path: only update the hint while we're above zero
    updateQualityHint();
  }, 1000);
}

function isBadQuality() {
  const w = videoEl.videoWidth | 0;
  const h = videoEl.videoHeight | 0;
  if (!w || !h) return false; // no data yet
  return (w < BAD_W || h < BAD_H);
}

function updateQualityHint() {
  const w = videoEl.videoWidth | 0;
  const h = videoEl.videoHeight | 0;

  if (!w || !h) { hintEl.hidden = true; return; }

  if (isBadQuality()) {
    hintEl.hidden = false;
    const label = seconds === 1 ? 'second' : 'seconds';
    if (Math.min(attempts+1, MAX_ATTEMPTS) === MAX_ATTEMPTS) {
      return;
    }
    hintEl.innerHTML =
      `Low quality detected (${w}×${h}).<br>` +
      `Please wait ${seconds} ${label}… ` +
      `(attempt ${Math.min(attempts+1, MAX_ATTEMPTS)} of ${MAX_ATTEMPTS}).`;
  } else {
    hintEl.hidden = true;
  }
}

// clean, awaited stop/start so we don’t trip over ourselves
async function safeRestart() {
  try {
    if (typeof stop === 'function') { stop(); } else { stopBtn.click(); }
    await sleep(150); // tiny settle
    if (typeof start === 'function') { await start(); } else { startBtn.click(); }
    await sleep(300); // let the device negotiate before we read size
  } catch (e) {
    console.warn('safeRestart failed:', e);
  }
}

// const sleep = (ms) => new Promise(r => setTimeout(r, ms));


// Re-check when the video resizes (device switched modes)
videoEl.addEventListener('resize', updateQualityHint);

// Also poll once per second while running
let qualityTimer = null;
function startQualityWatch() {
  stopQualityWatch();
  qualityTimer = setInterval(updateQualityHint, 1000);
}
function stopQualityWatch() {
  if (qualityTimer) clearInterval(qualityTimer), qualityTimer = null;
  hintEl.hidden = true;
}

// Hook into your existing start/stop
const _start = start;
start = async function() {
  await _start();
  updateQualityHint();
  startCountdown();
  startQualityWatch();
};
const _stop = stop;
stop = function() {
  stopQualityWatch();
  _stop();
};