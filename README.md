# 🌸 Her Garden: "she loves flowers… so I coded her a garden that never wilts"

A 20-second 3D reel made **entirely with code**: React + Three.js (React Three Fiber).

- The camera spirals down from the sky into a valley of flowers.
- Golden hour turns into sunset, then a blue night with stars and a rising moon.
- 950 real flowers (rose, peony, tulip, ranunculus, marigold, lotus, lavender, mogra) each turn into a **glowing night twin**.
- 200,000 blades of grass grow in tufts.
- At the end the **fireflies fly in and write "for you"** in the air, with little glowing hearts.

Made by **[@arpita_techai](https://instagram.com/arpita_techai)**

## Run it (VS Code)
You need **Node.js 18+** (https://nodejs.org).

```bash
cd her-garden
npm install
npm run dev
```

Then open one of these in Chrome:

| Link | What you see |
|---|---|
| http://localhost:5173/?reel&code | the reel exactly as posted: garden on top, code typing below |
| http://localhost:5173/?reel | the reel full screen, no code editor |
| http://localhost:5173/ | the interactive garden: scroll (or swipe up on a phone) to walk, click a flower |

The reel plays by itself and loops every 20 seconds.
Add `&q=medium` or `&q=low` to the link if your laptop is slow, for example `http://localhost:5173/?reel&code&q=medium`.

## Host it on GitHub Pages 🌐
This folder is ready to deploy as its own repo; every path is relative, so any repo name works.

1. Create a new GitHub repo (e.g. `her-garden`) and push the **contents of this folder** to its `main` branch.
2. In the repo go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions**.
3. Push (or run the workflow from the **Actions** tab). `.github/workflows/deploy.yml` builds and publishes it.

Your garden is then live at `https://<your-username>.github.io/<repo-name>/`:

| Link | What you see |
|---|---|
| `…/<repo-name>/` | the interactive garden |
| `…/<repo-name>/?reel` | the 20-second reel, looping |
| `…/<repo-name>/?reel&code` | the reel with the code typing underneath |

### What was optimized for the web
- Flower atlases converted from PNG to WebP: **9.1 MB → 1.4 MB** (whole site ≈ 3.7 MB before gzip).
- Quality is picked per device when there is no `?q=`: phones get `low`, 4-core / 4 GB machines `medium`, the rest `high`.
- Adaptive resolution: the pixel ratio drops automatically if the frame rate sags and climbs back when it recovers.
- Lighter post-processing on low/medium (less MSAA); the slow `preserveDrawingBuffer` is only on for `?render` exports.
- Loading screen with a progress bar, and the textures are preloaded while the JS is still parsing.
- **Phones:** swipe up with one finger to walk, swipe sideways to look around, tap a flower; the hint on screen changes to match. Phones also draw fewer flowers and less grass.
- **Any screen:** `?reel&code` fits its whole portrait layout (scene and code) to the screen, centred; `?reel` scales its titles on narrow screens, and tall phones get a wider view so the sides aren't cropped.
- Fonts trimmed to the Latin subset; three.js, React and the effects libs split into separately cached files.

## Make it yours ✏️
| What to change | Where |
|---|---|
| The words the fireflies write | `src/night/FireflyHearts.jsx`, `text = 'for you'` (try her name!) |
| The POV text at the start | `src/night/Reel.jsx`, `ReelOverlay` |
| Day/night timing, colours | `src/night/tod.js` (`todAt`) |
| The camera move (spiral, orbits) | `src/night/Reel.jsx`, `camPose` |
| The code that types under the video | `src/night/CodeEditor.jsx`, `SNIPS` |
| The flowers | `public/night/daynight-atlas.webp` (each flower: day image + night twin) |

## Export it as an MP4 (optional)
Keep `npm run dev` running, then in a second terminal:
```bash
pip install playwright imageio-ffmpeg
playwright install chromium
python render.py
```
You get `her_garden_reel.mp4` (1080×1920, 30 fps).

## Files
- `src/night/`: the reel
  - `Reel.jsx`: camera, timeline and titles
  - `tod.js`: time of day
  - `DayNightFlowers.jsx`: the day flowers and their night twins
  - `RealGrass.jsx`: the grass
  - `FireflyHearts.jsx`: the fireflies, hearts and "for you"
  - `NightGrade.jsx`: the moonlight colour grade
  - `CodeEditor.jsx`: the typing code
- `src/world/`, `src/garden/`: the valley (terrain, sky, sprites, photo flowers)
