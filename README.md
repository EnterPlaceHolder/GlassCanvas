# GlassCanvas

An Apple Music / iOS 27 inspired [Spicetify](https://spicetify.app) theme built on [LiquidMusic](https://github.com/fraustiz/LiquidMusic): translucent glass materials, **Spotify Canvas** & **Motion Artwork** looping video backgrounds, optional **Vivy Visualizer** integration, hardware-friendly performance profiles, and an adaptive accent colour sampled from the playing track.

![GlassCanvas in dark mode, on the home page](screenshots/home-dark.webp)

## Features

- **Glass Materials:** Choose between **Frosted** (classic translucent matte acrylic + optional grain), **Liquid** (refractive glass edges with dynamic hover swell), or **Clear** (ultra-transparent tinted panels).
- **Dynamic Backgrounds:**
  - **Canvas:** Plays native looping **Spotify Canvas** videos (with automatic **Motion Artwork** fallback when a track doesn't have a Canvas, then seamless Fluid fallback).
  - **Visualizer (Optional):** Integrates cleanly with the **Vivy** visualizer custom app if installed, syncing presets, knobs, colours, picture tuning, and FPS automatically while keeping separate background darkness.
  - **Animated Fluid & Fluid:** Smooth WebGL fluid mesh powered by [Kawarp](https://github.com/better-lyrics/kawarp) that reacts to tempo, loudness, and beats.
  - **Blur:** Zero-WebGL blurred artwork backdrop for lowest GPU usage.
- **Performance Profiles & Custom Settings:**
  - **Max Effect**, **Memory Saver**, **Battery Saver**, **Max Saver**, and **Custom** profiles at the top of Settings — every built-in profile provides tuned defaults while remaining freely editable (`Reset` restores profile defaults).
  - **Power Source Defaults (`Defaults ▾`):** Automatically switch profiles when your laptop is **Plugged In** vs **On Battery**.
  - **Custom Settings Page:** Full control over background engines, resolution/FPS caps, memory caches, glass blur/refraction sliders, layout spacing/radii, 6 fonts, shadow/motion toggles, and separate **Plugged In / On Battery** custom slots.
  - **Live Impact Metrics & Peek:** View estimated **GPU / CPU / Memory / Battery** impact (`Metrics` toggle in main Settings, always pinned in Custom Settings) and press-and-hold **Peek** on any settings page to preview changes live behind the modal.
- **Adaptive Colour & Floating Player:** Picks accessible (WCAG 4.5:1+) accents from album artwork, adapts panel opacity over bright covers or Canvas videos, and floats an LCD-style player capsule (Pill or Wide, Left or Centre controls).
- **Cross-Platform & Accessible:** Works on Windows, macOS, and Linux, supports `auto` system light/dark switching, and respects OS Reduced Motion and Reduced Transparency settings.

## Screenshots

| | |
|---|---|
| ![Home page in light mode](screenshots/home-light.webp) | ![Artist page with its banner photo](screenshots/artist-dark.webp) |
| ![Liked Songs in dark mode](screenshots/playlist-dark.webp) | ![Liked Songs in light mode](screenshots/playlist-light.webp) |
| ![Synced lyrics in the accent of the album cover](screenshots/lyrics-dark.webp) | ![Glass context menu with an accent highlight](screenshots/context-menu.webp) |

## Install

### From the Spicetify Marketplace

1. Open the **Marketplace** inside Spotify and go to the **Themes** tab.
2. Search for **GlassCanvas** and click **Install**.
3. Pick `auto`, `dark`, or `light` from the colour scheme dropdown.

> [!NOTE]
> Make sure **External JS** / theme scripts are allowed (enabled by default in Spicetify Marketplace) so the dynamic artwork backdrop, Canvas video engine, settings UI, and live accents run.

### Manually (Spicetify CLI)

1. Copy this repository's files into a `GlassCanvas` folder inside your Spicetify `Themes` directory:
   - **Windows:** `%APPDATA%\spicetify\Themes\GlassCanvas`
   - **macOS & Linux:** `~/.config/spicetify/Themes/GlassCanvas`
   *(Run `spicetify path userdata` to see your exact folder.)*
2. Enable the theme and required flags:

   ```sh
   spicetify config current_theme GlassCanvas color_scheme auto
   spicetify config inject_css 1 replace_colors 1 inject_theme_js 1
   spicetify apply
   ```

`inject_theme_js 1` is required: the Canvas/Motion Artwork loader, glass sliders, performance engine, and dynamic accent colour run in `theme.js`.

### Colour Schemes

| Scheme | Behavior |
| :--- | :--- |
| `auto` | Follows your OS light or dark mode setting automatically (default) |
| `dark` | Always dark |
| `light` | Always light |

## Optional: Visualizer Background (Vivy)

Choosing **Visualizer** as your background works automatically if you already have the **Vivy** custom app installed in Spicetify (`CustomApps/vivy` or `CustomApps/visualizer`).

- If Vivy is **not installed**, GlassCanvas falls back safely to the artwork backdrop and displays an inline notice in **Settings → Background** (*"Visualizer app (Vivy) not installed"*) with **Retry** and **Use Fluid** buttons.
- You do **not** need Vivy installed to use **Blur**, **Fluid**, **Animated**, or **Canvas** backgrounds.

## Troubleshooting

- **Panels look opaque / no glass effect:** Check your OS accessibility settings — *Transparency effects* (Windows) or *Reduce transparency* (macOS). GlassCanvas intentionally uses solid surfaces when reduced transparency or high contrast is enabled.
- **No dynamic backdrop / settings button missing:** Confirm `inject_theme_js` is `1` (manual installs) or check Spotify's DevTools console (`spicetify enable-devtools`) by running `GlassCanvas.diagnostics()`.
- **WebGL / Fluid / Animated falls back to Blur:** Ensure **Hardware Acceleration** is enabled in Spotify's Settings, then restart Spotify.
- **Canvas doesn't play on some songs:** Not every Spotify track has an uploaded Canvas or Motion Artwork. When neither exists for a track, GlassCanvas smoothly falls back to Fluid/Animated artwork.
- **Spotify updated and something looks misaligned:** Open an issue with your Spotify version, OS, and the output of `GlassCanvas.diagnostics()` and `GlassCanvas.hooks()` from the DevTools console.

## Credits

- Built on [LiquidMusic](https://github.com/fraustiz/LiquidMusic) by **fraustiz**
- Fluid mesh shader powered by [Kawarp](https://github.com/better-lyrics/kawarp) (MIT License)
- Liquid Glass lens math inspired by [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) (MIT License)
- Background visualizer engine integration with **Vivy**
- Default typeface: [Inter](https://rsms.me/inter/) (SIL Open Font License)
