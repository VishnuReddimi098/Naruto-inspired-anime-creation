# Comedy Studio

A 3D Telugu comedy video maker in the browser (three.js r128).

- **Step 1 – Characters** (`chars.js`, `kit.js`): build characters, 3D or drawn ink faces, 20 expressions.
- **Step 1.1 – Smooth Characters**: rounded cartoon style and presets.
- **Step 2 – Places** (`scenes.js`): rooms, streets, objects, lights.
- **Step 3 – Direction** (`direction.js`): script lines, acting, camera shots, camera blueprint map (cameras, walk paths, camera routes, moving people and things), per-shot faces, video recording.

Open `index.html` to start.

Note: this was built as a Claude artifact. Saving (characters, places, scenes) uses the artifact's
`db` storage and the AI buttons use the artifact's AI. Outside claude.ai these two parts need a
replacement (for example browser storage) to work.
