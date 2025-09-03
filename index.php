<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>HDMI Capture Viewer</title>
  <style>
    html, body { height: 100%; margin: 0; background:#111; color:#ddd; font-family: system-ui, sans-serif; }
    .wrap { display:flex; gap:12px; padding:12px; align-items:center; flex-wrap:wrap; justify-content:center; }
    video { width: 100vw; height: calc(100vh - 64px); object-fit: contain; background:#000; }
    label { font-size: 14px; }
    select, button { font-size:14px; padding:6px 10px; }
    button:disabled { display: none; }

    .stats {
      position: fixed; left: 12px; bottom: 12px;
      background: rgba(0,0,0,.0); color:#0f0;
      font: 12px/1.3 system-ui, sans-serif;
      padding: 0; border-radius: 6px; white-space: pre;
      pointer-events: none; user-select: text;
    }
    .hint {
      position: fixed; right: 12px; bottom: 20px;
      color: #dc3c3c; background: transparent;
      font: 12px/1.35 system-ui, sans-serif;
      /* padding: 10px 12px; border-radius: 6px; */
      box-shadow: 0 2px 10px rgba(0,0,0,.35);
      max-width: 340px; white-space: normal;
    }
    .hint[hidden] { display: none; }
  </style>
</head>
<body>

  <video id="view" playsinline autoplay></video>

  <div class="wrap">
    <!-- <label>Video device: <select id="videoSel"></select></label>
    <label>Audio device: <select id="audioSel"></select></label>
    <label>Audio output: <select id="sinkSel"></select></label> -->
    <button id="startBtn">Start</button>
    <button id="stopBtn" disabled>Stop</button>
    <button id="fsBtn">Fullscreen</button>
  </div>

  <div id="stats" class="stats" hidden></div>

  <div id="qualityHint" class="hint" hidden></div>

  <script src="dist/bundle.js?v=dev123"></script>
</body>
</html>
