/*
 * ATTENTION: The "eval" devtool has been used (maybe by default in mode: "development").
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/autoBump.js":
/*!*************************!*\
  !*** ./src/autoBump.js ***!
  \*************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"autoBumpResolution\": () => (/* binding */ autoBumpResolution)\n/* harmony export */ });\n/* harmony import */ var _streamModes_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./streamModes.js */ \"./src/streamModes.js\");\n/* harmony import */ var _devices_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./devices.js */ \"./src/devices.js\");\n/* harmony import */ var _utils_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./utils.js */ \"./src/utils.js\");\n\r\n\r\n\r\n\r\nasync function autoBumpResolution(streamRef, { videoEl, getCurrentStream, swapStream }) {\r\n  const MAX_TRIES = 8;\r\n  const THRESH_W = 1000;\r\n  let tries = 0;\r\n\r\n  const vt = streamRef.getVideoTracks()[0];\r\n  const vidId = vt.getSettings().deviceId;\r\n  const audId = await (0,_devices_js__WEBPACK_IMPORTED_MODULE_1__.findMatchingMic)(vidId).catch(() => undefined);\r\n\r\n  while (getCurrentStream() === streamRef && tries < MAX_TRIES) {\r\n    await (0,_utils_js__WEBPACK_IMPORTED_MODULE_2__.sleep)(5000);\r\n    if (!getCurrentStream() || getCurrentStream() !== streamRef) return;\r\n    if ((videoEl.videoWidth || 0) >= THRESH_W) return;\r\n\r\n    const fixed = await (0,_streamModes_js__WEBPACK_IMPORTED_MODULE_0__.forceExactMode)({ vidId, audId }).catch(() => null);\r\n    if (fixed) {\r\n      // atomically swap if still current\r\n      if (getCurrentStream() === streamRef) {\r\n        swapStream(fixed);\r\n      } else {\r\n        fixed.getTracks().forEach(t => t.stop());\r\n      }\r\n      return;\r\n    }\r\n    tries++;\r\n    console.log('Resolution bump failed, trying next resolution...', tries);\r\n  }\r\n}\r\n\n\n//# sourceURL=webpack://webstream/./src/autoBump.js?");

/***/ }),

/***/ "./src/devices.js":
/*!************************!*\
  !*** ./src/devices.js ***!
  \************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"findMatchingMic\": () => (/* binding */ findMatchingMic),\n/* harmony export */   \"listDevices\": () => (/* binding */ listDevices)\n/* harmony export */ });\n// Device discovery + helpers\r\nasync function listDevices({ prompt = false } = {}) {\r\n  // Only prompt if explicitly asked\r\n  if (prompt) {\r\n    try { \r\n      await navigator.mediaDevices.getUserMedia({ video: true, audio: true }); \r\n    } catch {}\r\n  }\r\n\r\n  const devices = await navigator.mediaDevices.enumerateDevices();\r\n  const cams = devices.filter(d => d.kind === 'videoinput');\r\n  const mics = devices.filter(d => d.kind === 'audioinput');\r\n  const outs = devices.filter(d => d.kind === 'audiooutput');\r\n\r\n  const capCam = cams.find(d => /hdmi|capture|uvc/i.test(d.label));\r\n  const capMic = mics.find(d => /hdmi|capture|uvc/i.test(d.label));\r\n\r\n  return { cams, mics, outs, capCam, capMic };\r\n}\r\n\r\nasync function findMatchingMic(videoDeviceId) {\r\n  const devs = await navigator.mediaDevices.enumerateDevices();\r\n  const cam = devs.find(d => d.kind === 'videoinput' && d.deviceId === videoDeviceId);\r\n  const mic = devs.find(d => d.kind === 'audioinput' && cam && d.groupId === cam.groupId);\r\n  return mic && mic.deviceId;\r\n}\r\n\r\n\n\n//# sourceURL=webpack://webstream/./src/devices.js?");

/***/ }),

