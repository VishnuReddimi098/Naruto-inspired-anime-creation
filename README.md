# Comedy Studio

A 3D Telugu comedy video maker in the browser (three.js r128).

- **Step 1 – Characters** (`chars.js`, `kit.js`): build characters, 3D or drawn ink faces, 20 expressions.
- **Step 1.1 – Smooth Characters**: rounded cartoon style and presets.
- **Step 2 – Places** (`scenes.js`): rooms, streets, objects, lights.
- **Step 3 – Direction** (`direction.js`): script lines, acting, camera shots, camera blueprint map (cameras, walk paths, camera routes, moving people and things), per-shot faces, video recording.

Open `index.html` to start.

## Runs on your own device

- **Saving:** everything (characters, places, scenes) is saved on your device in the browser (IndexedDB). Use **⚙️ App → Save a backup file** to keep a copy or move it to another device.
- **AI — two choices in ⚙️ App:**
  - **☁️ Claude** (same answers as in claude.ai): paste your own Claude API key from console.anthropic.com. The key stays in this browser only. You pay Anthropic per use.
  - **📱 On this device:** the AI runs on your device with [WebLLM](https://github.com/mlc-ai/web-llm) (WebGPU). No server and no account. The model downloads once (about 0.9 GB for the default Llama 3.2 1B model) and is then kept on the device. Pick the model in **⚙️ App**.
- **Needs:** a browser with WebGPU — recent Chrome or Edge on a computer, or Chrome on a newer Android phone. Without WebGPU everything works except the AI buttons.
- **Install:** open the site and choose "Install app" / "Add to Home screen". After the first visit it opens offline.

`local-runtime.js` provides this. Inside claude.ai it switches itself off and the claude.ai runtime is used.
