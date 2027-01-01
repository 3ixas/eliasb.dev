# Round 5 — Smoothness Diagnosis (Aside / Retina `dpr = 2`)

## Environment

- **Display (`system_profiler SPDisplaysDataType`):** Built-In Retina LCD, `1440 × 900 @ 60.00 Hz` (`2880 × 1800` backing pixels, `dpr = 2`, 16.67 ms budget). Earlier `walk.mjs` runs tested `dpr = 1`.
- **Browser:** `/Applications/Aside.app` `2.0.2653.51` (Chromium `159.0.8154.x` per Aside changelog; read-only inspection only) vs Playwright `Google Chrome for Testing 153.0.8010.12` (`--use-angle=metal --enable-gpu`) and Playwright WebKit `26.6` (`webkit-2359`).
- **Builds compared:** `main` (`913849e`) vs `branch` (`8059b926`) on `/fixtures/home` (and live `/` once).

## 1. Chromium 153 + Metal (`PipelineReporter` / Viz, `1440 × 900`, `dpr = 2`)

`all` = `STATE_PRESENTED_ALL`, `part(s)` = `STATE_PRESENTED_PARTIAL` (`s` during active scroll), `drop(s)` = `STATE_DROPPED`, `chk` = `CHECKERBOARD_RASTER`, `>20 / >33` = presented frame intervals over threshold, `mainW` = worst main-thread task (ms), `gpu (p/f)` = total GPU render-pass ms (avg passes/draw).

| Scenario | Speed & Dir | `all` | `part (s)` | `drop (s)` | `chk` | `p95 / max` (ms) | `>20 / >33` | `mainW` (ms) | `raster` (ms) | `gpu` ms (`p/f`) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `main` settled (`dpr=2`) | 400 DOWN | 1907 | 21 (16) | 9 (9) | 81 | 17.7 / 65.6 | 15 / 8 | 94.4 | 106.8 | 354.1 (3.5) |
| `branch` settled (`dpr=2`) | 400 DOWN | 1900 | 16 (10) | 3 (3) | 84 | 19.2 / 54.4 | 17 / 9 | 22.2 | 97.1 | 357.8 (3.8) |
| `main` settled (`dpr=2`) | 400 UP | 1289 | 4 (2) | 0 (0) | 2 | 20.4 / 51.5 | 75 / 2 | 19.9 | 21.7 | 453.1 (2.5) |
| `branch` settled (`dpr=2`) | 400 UP | 1292 | 2 (0) | 0 (0) | 1 | 17.6 / 49.8 | 3 / 2 | 15.8 | 26.1 | 346.8 (3.1) |
| `main` settled (`dpr=2`) | 1200 DOWN | 649 | 18 (11) | 2 (0) | 45 | 19.8 / 49.5 | 9 / 1 | 36.1 | 58.3 | 124.3 (3.3) |
| `branch` settled (`dpr=2`) | 1200 DOWN | 666 | 6 (1) | 2 (2) | 38 | 17.5 / 33.9 | 2 / 2 | 10.5 | 48.5 | 120.0 (3.8) |
| `main` settled (`dpr=2`) | 1200 UP | 436 | 2 (0) | 0 (0) | 4 | 20.0 / 47.7 | 16 / 2 | 22.0 | 16.0 | 138.0 (2.4) |
| `branch` settled (`dpr=2`) | 1200 UP | 443 | 2 (0) | 0 (0) | 2 | 18.9 / 50.1 | 3 / 2 | 14.2 | 19.5 | 104.3 (3.0) |
| `main` settled (`dpr=2`) | 4000 DOWN | 212 | 8 (4) | 0 (0) | 26 | 19.7 / 20.2 | 3 / 0 | 11.4 | 27.6 | 42.2 (2.7) |
| `branch` settled (`dpr=2`) | 4000 DOWN | 215 | 5 (1) | 2 (2) | 26 | 19.1 / 33.5 | 3 / 1 | 10.0 | 32.8 | 35.7 (3.1) |
| `main` settled (`dpr=2`) | 4000 UP | 138 | 4 (1) | 0 (0) | 4 | 21.8 / 57.6 | 17 / 2 | 19.8 | 15.7 | 43.7 (2.4) |
| `branch` settled (`dpr=2`) | 4000 UP | 141 | 3 (1) | 0 (0) | 1 | 20.0 / 50.6 | 5 / 2 | 11.9 | 13.2 | 34.8 (3.0) |
| `main` COLD (300 ms) | 1200 DOWN | 653 | 14 (9) | 7 (7) | 45 | 19.1 / 142.5 | 6 / 2 | 110.1 | 84.3 | 118.3 (3.4) |
| `branch` COLD (300 ms) | 1200 DOWN | 627 | 27 (22) | 2 (2) | 39 | 19.5 / 33.7 | 11 / 1 | 40.3 | 89.7 | 128.6 (3.7) |
| `main` COLD (300 ms) | 4000 DOWN | 225 | 9 (4) | 7 (7) | 23 | 17.9 / 115.9 | 1 / 1 | 85.8 | 67.7 | 31.9 (2.7) |
| `branch` COLD (300 ms) | 4000 DOWN | 189 | 26 (21) | 0 (0) | 25 | 17.7 / 20.6 | 1 / 0 | 39.4 | 74.7 | 50.9 (3.1) |
| `branch` settled `dpr=1` | 1200 DOWN | 663 | 9 (4) | 4 (4) | 46 | 19.5 / 30.8 | 11 / 0 | 10.3 | 42.4 | 122.7 (3.8) |
| `branch` 2× CPU (`dpr=2`) | 1200 DOWN | 622 | 29 (23) | 3 (2) | 42 | 20.5 / 35.1 | 26 / 2 | 22.7 | 42.5 | 120.0 (3.7) |
| `branch` live `/` (`dpr=2`) | 1200 DOWN | 661 | 9 (5) | 0 (0) | 38 | 18.0 / 21.8 | 2 / 0 | 10.1 | 45.2 | 130.4 (3.8) |