/***/ "./src/dom.js":
/*!********************!*\
  !*** ./src/dom.js ***!
  \********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"fsBtn\": () => (/* binding */ fsBtn),\n/* harmony export */   \"hintEl\": () => (/* binding */ hintEl),\n/* harmony export */   \"startBtn\": () => (/* binding */ startBtn),\n/* harmony export */   \"statsEl\": () => (/* binding */ statsEl),\n/* harmony export */   \"stopBtn\": () => (/* binding */ stopBtn),\n/* harmony export */   \"videoEl\": () => (/* binding */ videoEl)\n/* harmony export */ });\n// Centralize element lookups so we don’t pass IDs everywhere.\r\nconst videoEl = document.getElementById('view');\r\nconst statsEl = document.getElementById('stats');\r\nconst hintEl  = document.getElementById('qualityHint');\r\n\r\nconst startBtn = document.getElementById('startBtn');\r\nconst stopBtn  = document.getElementById('stopBtn');\r\nconst fsBtn    = document.getElementById('fsBtn');\n\n//# sourceURL=webpack://webstream/./src/dom.js?");

/***/ }),

/***/ "./src/index.js":
/*!**********************!*\
  !*** ./src/index.js ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony import */ var _dom_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./dom.js */ \"./src/dom.js\");\n/* harmony import */ var _devices_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./devices.js */ \"./src/devices.js\");\n/* harmony import */ var _stream_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./stream.js */ \"./src/stream.js\");\n/* harmony import */ var _qualityHint_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./qualityHint.js */ \"./src/qualityHint.js\");\n\r\n\r\n\r\n\r\n\r\nasync function init() {\r\n  // Buttons\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_0__.fsBtn.addEventListener('click', () => {\r\n    if (document.fullscreenElement) document.exitFullscreen();\r\n    else _dom_js__WEBPACK_IMPORTED_MODULE_0__.videoEl.requestFullscreen().catch(() => {});\r\n  });\r\n\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_0__.startBtn.addEventListener('click', async () => {\r\n    try {\r\n      await (0,_stream_js__WEBPACK_IMPORTED_MODULE_2__.start)();\r\n      (0,_qualityHint_js__WEBPACK_IMPORTED_MODULE_3__.startQualityUI)({ start: _stream_js__WEBPACK_IMPORTED_MODULE_2__.start, stop: _stream_js__WEBPACK_IMPORTED_MODULE_2__.stop });\r\n    } catch (err) {\r\n      const name = err?.name || 'Error';\r\n      console.error('getUserMedia failed:', name, err?.message, err);\r\n      alert(`${name}: ${err?.message || '(no message)'}`);\r\n    }\r\n  });\r\n\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_0__.stopBtn.addEventListener('click', () => {\r\n    (0,_qualityHint_js__WEBPACK_IMPORTED_MODULE_3__.stopQualityUI)();\r\n    (0,_stream_js__WEBPACK_IMPORTED_MODULE_2__.stop)();\r\n  });\r\n\r\n  // Pre-populate devices WITHOUT prompting; labels may be blank until user grants\r\n  try { \r\n    await (0,_devices_js__WEBPACK_IMPORTED_MODULE_1__.listDevices)({ prompt: false }); \r\n  } catch (e) {\r\n    console.warn('listDevices failed (non-fatal):', e);\r\n  }\r\n}\r\n\r\ninit();\r\n\n\n//# sourceURL=webpack://webstream/./src/index.js?");

/***/ }),

