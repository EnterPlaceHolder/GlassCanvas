# GlassCanvas

**Full-resolution Spotify Canvas video backgrounds, Liquid & Clear glass materials, live hardware performance profiles, and deep per-engine customization — built on top of [LiquidMusic](https://github.com/fraustiz/LiquidMusic).**

![GlassCanvas — Live Spotify Canvas video playing behind translucent glass panels](screenshots/canvas-hero.jpg)

---

## Why GlassCanvas? (Built on LiquidMusic, Engineered Further)

[LiquidMusic](https://github.com/fraustiz/LiquidMusic) nailed the Apple Music / iOS 27 silhouette — translucent cards, adaptive artwork accents, and the floating pill player. **GlassCanvas** keeps that visual DNA intact and rebuilds the engine underneath so Spotify feels alive without sacrificing battery life, VRAM, or user control.

### GlassCanvas vs. Stock LiquidMusic

| Capability | Stock LiquidMusic | GlassCanvas |
| :--- | :--- | :--- |
| **Looping Video Backdrops** | Not supported | Native **Spotify Canvas** (up to highest manifest resolution & bitrate) + automatic **Motion Artwork** fallback when a track has no Canvas |
| **Audio-Reactive Visualizer** | Not supported | Optional **Vivy Visualizer** background mode with automatic discovery, shared presets/knobs/colours/FPS, and separate background darkness |
| **Performance & Battery Modes** | Single fixed runtime behavior | 5 **Performance Profiles** (**Max Effect**, **Memory Saver**, **Battery Saver**, **Max Saver**, **Custom**) — freely editable with one-click per-profile reset |
| **Automatic AC / Battery Switching** | None | **Plugged In / On Battery** auto-switching (`Defaults ▾`) + two separate **Custom** configurations (`Plugged In ⇄` / `On Battery ⇄`) |
| **Glass & Blur Granularity** | Fixed material presets | Dedicated sliders for Frosted tint/blur/grain/sidebar/middle blur, Liquid tint/refraction/frost/gloss/hover swell, and Clear tint/blur + global compositor kill switch |
| **Full Customization Page** | 6 top-level toggles | Dedicated **Custom Settings** page covering **every engine knob** (resolution, FPS caps, Kawarp shader passes/warp/saturation/zoom/dither, RAM cache caps, WCAG contrast target `3.0:1–7.0:1`, LCD glow, layout gaps/radii/heights, 6 lazy-loaded fonts, shadow/motion toggles) |
| **Live Resource Feedback** | None | Live **GPU / CPU / Memory / Battery** (`+/-%` green/red) telemetry HUD (`Metrics` button in main Settings, pinned in Custom Settings) |
| **Instant Backdrop Preview** | Small static thumbnail | Press-and-hold **Peek** button on every settings page that fades out the modal while held so you inspect real changes over Spotify |
| **GPU / RAM Optimizations** | Always active until closed | **Downscaled Canvas blur pipeline** (up to 64× less blur GPU cost), **zero-seek Canvas FPS capping**, **right-sidebar duplicate Canvas suppression**, **deep-sleep VRAM/decoder release** on minimize/unfocus, and WebGL `webglcontextlost` recovery |
| **Cross-Platform Error Handling** | Silent console warnings | Worldwide Spotify video CDN allowlist, `401` token refresh, safe fallbacks when Vivy/WebGL/VP9/Battery API are missing, plus actionable inline notices & toast alerts (`GlassCanvas.diagnostics()`) |

---

## Visual Showcase

| Frosted Glass + Spotify Canvas | Clear Glass + Spotify Canvas |
| :---: | :---: |
| ![Frosted Glass over blurred Spotify Canvas video](screenshots/canvas-frosted.jpg) | ![Clear Glass over live Spotify Canvas video](screenshots/canvas-clear.jpg) |
| **Frosted Glass + Canvas** — blurred acrylic panels & grain blending smoothly over looping track video. | **Clear Glass + Canvas** — ultra-transparent panels letting the full-bleed Canvas video shine through. |

| Main Settings, Metrics & Profiles | Full Custom Settings Page |
| :---: | :---: |
| ![GlassCanvas Main Settings with Performance Profiles, Defaults, and Metrics HUD](screenshots/settings-main.jpg) | ![Custom Settings Page with pinned Telemetry HUD and Plugged In / On Battery toggle](screenshots/settings-custom.jpg) |
| **Main Settings** — Performance Profiles, **Defaults ▾** power switcher, live **Metrics** HUD, **Peek**, Frosted controls, and `Playing Spotify Canvas (1080×1920)`. | **Custom Settings** — pinned 4-metric HUD, clickable **Plugged In ⇄ / On Battery** editor, quick-jump bar, and every engine & UI control. |

| Optional Vivy Visualizer Mode | Adaptive Light Mode |
| :---: | :---: |
| ![Vivy Visualizer running behind translucent GlassCanvas panels](screenshots/visualizer.jpg) | ![GlassCanvas in Light Mode](screenshots/light-mode.jpg) |
| **Visualizer Mode** — audio-reactive Ridgeline / Drift backdrops via optional **Vivy** integration. | **Light Mode** (`auto` or `light`) — contrast-checked WCAG 4.5:1 accents and adaptive bright surfaces. |

---

## Performance Profiles at a Glance

Every built-in profile ships with tuned defaults and stays **100% editable** — you can even run Canvas inside a saver profile and click **Reset [Profile]** anytime to restore its defaults.

| Profile | Best For | Key Defaults |
| :--- | :--- | :--- |
| **Max Effect** | Desktops & plugged-in setups | **Canvas** (highest resolution & native FPS) + Motion Artwork, `25%` / `20 fps` audio-reactive Kawarp fallback, `6 tracks / 8 MB` cache, full Frosted/Liquid optics |
| **Memory Saver** | Keeping **RAM & VRAM** lowest without killing glass | **Static Fluid** (`15%` scale, `4` blur passes), `0 tracks / 0 MB` cache, `480p` Canvas, **Unload** on unfocus & `0s` minimize release, keeps `18px` Frosted blur, `25%` refraction & hover swell |
| **Battery Saver** | Stretching **laptop battery life** while keeping snappy resume | **Blur** (pure CSS, zero WebGL), `10px` Frosted blur, `0%` SVG refraction & hover swell, UI shadows/animations off, `15 fps` Canvas cap (if enabled), keeps `5 tracks / 6 MB` cache + **Pause** on unfocus |
| **Max Saver** | Maximum GPU, CPU, RAM & power savings | **Blur** backdrop, `0px` panel blur, no shadows/animations/cache (`12 fps` `360p` cap if Canvas enabled), instant unload |
| **Custom** | Power users | Separate saved **Plugged In** and **On Battery** configurations with every slider, engine override, layout dimension, contrast target, and font unlocked |

---

## Installation

### Option 1: Spicetify Marketplace (Recommended)

1. Open **Marketplace** in Spotify and switch to the **Themes** tab.
2. Search for **GlassCanvas** and click **Install**.
3. Pick `auto`, `dark`, or `light` from the colour scheme selector.

> [!IMPORTANT]
> Keep **External JS** allowed in Marketplace settings so `theme.js` (Spotify Canvas engine, glass sliders, performance profiles, and dynamic colour) can execute.

### Option 2: Manual Install (Spicetify CLI)

1. Download or clone this repository into a `GlassCanvas` folder inside your Spicetify `Themes` directory (`spicetify path userdata` prints your base path):
   - **Windows:** `%APPDATA%\spicetify\Themes\GlassCanvas`
   - **macOS / Linux:** `~/.config/spicetify/Themes/GlassCanvas`
2. Apply the theme and enable script/style injection:

   ```sh
   spicetify config current_theme GlassCanvas color_scheme auto
   spicetify config inject_css 1 replace_colors 1 inject_theme_js 1
   spicetify apply
   ```

### Colour Schemes

| Scheme | Behavior |
| :--- | :--- |
| `auto` | Syncs live with Windows / macOS / Linux light and dark appearance (default) |
| `dark` | Forces dark mode |
| `light` | Forces light mode |

---

## Optional: Visualizer Background (Vivy)

**Visualizer** mode works seamlessly out of the box if you have the **Vivy** custom app installed (`CustomApps/vivy` or `CustomApps/visualizer`).

- GlassCanvas automatically discovers and isolates Vivy's runtime without modifying Vivy's files or colliding with Spicy Lyrics.
- If Vivy is **not installed**, GlassCanvas falls back safely to the artwork backdrop and shows a clear notice inside **Settings → Background** (*"Visualizer app (Vivy) not installed"*) with **Retry** and **Use Fluid** buttons.
- You do **not** need Vivy to use **Blur**, **Fluid**, **Animated**, or **Canvas** modes.

---

## Troubleshooting & Diagnostics

Open Spotify's DevTools console (`spicetify enable-devtools`) and run **`GlassCanvas.diagnostics()`** for a complete JSON health report (OS, Spotify version, WebGL, MediaSource VP9, Canvas GraphQL, Battery API, Vivy state, active errors).

- **Glass looks solid / flat:** Check OS **Transparency effects** (Windows) or **Reduce transparency** / **Increase contrast** (macOS). GlassCanvas respects system accessibility preferences automatically.
- **Fluid or Animated background falls back to Blur:** Enable **Hardware Acceleration** in Spotify Settings and restart Spotify so WebGL initializes cleanly.
- **No Canvas video on a specific track:** Spotify doesn't provide Canvas or Motion Artwork for every release. GlassCanvas falls back smoothly to Kawarp / Blur and displays live playback status right under **Background** settings.
- **Missing UI classes after a Spotify update:** Run **`GlassCanvas.hooks()`** in DevTools and open a GitHub issue with the output plus `GlassCanvas.diagnostics()`.

---

## Credits

- **Visual Foundation:** [LiquidMusic](https://github.com/fraustiz/LiquidMusic) by **fraustiz**
- **Fluid Shader Engine:** [Kawarp](https://github.com/better-lyrics/kawarp) (MIT License)
- **Liquid Lens Refraction Math:** [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) (MIT License)
- **Optional Visualizer Integration:** **Vivy** Spicetify custom app
- **Default Typeface:** [Inter](https://rsms.me/inter/) (SIL Open Font License)
