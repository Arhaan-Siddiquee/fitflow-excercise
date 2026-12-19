# FitFlow repair and verification

Base commit `12053649c9db8e658617214c32635858e0317924` on master. This is a React and Vite client. It has no account system, application server, remote data store or device synchronization.

## Using the updated app

- Use HTTPS or localhost with SPA fallback to index.html. Host the production build at the origin root. Run `npm ci`, `npm run build` and `npm run serve -- --host 127.0.0.1 --port 4184` for a production preview. The service worker is production-only.
- Edit Profile before relying on the example nutrition inputs. The dietary targets are estimates. A manual override takes priority. Food values are per serving and the quantity scales the totals.
- Start Tracking requests a camera. Pause releases it and retains the current phase of the movement. Stop clears that phase and keeps the count. Manual counting works with the camera off. Select **Save workout** before leaving. Unsaved counters are session-only. Elapsed time starts on tracking or the first manual rep, with pauses excluded for camera sessions. A quick manual entry may legitimately record zero seconds. Activities allows corrections.
- Goals uses a rolling seven-day window. Scheduling a workout never creates a completed session. Remove a plan once finished. Times and dates use the device clock and local calendar.
- Allow the first production visit to complete online. On first successful tracking, look for **downloaded and cached**. If model storage fails, **online only** means the model may need downloading again. Clearing site data, browser eviction and private browsing may remove local records or model assets. There is no cloud backup.

## What changed and why

| Area | Findings and changes |
| --- | --- |
| Tracking | The 12 exercise pages plus Workout each started their own loader and camera on mount. No explicit detector disposal existed. Strict Mode could rerun effects. Cleanup read a mutable video ref after removal, and a late camera promise could escape cleanup. A live track after navigation was reproduced. There was no evidence that every request retransferred all weights. |
| Coordination | One serialized model manager owns initialization, estimates, reset and disposal. The last release starts a 60-second idle timer. A new lease cancels disposal. A stale async result cannot draw, increment or reschedule. A single loop was already sequential in the baseline, but stopping mid-await could schedule another frame. |
| Inference | Retained SinglePose Lightning v4, smoothing, native model preprocessing and the 640×480 camera target. Added 960×720 and 30 fps capture ceilings, a 24 fps preference, duplicate-frame rejection and an approximately 20 Hz inference cap. No guarantee of 20 Hz on slow hardware. The overlay no longer repaints the video. The browser displays video and a matching transparent canvas. Counts and feedback update React, while frame processing uses refs. |
| Backends | Probe TensorFlow WebGL support and check initialization. Recognized software renderers such as SwiftShader fall through to local WASM, then CPU if necessary. No new vision framework. Hardware WebGL is preferred when available. |
| Records | IndexedDB database fitflow, version 1, records store. Each category is a keyed map or profile. Update reads, changes and writes within one transaction. Only a completed transaction publishes success. BroadcastChannel refreshes other tabs when supported. Future schema upgrades belong in the oldVersion branches of onupgradeneeded. LocalStorage holds the camera preference. Large histories currently require rewriting a category on edit. |
| Pages | Removed the profile self-update loop. Derived targets, recommendations and food totals replace effect chains. Dashboard derives all metrics, activities, charts, plans and goals from local records. Profile replaces fictional account, employer, consultation, insurance and leaderboard content with local details and earned badges. Manual planning does not contact providers. Tutorials retain all 34 entries with text instructions, equipment, difficulty, filters and saved favourites. Navbar covers all exercise links and Profile. Footer has real links and unknown paths have a 404 view. |
| Offline | The generated service worker caches versioned app assets, including the code for offline inference. This adds installation bandwidth. The detector module executes only on tracking. Model weights load on demand from TensorFlow Hub and cache separately through TensorFlow IndexedDB. Demonstrations cache on use. YouTube, Chatbase and the interactive body map load only by request and still require internet. Cross-origin failures may show an embed's own error, so alternatives remain visible. |
| Assets | Five large GIFs totalled 6,686,331 bytes. Animated WebP alternatives total 672,898 bytes with the same frame counts. Originals remain as fallbacks. Avoided duplicate Vite imports of public assets, lazy-loaded demonstrations and hid them during inference. |