/***/ "./src/qualityHint.js":
/*!****************************!*\
  !*** ./src/qualityHint.js ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"startQualityUI\": () => (/* binding */ startQualityUI),\n/* harmony export */   \"stopQualityUI\": () => (/* binding */ stopQualityUI)\n/* harmony export */ });\n/* harmony import */ var _dom_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./dom.js */ \"./src/dom.js\");\n/* harmony import */ var _utils_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./utils.js */ \"./src/utils.js\");\n\r\n\r\n\r\nconst BAD_W = 1000;\r\nconst BAD_H = 600;\r\n\r\nconst SECONDS_START = 30;\r\nconst MAX_ATTEMPTS  = 2;\r\n\r\nlet seconds = SECONDS_START;\r\nlet attempts = 0;\r\nlet countdownId = null;\r\nlet qualityTimer = null;\r\n\r\nfunction isBadQuality() {\r\n  const w = _dom_js__WEBPACK_IMPORTED_MODULE_0__.videoEl.videoWidth | 0;\r\n  const h = _dom_js__WEBPACK_IMPORTED_MODULE_0__.videoEl.videoHeight | 0;\r\n  if (!w || !h) return false;\r\n  return (w < BAD_W || h < BAD_H);\r\n}\r\n\r\nfunction updateQualityHint() {\r\n  const w = _dom_js__WEBPACK_IMPORTED_MODULE_0__.videoEl.videoWidth | 0;\r\n  const h = _dom_js__WEBPACK_IMPORTED_MODULE_0__.videoEl.videoHeight | 0;\r\n  if (!w || !h) { _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = true; return; }\r\n\r\n  if (isBadQuality()) {\r\n    _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = false;\r\n    const label = seconds === 1 ? 'second' : 'seconds';\r\n    if (Math.min(attempts + 1, MAX_ATTEMPTS) === MAX_ATTEMPTS) {\r\n      return; // last attempt—don’t render misleading countdown\r\n    }\r\n    _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.innerHTML =\r\n      `Low quality detected (${w}×${h}).<br>` +\r\n      `Please wait ${seconds} ${label}… ` +\r\n      `(attempt ${Math.min(attempts + 1, MAX_ATTEMPTS)} of ${MAX_ATTEMPTS}).`;\r\n  } else {\r\n    _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = true;\r\n  }\r\n}\r\n\r\nasync function safeRestart({ start, stop }) {\r\n  try {\r\n    stop();\r\n    await (0,_utils_js__WEBPACK_IMPORTED_MODULE_1__.sleep)(150);\r\n    await start();\r\n    await (0,_utils_js__WEBPACK_IMPORTED_MODULE_1__.sleep)(300);\r\n  } catch (e) {\r\n    console.warn('safeRestart failed:', e);\r\n  }\r\n}\r\n\r\nfunction startQualityWatch() {\r\n  stopQualityWatch();\r\n  qualityTimer = setInterval(updateQualityHint, 1000);\r\n}\r\nfunction stopQualityWatch() {\r\n  if (qualityTimer) clearInterval(qualityTimer), qualityTimer = null;\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = true;\r\n}\r\n\r\nfunction startCountdownImpl(api) {\r\n  if (countdownId) clearInterval(countdownId);\r\n  seconds = SECONDS_START;\r\n\r\n  countdownId = setInterval(async () => {\r\n    seconds = Math.max(0, seconds - 1);\r\n\r\n    if (seconds === 0) {\r\n      clearInterval(countdownId);\r\n      countdownId = null;\r\n\r\n      if (isBadQuality()) {\r\n        if (attempts >= MAX_ATTEMPTS) {\r\n          _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = false;\r\n          _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.innerHTML = ``; // exhausted attempts—show minimal UI\r\n          return;\r\n        }\r\n        attempts++;\r\n        _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = false;\r\n        _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.innerHTML = `Low quality detected.<br>Retrying… (attempt ${attempts} of ${MAX_ATTEMPTS})`;\r\n\r\n        await safeRestart(api);\r\n        startCountdownImpl(api);\r\n        return;\r\n      } else {\r\n        attempts = 0;\r\n        _dom_js__WEBPACK_IMPORTED_MODULE_0__.hintEl.hidden = true;\r\n        return;\r\n      }\r\n    }\r\n\r\n    updateQualityHint();\r\n  }, 1000);\r\n}\r\n\r\nfunction startQualityUI(api /* { start, stop } */) {\r\n  updateQualityHint();\r\n  startCountdownImpl(api);\r\n  startQualityWatch();\r\n}\r\n\r\nfunction stopQualityUI() {\r\n  if (countdownId) clearInterval(countdownId), countdownId = null;\r\n  stopQualityWatch();\r\n}\r\n\n\n//# sourceURL=webpack://webstream/./src/qualityHint.js?");

/***/ }),

