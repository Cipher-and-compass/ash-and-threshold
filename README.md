# Ash & Threshold

A React/Vite survival game prototype for Blackwood Threshold.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, or run the focused logic tests with `npm test`.

The existing game artwork is loaded from the local `SurvivalBase Game/` folders and bundled by Vite. Add any replacement images to the Art tab in-game; uploaded artwork, placed stamps, run progress, and achievements are stored in this browser's local storage.

## Progress and achievements

Runs autosave while playing. Use **Save Run** and **Load Run** in the game header for manual saves. The Awards tab tracks 50 persistent milestones; all 50 are required to unlock the Rusted Sentinel in the Squad tab.