## 2. Playwright WebKit `26.6` (`1440 × 900`, `dpr = 2`, rAF intervals)

| Stretch | `main` `p50 / p95 / max` (ms) | `main` `>20 / >33` | `main` late (ms) | `branch` `p50 / p95 / max` (ms) | `branch` `>20 / >33` | `branch` late (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 400 DOWN | 17 / 64 / 590 | 144 / 114 | 6973 | 17 / 65 / 204 | 135 / 114 | 6452 |
| 400 UP | 17 / 19 / 147 | 20 / 4 | 817 | 17 / 19 / 163 | 19 / 4 | 917 |
| 1200 DOWN | 17 / 65 / 195 | 76 / 48 | 2843 | 17 / 68 / 466 | 66 / 47 | 3589 |
| 1200 UP | 17 / 18 / 79 | 5 / 2 | 258 | 17 / 19 / 154 | 7 / 5 | 469 |
| 4000 DOWN | 17 / 73 / 230 | 55 / 28 | 1826 | 17 / 98 / 519 | 37 / 27 | 2159 |
| 4000 UP | 17 / 21 / 72 | 8 / 2 | 160 | 17 / 23 / 160 | 8 / 4 | 337 |
| Click → story | 17 / 139 / 156 | 4 / 4 | 388 | 17 / 104 / 120 | 4 / 3 | 222 |
| Back → home | 17 / 396 / 396 | 12 / 10 | 1525 | 19 / 82 / 102 | 24 / 10 | 685 |

## 3. Single-Run Ablations (`branch`, 1200 px/s DOWN, `dpr = 2`)

| Variant | `part (s)` | `drop (s)` | `chk` | `p95 / max` (ms) | `>20` | `raster` (ms) | `gpu` ms (`p/f`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Settled control (`04`) | 1 (0) | 1 (1) | 44 | 19.0 / 35.6 | 10 | 44.2 | 126.2 (3.7) |
| Settled `no_filters` (`04`) | 2 (1) | 1 (0) | 48 | 18.9 / 50.0 | 4 | 43.4 | 90.4 (2.6) |
| Settled `no_will_change` (`04`) | 11 (11) | 0 (0) | 48 | 18.7 / 49.8 | 6 | 110.1 | 95.4 (3.1) |
| Settled `flat3d` (`07`) | 5 (1) | 0 (0) | **2** | 19.8 / 32.2 | 10 | 47.5 | **77.0** (3.2) |
| COLD control (`06`) | 25 (19) | 3 (3) | 45 | 18.1 / 35.5 | 5 | 88.6 | 183.0 (3.7) |
| COLD `noFilters` (`06`) | 8 (4) | 0 (0) | 51 | 18.8 / 20.9 | 2 | 79.8 | 80.9 (2.7) |
| COLD `noLanyardOverlap` (`06`) | 8 (4) | 2 (2) | 40 | 19.1 / 33.1 | 8 | 83.4 | 98.0 (3.8) |
| COLD `flat3d` (`07`) | 8 (3) | 0 (0) | **2** | 19.7 / 34.2 | 12 | 84.2 | **82.2** (3.2) |
| COLD `allThree` (`06`) | 8 (4) | 0 (0) | 49 | 18.2 / 19.5 | 0 | 80.7 | 78.6 (2.3) |
| GPU stress control (`05`) | 13 (7) | 2 (2) | 42 | 19.0 / 20.4 | 3 | 46.9 | 118.7 (3.6) |
| GPU stress `noFilters` (`05`) | 8 (4) | 0 (0) | 32 | 17.8 / 30.6 | 2 | 41.2 | 95.2 (2.6) |
| GPU stress `noWillChange` (`05`) | 40 (35) | 2 (2) | 47 | 18.9 / 36.1 | 4 | 102.4 | 115.8 (3.1) |
| 2× CPU control (`06`) | 9 (5) | 0 (0) | 52 | 16.9 / 19.5 | 0 | 36.5 | 80.6 (3.7) |
| 2× CPU `noStaticWc` (`06`) | 27 (23) | 0 (0) | 45 | 18.1 / 32.7 | 2 | 32.0 | 80.0 (3.3) |
| 2× CPU `flat3d` (`07`) | 20 (15) | 2 (2) | **2** | 19.0 / 21.1 | 3 | 40.8 | **56.6** (3.0) |

LayerTree census (`06`/`07`): `449` total / `333` drawing layers (`542.6 MB` est. Retina backing store) at rest: `146` `3DTransform+Transform3DSceneLeaf`, `83` `WillChange*`, `38` `Overlap`, `22` `Canvas`.