## Movement compatibility

The original squat hip ratio, biceps elbow angles, wrist-to-shoulder calculation, push-up and lunge angles, confidence cutoffs, stability and timing gates remain in the movement modules. The wrist-based detector is still shared by pull-ups, presses, front raises and hand raises. That original calculation can be sensitive to level shoulders. Its ability to distinguish these exercises is unproven. Some labels and feedback were corrected to match the active route. The depth indicator remains in the squat canvas.

Four routes used the squat state machine despite their names. A stationary lower body with a full elbow curl never advanced Desk Curls. An isolated knee lift with the opposite leg planted also failed the old squat cycle. Regression tests demonstrate both failures. Desk Curls now uses the original biceps algorithm. High Knees, Morning March and Seated Knee Raises use a separate lift-and-return counter calibrated from the first visible resting pose. Both hips, knees and ankles must be visible. Each leg return counts once. Their new thresholds are provisional. The original squat counter is selectable on all four routes. No live-person accuracy claim is made.

## Verification and performance

Both production builds used the same headless Chromium 158 package, software graphics, Chromium test-pattern camera, squat route, and TensorFlow Hub Lightning v4 model.json and two shards. The browser could not fetch TF Hub directly in this environment. The harness intercepted only the model URLs with the downloaded original bytes for repeatable local delivery, and instrumented the baseline inference call. No poses or counts were substituted. Service worker caching and the IndexedDB model reload used the application code. The comparison used `--webgl`, which permits the browser's available WebGL implementation. Hardware GPU acceleration was disabled.

| Single comparison run | Original | Updated |
| --- | ---: | ---: |
| Main JS, minified | 2,846.70 kB | 308.09 kB |
| Main JS, gzip | 496.08 kB | 95.98 kB |
| Approximate dist size including fallback files | 16.57 MB | 11.27 MB |
| Selected backend | Software WebGL | WASM |
| JS heap at tracker mount | 5.83 MB | 2.96 MB |
| JS heap after timed sample | 12.47 MB | 8.20 MB |
| Median estimate duration | 784.3 ms | 50.6 ms |
| Completed estimates / elapsed sample | 7 / 5.10 s | 87 / 5.10 s |
| Approximate estimates per second | 1.37 | 17.06 |
| Camera track after navigating home | Live | Ended |
| Additional estimates in late 700 ms check | 0 | 0 |

The final model initialization mark was 1.11 s including lazy imports, backend and model setup. The original had no equivalent mark. The observed Start control timing was 8.97 s originally and 2.07 s after the change. This includes automation delays and main-thread blocking. The baseline began loading before the click, so these are not comparable pure initialization times. One manifest and two weight requests served retry, resume and navigation to another exercise in the updated browser test, with the same initialization timestamp. The original requested the model on entry without a start action. Cold network download performance was not measured.

These are short observations on a shared host. A separate software WebGL run before the software-renderer check measured 547.3 ms median. With WebGL disabled, the original CPU path measured 1,593.4 ms median on four estimates. The improvement is primarily backend selection in this environment. Do not project it to a hardware GPU. JS heap snapshots exclude native allocations, WASM memory, video buffers and VRAM. Garbage collection and scheduling vary. Renderer task time was high during both runs and is not a CPU utilization measurement. No CPU percentage, GPU utilization, total RAM or long-run memory reduction is claimed.

### Checks performed