/***/ "./src/qualityMonitor.js":
/*!*******************************!*\
  !*** ./src/qualityMonitor.js ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"startQualityMonitor\": () => (/* binding */ startQualityMonitor),\n/* harmony export */   \"stopQualityMonitor\": () => (/* binding */ stopQualityMonitor)\n/* harmony export */ });\n// Shows decoded size, track info, and FPS using rVFC if available\r\nlet rVFCcancel = null;\r\n\r\nfunction startQualityMonitor(stream, { videoEl, statsEl }) {\r\n  if (!stream) return;\r\n  statsEl.hidden = false;\r\n\r\n  const vt = stream.getVideoTracks()[0];\r\n  let frames = 0, lastTs = 0, fps = 0;\r\n\r\n  const renderStats = (ts) => {\r\n    const s = vt.getSettings ? vt.getSettings() : {};\r\n    const renderedW = videoEl.videoWidth || 0;\r\n    const renderedH = videoEl.videoHeight || 0;\r\n\r\n    statsEl.textContent =\r\n`Video:  ${renderedW}x${renderedH} @ ${fps.toFixed(1)}fps\r\nDevice: ${s.deviceId ? s.deviceId.slice(0,8)+'…' : 'default'}\r\nMuted:  ${vt.muted ? 'yes' : 'no'} | Ready: ${videoEl.readyState}`;\r\n\r\n    // if rVFC exists, we’re called each frame elsewhere\r\n  };\r\n\r\n  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {\r\n    const onFrame = (now) => {\r\n      frames++;\r\n      if (!lastTs) lastTs = now;\r\n      const dt = now - lastTs;\r\n      if (dt >= 1000) { fps = (frames * 1000) / dt; frames = 0; lastTs = now; }\r\n      renderStats(now);\r\n      videoEl.requestVideoFrameCallback(onFrame);\r\n    };\r\n    videoEl.requestVideoFrameCallback(onFrame);\r\n    rVFCcancel = () => { /* nothing to cancel */ };\r\n  } else {\r\n    // Fallback: estimate via currentTime deltas\r\n    let lastTime = videoEl.currentTime;\r\n    const id = setInterval(() => {\r\n      const t = videoEl.currentTime;\r\n      const dt = t - lastTime;\r\n      if (dt > 0) fps = 1 / dt;\r\n      lastTime = t;\r\n      renderStats(performance.now());\r\n    }, 500);\r\n    rVFCcancel = () => clearInterval(id);\r\n  }\r\n\r\n  videoEl.addEventListener('resize', () => renderStats(performance.now()));\r\n  vt.onmute = vt.onunmute = vt.onended = () => renderStats(performance.now());\r\n  renderStats(performance.now());\r\n}\r\n\r\nfunction stopQualityMonitor({ statsEl }) {\r\n  statsEl.hidden = true;\r\n  if (rVFCcancel) rVFCcancel();\r\n  rVFCcancel = null;\r\n}\r\n\n\n//# sourceURL=webpack://webstream/./src/qualityMonitor.js?");

/***/ }),