- Baseline npm ci and production build succeeded. There was no lint or test script. ESLint on src reported 76 errors and 29 warnings.
- Updated npm ci, npm run lint, npm test and npm run build passed on Node 24.24.0. All 13 Node tests passed. Vite still warns about the lazy MoveNet chunk of 1,994.89 kB minified and stale browser compatibility data. The offline installer caches the chunk, even for users who have not started a workout. It does not fetch model weights.
- The production browser suite verified no mount-time permission request, manual increment/reset on 13 routes, simulated permission denial and recovery, interrupted model retrieval and retry, pause, resume, stop, navigation and a simulated ended track. All five camera tracks in the navigation scenario were ended. A separate test exercised late permission resolution.
- Tested quantity scaling, quick add, delete, previous and next day, water, profile override, favourites, search, difficulty, goals, scheduling, saved sessions and duration edits. Checked mobile dropdown navigation and horizontal overflow at 375 px on Dashboard, Diet Plan, Profile, Tutorials, Workout and 404.
- Closed the persistent context, relaunched the browser with the same profile, disabled network, and revisited saved records. Executed real cached MoveNet inference and checked camera stop on all 13 tracker routes including a reload. Tested offline food, favourite and activity deletion and a separate unavailable-IndexedDB failure. The deliberately blocked model request produces an expected network error in the test log.
- Physical feedback, cadence and accuracy, front/rear camera switching, real disconnection, long sessions, full storage quotas, hardware GPU, external embed availability and non-Chromium browsers remain unverified. In particular the supplied front and lateral raise entries share one YouTube ID. Written steps are independent of playback.

### Reproducing browser checks

Use a clean origin on the root path. Install Python Playwright and Chromium separately for these integration checks. Use an installed browser via CHROME or leave it unset for Playwright Chromium. Download the three official model files while online. No application backend is involved.

```sh
export MODEL_DIR="$(mktemp -d)"
for file in model.json group1-shard1of2.bin group1-shard2of2.bin
do
  curl -fLsS "https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4/$file?tfjs-format=file" -o "$MODEL_DIR/$file"
done
python tests/browser.py
python tests/benchmark.py --webgl
python tests/benchmark.py
```

Use the same benchmark script with `--baseline --webgl` against the original build on the preview port. Set FITFLOW_URL to change the preview origin. The baseline timing hook matches the original Vite minified call shape. The Node tests require no camera, Python tooling or model files.

## File inventory

The following paths are relative to the repository root. Each changed tracker page retains its route and supplies the configuration for the shared tracker.

### Added

- `ENGINEERING.md`
- `offline.js`
- `public/bicep.webp`
- `public/front.webp`
- `public/pullup.webp`
- `public/pushup.webp`
- `public/shoulder.webp`
- `src/exercises.js`
- `src/movement/Bicepcurl.js`
- `src/movement/KneeLift.js`
- `src/movement/Lunges.js`
- `src/movement/Pullup.js`
- `src/movement/Pushup.js`
- `src/movement/Squart.js`
- `src/nutrition.js`
- `src/pages/ExerciseTracker.jsx`
- `src/services/cameraManager.js`
- `src/services/moveNet.js`
- `src/services/poseModelManager.js`
- `src/services/wasm.js`
- `src/stats.js`
- `src/storage.js`
- `src/tutorials.js`
- `src/useData.js`
- `src/useTracker.js`
- `tests/benchmark.py`
- `tests/browser.py`
- `tests/core.test.js`
- `worker.js`

### Modified

- `index.html`
- `package-lock.json`
- `package.json`
- `src/App.jsx`
- `src/components/ExerciseDropdown.jsx`
- `src/components/Footer.jsx`
- `src/components/Navbar.jsx`
- `src/main.jsx`
- `src/pages/Dashboard.jsx`
- `src/pages/DietPlan.jsx`
- `src/pages/Excercise/Bicepcurl.jsx`
- `src/pages/Excercise/DeskExcercise/DeskCurls.jsx`
- `src/pages/Excercise/DeskExcercise/Hand.jsx`
- `src/pages/Excercise/DeskExcercise/Knee.jsx`
- `src/pages/Excercise/Frontraises.jsx`
- `src/pages/Excercise/HighKnees.jsx`
- `src/pages/Excercise/Lunges.jsx`
- `src/pages/Excercise/Morning.jsx`
- `src/pages/Excercise/Pullup.jsx`
- `src/pages/Excercise/Pushup.jsx`
- `src/pages/Excercise/Shoulderpress.jsx`
- `src/pages/Excercise/Squart.jsx`
- `src/pages/PersonalizedExcercise.jsx`
- `src/pages/Profile.jsx`
- `src/pages/Workout.jsx`
- `vite.config.js`