/***/ "./src/stream.js":
/*!***********************!*\
  !*** ./src/stream.js ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"getCurrentStream\": () => (/* binding */ getCurrentStream),\n/* harmony export */   \"start\": () => (/* binding */ start),\n/* harmony export */   \"stop\": () => (/* binding */ stop),\n/* harmony export */   \"swapStream\": () => (/* binding */ swapStream)\n/* harmony export */ });\n/* harmony import */ var _autoBump_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./autoBump.js */ \"./src/autoBump.js\");\n/* harmony import */ var _qualityMonitor_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./qualityMonitor.js */ \"./src/qualityMonitor.js\");\n/* harmony import */ var _dom_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./dom.js */ \"./src/dom.js\");\n\r\n\r\n\r\n\r\nlet currentStream = null;\r\n\r\nfunction getCurrentStream() { \r\n  return currentStream; \r\n}\r\n\r\nfunction setButtons(running) {\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_2__.startBtn.disabled = running;\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_2__.stopBtn.disabled  = !running;\r\n}\r\n\r\nfunction swapStream(newStream) {\r\n  stopInternal({ keepButtons: true, keepVideoEl: false }); // stop old tracks safely\r\n  currentStream = newStream;\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_2__.videoEl.srcObject = newStream;\r\n}\r\n\r\nasync function openGeneric() {\r\n  // Ask for video first; then try audio separately\r\n  const v = await navigator.mediaDevices.getUserMedia({\r\n    video: { width:{ideal:1920}, height:{ideal:1080}, frameRate:{ideal:60, max:60}, resizeMode:'none' },\r\n    audio: false\r\n  });\r\n\r\n  let a = null;\r\n  try {\r\n    a = await navigator.mediaDevices.getUserMedia({ audio: true });\r\n  } catch (e) {\r\n    console.warn('Mic denied/blocked; continuing with video only:', e.name);\r\n  }\r\n\r\n  return new MediaStream([\r\n    ...v.getVideoTracks(),\r\n    ...(a ? a.getAudioTracks() : [])\r\n  ]);\r\n}\r\n\r\nasync function start() {\r\n  stop(); // just in case\r\n  const s = await openGeneric();\r\n  currentStream = s;\r\n  _dom_js__WEBPACK_IMPORTED_MODULE_2__.videoEl.srcObject = s;\r\n\r\n  // kick off quality monitor + autobump\r\n  (0,_qualityMonitor_js__WEBPACK_IMPORTED_MODULE_1__.startQualityMonitor)(currentStream, { videoEl: _dom_js__WEBPACK_IMPORTED_MODULE_2__.videoEl, statsEl: _dom_js__WEBPACK_IMPORTED_MODULE_2__.statsEl });\r\n  (0,_autoBump_js__WEBPACK_IMPORTED_MODULE_0__.autoBumpResolution)(currentStream, {\r\n    videoEl: _dom_js__WEBPACK_IMPORTED_MODULE_2__.videoEl,\r\n    getCurrentStream,\r\n    swapStream\r\n  });\r\n\r\n  setButtons(true);\r\n}\r\n\r\nfunction stopInternal({ keepButtons = false, keepVideoEl = false } = {}) {\r\n  if (currentStream) {\r\n    currentStream.getTracks().forEach(t => t.stop());\r\n    currentStream = null;\r\n  }\r\n  if (!keepVideoEl) _dom_js__WEBPACK_IMPORTED_MODULE_2__.videoEl.srcObject = null;\r\n  (0,_qualityMonitor_js__WEBPACK_IMPORTED_MODULE_1__.stopQualityMonitor)({ statsEl: _dom_js__WEBPACK_IMPORTED_MODULE_2__.statsEl });\r\n  if (!keepButtons) setButtons(false);\r\n}\r\n\r\nfunction stop() {\r\n  stopInternal();\r\n}\r\n\n\n//# sourceURL=webpack://webstream/./src/stream.js?");

/***/ }),

/***/ "./src/streamModes.js":
/*!****************************!*\
  !*** ./src/streamModes.js ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"MODES\": () => (/* binding */ MODES),\n/* harmony export */   \"forceExactMode\": () => (/* binding */ forceExactMode)\n/* harmony export */ });\nconst MODES = [\r\n  { w:1920, h:1080, fps:60 },\r\n  { w:1920, h:1080, fps:30 },\r\n  { w:1280, h:720,  fps:60 },\r\n  { w:1280, h:720,  fps:30 },\r\n];\r\n\r\nasync function forceExactMode({ vidId, audId }) {\r\n  for (const m of MODES) {\r\n    try {\r\n      const s = await navigator.mediaDevices.getUserMedia({\r\n        video: {\r\n          deviceId: vidId ? { exact: vidId } : undefined,\r\n          width:    { exact: m.w },\r\n          height:   { exact: m.h },\r\n          frameRate:{ ideal: m.fps, max: m.fps },\r\n          resizeMode: 'none'\r\n        },\r\n        audio: audId ? {\r\n          deviceId: { exact: audId },\r\n          channelCount: 2,\r\n          sampleRate: 48000,\r\n          echoCancellation:false, noiseSuppression:false, autoGainControl:false\r\n        } : false\r\n      });\r\n\r\n      // sanity: verify we really got it\r\n      await new Promise(r => setTimeout(r, 150));\r\n      const st = s.getVideoTracks()[0].getSettings();\r\n      if (st.width >= m.w && st.height >= m.h) return s;\r\n\r\n      s.getTracks().forEach(t => t.stop());\r\n    } catch {\r\n      // try next mode\r\n    }\r\n  }\r\n  return null;\r\n}\r\n\n\n//# sourceURL=webpack://webstream/./src/streamModes.js?");

/***/ }),

/***/ "./src/utils.js":
/*!**********************!*\
  !*** ./src/utils.js ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"sleep\": () => (/* binding */ sleep)\n/* harmony export */ });\nconst sleep = (ms) => new Promise(r => setTimeout(r, ms));\n\n//# sourceURL=webpack://webstream/./src/utils.js?");

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module can't be inlined because the eval devtool is used.
/******/ 	var __webpack_exports__ = __webpack_require__("./src/index.js");
/******/ 	
/******/ })()
;