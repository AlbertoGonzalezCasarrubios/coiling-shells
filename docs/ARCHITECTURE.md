# Architecture

Technical notes for anyone who wants to understand, modify or extend the app. The scientific background and the user guide are in the [README](../README.md), and ideas for future work in [ROADMAP.md](ROADMAP.md).

## Technology

The app is a static web page: HTML, CSS and JavaScript ES modules, with no build step and no runtime dependencies to install.

- **Three.js 0.160** (WebGL), loaded from jsDelivr through an *import map* in `index.html`. Add-ons used: `OrbitControls`, `RoomEnvironment`, `LineSegments2` / `LineMaterial`, `Line2` / `LineGeometry`, and `GLTFExporter` (imported on demand).
- **MathJax 3** for the formulas, also from jsDelivr.
- **jsPDF 4.2.1**, loaded from jsDelivr only when a PDF is exported.
- Inter and JetBrains Mono fonts from Google Fonts.
- **Node.js ≥ 20** only for development. The test suite (`npm test`) uses the built-in `node:test` runner and needs no dependencies. `npm ci` installs the development dependencies of `package.json`: ESLint and Prettier (`npm run lint`), and Three.js, MathJax and jsPDF at exactly the versions loaded from the CDN, which the browser test serves locally.

## Layout

```
index.html            Page, Three.js import map and MathJax configuration
favicon.svg           Icon (an ammonite drawn with a logarithmic spiral)
css/                  Styles, loaded in cascade order by index.html:
  base.css            Colour tokens (automatic light/dark theme), base rules, page layout, reduced motion
  sidebar.css         Sidebar: parameter controls, collapsible sections, tabs, pigment tab and gallery
  viewer.css          3D view: toolbar, views bar, equation panel, overlaid charts, responsive layout
  dialogs.css         Theory, controls, export, welcome guide and shell creator
js/main.js            Coordinator: rebuilds the mesh, shape presets, tabs, language, render loop,
                      and connects the modules below (their init functions)
js/model/             The science, pure modules without DOM or Three.js (tested in Node)
  raup.js             Geometry: parametric mesh, UVs, lines, mirror valve, normalisation
  ornament.js         Ornament: ribs, cords, keel, spines and change with growth
  mechanics.js        Mechanical model of the cords: buckling of the mantle edge
  challenge.js        Match-the-shell challenge: silhouettes, score, hints, levels, targets (pure)
  meinhardt.js        Pigmentation: Meinhardt's reaction–diffusion models
  morphospace.js      W–D morphospace: contact curve and occupied regions
  morphospace-data.js Regions drawn from published measurements (written by tools/morphospace/regions.mjs)
  pattern-metrics.js  Measures of a pigmentation pattern (share, lines, spectrum, speed of the fronts)
  inverse.js          The inverse problem: W, D, T and S measured on a point cloud or an axial section
  numeric.js          Small numerical tools: seeded random numbers, eigenvectors, Nelder–Mead
  presets.js          Shape, ornament and pigmentation presets
  provenance.js       Source of every value of the presets (read by the tests and docs/presets.mjs)
js/export/            File formats, pure
  export3d.js         3D printing: closed solid with a real wall or the lines as tubes, binary STL and 3MF
  print-colour.js     Colours of a printable model for the 3MF: as in the 3D view, or two for filaments
  imagefile.js        Image export: fixed sizes, reframing, plate layout, file names, TIFF encoder
js/ui/                The interface, one module per part
  pill.js             Sliding indicators under the active button of each group (mode, views, orientation, tabs…)
  util.js             Small shared helpers ($, number formats, colours, seam normals)
  state.js            State of the shell and view, control definitions, page address, storage
  scene.js            Renderer, camera, lights, materials, meshes, display group, axes gizmo
  controls.js         Slider controls (createParam) and the shape, geometry and line sliders
  views.js            Standard views, display orientation, free rotation, ground
  formulas.js         Equation panel and Theory window
  morphospace-chart.js  W–D chart in the sidebar, over the 3D view and in the PDF
  ornament-tab.js     Ornament tab and the panel of the mechanical model
  pigment.js          Pigment tab: simulation in a worker, space–time record, profile, gallery
  export-dialog.js    Export window: images at any size, plate, PNG/JPEG/TIFF, STL, 3MF, GLB
  pdf.js              PDF sheet (jsPDF and MathJax SVG loaded on demand)
  print-preview.js    Preview of the model to print in the export window (its own small renderer)
  guide.js            Welcome guide with its own small 3D scene
  wizard.js           Create your own shell: the step-by-step window
  challenge.js        Challenge: match the shell (window, levels, check)
  undo.js             Undo history
js/workers/
  pigment-worker.js   Web Worker that runs meinhardt.js off the main thread (loaded by ui/pigment.js as ../workers/pigment-worker.js; if it cannot load, the pattern and the gallery thumbnails are computed on the main thread)
js/i18n/
  i18n.js             t(), language switch and applyStatic(); merges the files below
  en.js · es.js       Short interface strings, parameter and preset names
  theory-en.js · theory-es.js   The long pages of the Theory window (theory, credits) and of the Controls window
  tex.js              Formulas (TeX) and reference lists shared by both languages
tests/*.test.mjs      Automated tests (node:test); browser.test.mjs drives the real interface in headless Chrome
docs/ARCHITECTURE.md  This file
docs/CHANGELOG.md     Changes in each version
docs/LICENSE-CONTENT.md  CC BY 4.0 licence of the texts and images
docs/README.es.md     Spanish translation of the README
docs/PRESETS.md       Source of every value of the presets, written by presets.mjs (npm run presets)
docs/VALIDATION.md    Validation: the shape model against Raup's definitions, measured and scanned shells;
                      sections, morphospace regions from data, and the pigmentation patterns
docs/introduccion-divulgativa.md  Non-technical introduction in Spanish
docs/images/          Images used by the documentation
docs/manual/          User manual in English: en.html, manual.css, the PDF, and build.mjs, which takes
                      the screenshots (images/, not versioned) and prints the PDF (npm run manual)
package.json          Scripts (test, lint, format), Prettier settings and development dependencies (npm ci)
tools/validation/     Validation on 3D scans of real shells (docs/VALIDATION.md): meshes.json lists them,
                      download.mjs fetches them into other/mallas/, measure.mjs measures them (with
                      js/model/inverse.js), report.mjs writes the table and the Bland–Altman figure,
                      method-figures.mjs draws the figures of the method from two scans; lib/ holds the
                      GLB reader, the preparation of the meshes, steps shared by measure.mjs and
                      method-figures.mjs, the comparison with the model and the drawing of the figures
                      (figure-page.js); section-error.mjs measures the expected error of the fit to an
                      axial section
tools/patterns/       Pigmentation patterns measured (docs/VALIDATION.md, Section 6): oliva-bas.mjs is
                      Meinhardt's OLIVA.BAS written again, measure.mjs compares it with the engine and
                      checks the convergence of the presets (npm run patterns)
tools/morphospace/    Regions of the morphospace from published measurements: extract.mjs downloads two
                      CC0 datasets and writes data/*.csv, regions.mjs computes the regions
                      (npm run regions)
config/eslint.config.js  Linter settings
config/jsconfig.json  Type check settings
.git-blame-ignore-revs  Formatting-only commits that git blame skips
.github/workflows/    Continuous integration: lint, then tests on Node 20, 22 and 24
```

The modules marked *pure* do not depend on Three.js or the DOM, so they run unchanged in the browser, in the Web Worker and in Node (tests).

## How the program works

### Modules

The interface lives in `js/ui/`, one module per part; the science lives in `js/model/` and the file formats in `js/export/`, as pure modules that the tests import directly. The pattern simulation runs in a Web Worker so that dragging a slider never freezes the interface.

**How the interface modules are connected.** Shared values that never change identity (the `state` object, the scene, the meshes and materials) are imported directly from `state.js` and `scene.js`. A value that a module reassigns, such as the computed pattern in `pigment.js` or the viewport in `scene.js`, is exported as a live binding and changed only by its own module (`setViewport`). Each module that needs functions from other parts exports an `init…(ctx)` function: `main.js` calls it once, at the wiring point near the end of the file, passing those functions (and getters such as `live.lastBuild()` for values that `main.js` reassigns). Event listeners and the controls of each part are created inside its `init`, so nothing runs before everything it depends on exists. `main.js` keeps the mesh rebuild and the render loop, the shape presets, the tabs and the language switch.

```mermaid
flowchart LR
  html["index.html<br/>import map · MathJax config"] --> main["main.js<br/>coordinator · mesh rebuild · render loop"]

  subgraph UI["js/ui/ · interface"]
    direction TB
    base["state · scene · controls · views · util<br/><i>shared by every module below</i>"]
    tabs["ornament-tab · pigment<br/>morphospace-chart · formulas"]
    win["export-dialog · pdf<br/>guide · wizard · undo"]
  end

  subgraph MODEL["js/model/ · science, pure and tested"]
    direction TB
    raup["raup.js<br/>shell geometry"]
    orn["ornament.js<br/>ribs · cords · spines"]
    mech["mechanics.js<br/>buckling of the mantle edge"]
    mein["meinhardt.js<br/>reaction–diffusion"]
    morpho["morphospace.js<br/>contact curve · regions"]
    inverse["inverse.js<br/>W, D, T, S from a scan or a section"]
    presets["presets.js<br/>shape · ornament · pattern"]
  end

  subgraph EXPORT["js/export/ · file formats, pure"]
    direction TB
    exp["export3d.js<br/>printable solid · STL · 3MF"]
    img["imagefile.js<br/>sizes · framing · TIFF"]
  end

  i18n["js/i18n/<br/>EN / ES strings · theory pages · TeX"]
  worker["js/workers/<br/>pigment-worker.js"]
  three[("Three.js")]
  ondemand[("jsPDF · MathJax SVG<br/>GLTFExporter")]

  main --> UI
  main --> raup
  raup --> orn
  tabs --> mech
  tabs --> morpho
  win --> raup
  win --> exp
  win --> img
  exp --> raup
  UI --> presets
  UI --> i18n
  tabs -. "postMessage" .-> worker
  worker --> mein
  tabs -. "fallback without workers" .-> mein
  base --> three
  win -. "loaded on demand" .-> ondemand

  classDef entry fill:#e7e5e4,stroke:#57534e,color:#1c1917
  classDef ui fill:#dbeafe,stroke:#1d4ed8,color:#172554
  classDef model fill:#dcfce7,stroke:#15803d,color:#14532d
  classDef export fill:#fef3c7,stroke:#b45309,color:#451a03
  classDef text fill:#f3e8ff,stroke:#7e22ce,color:#3b0764
  classDef worker fill:#ccfbf1,stroke:#0f766e,color:#134e4a
  classDef external fill:#ffffff,stroke:#6b7280,color:#1f2937,stroke-dasharray:4 3
  class html,main entry
  class base,tabs,win ui
  class raup,orn,mech,mein,morpho,presets model
  class exp,img export
  class i18n text
  class worker worker
  class three,ondemand external
  style UI fill:#eff6ff,stroke:#1d4ed8
  style MODEL fill:#f0fdf4,stroke:#15803d
  style EXPORT fill:#fffbeb,stroke:#b45309
```

| Colour | Role |
|---|---|
| Grey | Entry point and coordination: the page and `main.js` |
| Blue | Interface (`js/ui/`): DOM, Three.js scene, controls and windows |
| Green | The science (`js/model/`): pure functions, no DOM, covered by the tests |
| Amber | File formats (`js/export/`): pure, covered by the tests |
| Purple | Texts (`js/i18n/`) |
| Teal | Web Worker: the pigmentation model off the main thread |
| White, dashed | External libraries from a CDN |

Solid arrows are imports; dashed arrows are messages to the worker or libraries loaded only when needed. Within `js/ui/`, the blue base modules are imported by all the others.

### Data flow

Every control writes to one of two state objects: `state` (shape and appearance) or `pattern` (pigmentation). The shape is rebuilt at most once per frame. The pattern is simulated only when one of its parameters changes, and simply repainted when only its colours or threshold change. While a slider is dragged the pattern follows it: `schedulePattern` waits for the running simulation and then starts another with the latest values (`patternPending`), so the record updates at the pace of the simulation instead of only when the slider is released; a preset or a new seed discards a busy worker instead.

```mermaid
flowchart TB
  subgraph controls["Controls"]
    shapeCtl["Raup and ornament sliders · presets<br/>morphospace clicks · shell creator"]
    patCtl["Pattern gallery · simple<br/>and advanced controls"]
  end
  shapeCtl --> state[("state")]
  patCtl --> pattern[("pattern")]
  state -- "dirty flag, next frame" --> build["buildShell()<br/>with ornament"]
  build --> mesh["positions · uvs · indices · lines"]
  mesh --> scene["Three.js scene<br/>surface · inner nacre · lines · axis"]
  pattern -- "parameters changed" --> sim["simulatePattern()<br/>in the Web Worker"]
  sim --> values["activator record<br/>rows × width, 0–1"]
  values --> colorize["colorize()<br/>pigment threshold"]
  pattern -- "colours or amount changed" --> colorize
  colorize --> tex["DataTexture"] --> scene
  colorize --> st["space–time canvas<br/>in time · unrolled"]
  sim --> profile["margin profile<br/>activator · inhibitor / substrate"]
  state & pattern --> hash["URL hash<br/>shareable link"]
  state & pattern --> undo["undo history"]
  scene --> exports["Export dialog<br/>images · plate · PDF · GLB"]
  state --> print["buildPrintMesh()<br/>STL · 3MF"]

  classDef ctl fill:#dbeafe,stroke:#1d4ed8,color:#172554
  classDef store fill:#e7e5e4,stroke:#57534e,color:#1c1917
  classDef calc fill:#dcfce7,stroke:#15803d,color:#14532d
  classDef data fill:#f8fafc,stroke:#94a3b8,color:#1f2937
  classDef out fill:#fef3c7,stroke:#b45309,color:#451a03
  class shapeCtl,patCtl ctl
  class state,pattern store
  class build,sim,colorize calc
  class mesh,values,tex data
  class scene,st,profile,hash,undo,exports,print out
  style controls fill:#eff6ff,stroke:#1d4ed8
```

Blue: what the user moves. Grey: the two state objects. Green: computation. Light grey: intermediate data. Amber: what the user sees or takes away.

## Geometry (`js/model/raup.js`)

`buildShell(params)` is a pure function: it takes the parameters and returns typed arrays ready for the GPU.

1. **θ × φ grid.** θ runs from −2πN to 0 with `segPerTurn` steps per whorl; φ goes around the aperture with `segPhi` steps. Each point follows Raup's equation, with growth factor `g = W^(θ/2π)`.
2. **Aperture orientation** (optional; all 0 is Raup's model). `apertureTwist` (α) turns the ellipse in its own plane about its centre, and the normals of the relief with it. `apertureGamma` (Γ) and `apertureDelta` (Δ), in radians, are the horizontal and vertical inclinations of Noshita, Asami & Ubukata (2012), with their signs (their published code, Araki & Noshita 2023): the plane of the aperture is turned by Γ about the line through its centre parallel to the axis (Γ < 0: the outer lip behind, the aperture facing outwards) and leaned by Δ about its radial diameter (Δ > 0: the part near the apex ahead, the aperture facing the base). Each point gets a component η along the growth, which turns with the spiral: x = g(ρ cos θ − η sin θ), and likewise for the other coordinate. The inclined curve is swept, so the surface and the axial section change, as in their model; the relief is displaced along the normals inclined with it. With Γ = Δ = 0 the old code path runs, so Raup's shell is identical vertex for vertex. D and S keep describing the ellipse before it is turned. Their inclinations were measured together with their W, T and D, mostly with D < 0; the presets take only the inclinations, where they do not break the shell and it still looks like the real one (below; [PRESETS.md](PRESETS.md)). **Limits.** An inclined aperture can break the shell in two ways, both checked on the aperture alone (the shell is similar to itself) by `apertureBreaks`. (1) Inclined far enough, it lies almost along the growth and the swept surface turns inside out: `apertureFolds` compares the normal ∂P/∂θ × ∂P/∂φ with the outward normal of the curve, counting points where it has turned past a right angle by more than `FOLD_MARGIN` (0.1 in cosine) and that are in view (not across the axis, inside the previous whorl or between it and the axis). (2) Inclined, the aperture is shorter along the axis and narrower across it, so whorls that touch can come apart, and the shell becomes a loose tube: `whorlGap` measures the gap between the section of the aperture in the half-plane through the axis (each point taken back along its spiral) and the same section shrunk by W, as a share of the size of the whorl before; it may exceed Raup's gap by at most `PART_MARGIN` (0.2), a value chosen so that the measured inclinations of the presets fit and the whorls do not visibly part. Whorls already apart with Raup's aperture (open coils, bivalves) may part further. Raup's aperture never breaks the shell. The sliders cover the range measured on the 390 shells (Γ −1.5 to 0.6, Δ −0.5 to 1.35; the turn α ±0.8, about ±45°, which with S from 0.5 to 2 covers every orientation of the ellipse) and stop at `apertureLimit`, found by bisection from the current value; after W, D, T or S change, `unfoldedAperture` scales the three angles down just enough (`syncPresence` in `controls.js`).
3. **Mirror valve.** If `mirror` is set, the vertices are duplicated and reflected (y → −y), and the winding of the copy is reversed so its normals still point outwards.
4. **Normalisation.** The shell is centred and scaled so that its largest dimension equals `size`, so the camera never needs to reframe. The complete shell is always used, even while the growth animation shows only part of it, so the scale does not change as it grows.
5. **Triangles.** Each grid cell is split into two triangles, with front faces pointing out of the tube: both the dextral sense and the mirror reflection reverse the winding, and `raup.js` compensates for both.
6. **Lines.** Spiral lines have constant φ; growth lines have constant θ (successive positions of the aperture). Rings are counted from the aperture towards the apex so that the final aperture always has one. With ribs or cords every crest has a line, and more lines than crests are spread evenly between them (`lineCounts`); `main.js` makes the mesh a multiple of the lines (`alignToLines`), so they are all evenly spaced.
7. **Vertex colours** for the growth bands of the solid mode.
8. **Texture coordinates.** u is the **arc length** along the elliptical aperture (not the angle φ), so the cells of the pigmentation model are evenly spaced along the real margin, also when S ≠ 1. v is uniform in θ (0 at the apex, 1 at the aperture). The column φ = 2π repeats φ = 0 so the texture does not wrap inside the last triangle; the viewer then averages the normals of that seam (`fixSeamNormals`) so it is invisible under lighting.

It returns `positions`, `colors`, `uvs`, `indices`, `lineIndices`, the position of the coiling axis, the derived values (r_c, a, b), the grid layout and statistics.

### Axis convention

The equation uses a right-handed frame (x, y, z) with z as the coiling axis. Three.js uses Y up, so the mapping is:

```
X = x      Y = z      Z = −y
```

With this mapping, the internal parameter `hand` (+1 dextral, −1 sinistral) equals −ε in the equation. The axes gizmo draws x, y, z of the mathematical frame, not of Three.js.

### Density at high W

In bivalves (W from 10² to 10⁴) almost the whole valve lies in the last fraction of a whorl. To keep the mesh and the growth lines dense enough, `main.js` multiplies `segPerTurn` and `ringsPerTurn` by `max(1, log10 W)`.

## Pigmentation (`js/model/meinhardt.js`)

`simulatePattern(params, geometry)` is a pure function that returns `{ values, second, state }`: a `rows × width` matrix of activator between 0 and 1 (row 0 is the apex), the second substance (`rows × PROFILE_WIDTH`, relative to its maximum) and a diagnosis `state` (`'pattern'`, `'uniform'` or `'extinct'`). When there is no pattern, `updatePatternMessage` (pigment.js) explains it in the pigment tab (`#patternMsg`, under the space–time record) and on the 3D view (`#patternNotice`, at the top, shown while a pattern is applied).

- **Models.** Meinhardt's activator–inhibitor and activator–substrate models, with saturation κ. Without the hormone, the activator–inhibitor model is Meinhardt (2009), eqs. 2.1 and 2.3 (b_a not divided by h, inhibitor made from the unsaturated a²); the activator–substrate model is Meinhardt and Klingler (1987), eq. 1. Both support global control (`globalCtl`, g): the hormone `R` of Meinhardt and Klingler (1987), which follows the mean activity of the margin, `dR/dt = g(⟨a⟩ − R)`. In the activator–inhibitor model (their eq. 2 with the changes of Fig. 8, *Oliva porphyria*; the same system as Fowler et al. 1992, eq. 9, with h₀ = 0.1 and ρ′ = η = g: with ρ′ ≠ η, R is only scaled by ρ′/η, which is the same as dividing r_h by it) the inhibitor decays at `r_h/R` (limited to `1/dt`, all of it in one step) and the activator is produced as `s(a*² + b_a)/(0.1 + h)`, with the saturated `a*²` also in the production of h; the margin starts at rest (h = 0) with a few active cells (at least one) and R = 1. In the activator–substrate model (their Fig. 9, *Conus marmoreus*; Fowler et al. give no equations for it, and their global control is only in the activator–inhibitor model) the substrate is produced at `b_b/R` (R limited below by 0.001); the substrate starts at 1 and R at 0.5. With the hormone, a growing margin starts with at least 48 cells, because on a shorter one the first waves annihilate before the hormone can react and nothing is left to branch. With g = 0 the equations are the plain ones, so the other presets are unchanged. The `oliva` preset uses the constants of Meinhardt's program `OLIVA.BAS` (D_a = 0.015, r_a = 0.1, κ = 0.25, r_h = 0.014, g = 0.1, no basal production, so the cells are excitable rather than oscillating), with 853 cells (size 0.3), so that areas of small triangles alternate with large ones; `conus` uses the constants of the paper's figure, with D_a = 0.005 and b_a = 0.001, which it does not give, and κ = 2.5 instead of 3, which on a whole shell ends up in stripes, and a low pigment threshold so that the steady activation shows. Both use cell insertion and a long growth time (55000 and 45000), so that the triangles keep their size and are not stretched along the spiral; the growth time slider reaches 60000, global control 0.2, pattern size goes down to 0.2 and the production of the second substance to 0.0001, so that the presets fit their controls.
- **Gradient along the margin** (`grad`, G; Meinhardt 2009, ch. 4). Every reaction term of a cell (production and decay, not diffusion) is multiplied by its pace `ρ = 1 + G·(1 + cos 2πu)/2`, where `u = i/n` is the position of the cell along the margin: u = 0 is the outer side of the whorl (φ = 0 in raup.js, farthest from the axis) and u = 1/2 the inner side. The paces are recomputed when cells are inserted, and the time step uses `r_max·(1 + G)`. With G = 0 (or missing) the arithmetic is exactly the plain one. The `nautilus` preset follows Meinhardt's Fig. 4.2: the activator–substrate model with strong saturation (κ = 20, so the slider reaches 50 on a logarithmic scale), a substrate that does not diffuse and G = 1; its constants were chosen by eye, since the book does not give them. The outer side of the last whorl has about twice as many stripes as the inner side.
- **Periodic margin** of up to 256 cells (divided by the pattern size), with a discrete Laplacian (Δx = 1).
- **Cells.** The cells of the margin are those of the model, not a discretisation of a continuum. With the weak coupling of most presets (an activator range √(D_a/r_a) below one cell) a front jumps from one cell to the next, and splitting the cells, even with the diffusion scaled to keep the coupling, changes the pattern: *Nautilus* becomes much more regular, and *Oliva* and *Conus* get flatter, denser fronts. Edges are smoothed only when drawing (a Gaussian of 0.6 cells and 4096 rows).
- **Integration.** Explicit Euler with time step `timeStep(p) = min(0.5, 0.4/D_max, 0.4/(r_max·(1 + G)))`, stable for diffusion (dt·D ≤ 0.4 < ½ with Δx = 1) and for the linear decays. The bound does not include the nonlinear terms: the autocatalysis, the consumption of substrate s·(a*² + b_a) in the activator–substrate model, which is unbounded when κ = 0, and the decay r_h/R of the hormone model, which is limited to 1/dt. Values are clamped (0 ≤ a ≤ 10⁴, 10⁻⁹ ≤ b ≤ 10⁶) so that extreme parameters cannot overflow. Measured on the presets (W = 2.4, 4.5 whorls, 1024 rows, 3 seeds): halving or quartering dt moves individual lines, because waves and oscillations amplify any difference, but the pigmented fraction and the lines per row and per column change by a few per cent at most; no preset reaches the clamps, except the inhibitor floor of the cells at rest in *Oliva*, which has no basal production, at every dt. Only the activator–substrate defaults (κ = 0) are stiff: dt·(s·a*² + r_b) reaches about 50, and the substrate is clamped at its floor in about 1 % of the cell-steps (0.07 % with dt/4), with no visible change in the statistics. `dtScale` (tests only) scales the step.
- **Time.** Every row gets the same time (`T / rows`): a logarithmic spiral traversed at a constant angular rate is growth at a constant relative rate.
- **Cell insertion.** Optional: the margin has `256 · W^(θ/2π)` cells (at least 8). Each new cell duplicates a randomly chosen neighbour, with its own source density. Each row is resampled to the texture width with a Gaussian of 0.6 cells (`SMOOTH_CELLS`) instead of straight lines between cells, so that a front that jumps from one cell to the next is not drawn as a staircase.
- **Noise.** The source density of each cell is `r_a · (1 ± noise)`, drawn from a seeded pseudo-random generator (mulberry32): the same seed always gives the same pattern.
- **Normalisation.** Robust scaling between the 2nd and 99.5th percentiles, ignoring the first quarter of the rows (the initial transient at the apex), so that one isolated peak does not dim the rest. The percentiles are taken on the record joined by straight lines, so that the smoothing does not lower the peaks of thin lines and move the threshold. If the activator dies out (`hi < 1e-4`) or the margin stays practically uniform (`(hi − lo)/hi < 5 %`), nothing is rescaled, because amplifying tiny differences would fabricate a false pattern; the interface shows a message instead.

In `js/ui/pigment.js` the result is coloured with a **pigmentation threshold**, as in Meinhardt's simulations: pigment where the activator exceeds `1 − amount`, with a short transition (a smoothstep of half-width `PIGMENT_EDGE = 0.12`) so edges are sharp but not jagged. Because cells are resampled to texels before thresholding, edges fall with sub-cell precision. The texture is a 1024 × 4096 `DataTexture` (`PATTERN_ROWS`, 2048 if the graphics card cannot take a texture that tall): a fast front moves several columns from one row to the next, and with fewer rows its edge looks stepped on the last whorls; the same image is drawn on the space–time canvas of the tab. The simulation only runs again when its parameters change or, with cell insertion, when W or N change; changing colours only repaints. It runs in a module Web Worker, or on the main thread if workers are unavailable.

- **Two views of the record.** *In time* draws the record as computed: every whorl gets the same height and every row is normalised to the full width. That height is the one the last whorl has on the shell (`unrolledProportions(…).whorl` in `js/model/raup.js`, times the number of whorls), so near the aperture shapes keep their proportions; the canvas sits in a box that scrolls (`#stScroll`, at most 440 px) and opens on the aperture. *Unrolled shell* (`unrolledImage`) draws each row with a width ∝ g = W^(θ/2π) at a height ∝ g − g0, because the distance travelled from the apex is also ∝ g. The result is a straight-sided fan with height/width ratio v·(1 − g0)/(k·P), where k = ln W/2π, v is the advance of the aperture centre per radian and P its perimeter. It is approximate: the outer side of a whorl grows faster than the inner side. `rowToFrac` and `fracToRow` convert between rows and heights for the profile marker. The PDF sheet draws the record in time with the same proportions, narrower when it is tall.
- **Margin profile.** In the advanced view, a labelled slider under the profile (`#profileSlider`, apex 0 % to aperture 100 %) or clicking or dragging on the space–time record chooses a moment; a canvas plots there the activator, the second substance and the pigment threshold, and shades the pigmented area.
- **Tab flow.** The render mode is the user's: no tab, relief, preset, undo or restored shell changes it (only the challenge, which restores it on closing, and the steps of the shell creator that show relief and colour). Entering the pigment tab keeps the plain colour until the user picks a pattern. Picking one in the gallery is a request to see colour, so in lines mode it switches to solid and shows a notice over the 3D view (`modeNotice`, 8 s) with *Back to lines*; in lines mode with a pattern, a note in the tab (`pigLinesNote`) offers the solid. Likewise, loading a shell turns planispiral shells face-on only until the user picks an orientation (`orientChosen` in views.js). A gallery shows the solid-colour option and each preset with a real thumbnail, computed once in a separate worker. A thumbnail shows only the last part of the growth (its last 192 rows), at the proportions of the shell, so the record is not squeezed into the card.
- **Simple and advanced controls.** The simple controls are real quantities of the model, not hidden multipliers: *pattern size* sets the number of margin cells (`nMax = 256 / size`), *growth time* is `T`, *irregularity* is `noise`, and *pigment amount* only shifts the colouring threshold (without simulating again). The advanced view adds the model, all its constants and cell insertion. Constants use logarithmic sliders (`log: true` in `createParam`); with `zero: true` the leftmost position is exactly 0. Dragging a logarithmic slider rounds the value to what is displayed (two significant figures), so the visible value is always the real one and a pattern can be reproduced by typing its numbers. Changing the model loads its default constants (`MODEL_DEFAULTS` in `presets.js`), keeping colours, size and amount: oscillating flames for the activator–inhibitor model, and an excitable set without saturation that draws travelling waves for the activator–substrate model.
- **Stale computations.** If a new computation arrives while the worker is busy, the worker is terminated and a new one is started: when dragging a slider only the last value matters.
- **Outside and inside.** The outside (`FrontSide`) carries the colour or the pattern; the inside (`BackSide`) uses a light `MeshPhysicalMaterial` with some iridescence, like nacre.
- **Equations.** The *Equation* panel has two views, Raup and Meinhardt. `formulaParts` (`js/ui/formulas.js`) gives the equations in parts, each with its general form and its current values: Raup's model, the mirror valve, the orientation of the aperture and the ornament, or the reaction–diffusion system, its sources and its gradient; parts not in use are left out. The panel shows one row per part, with a bar and its name beside both columns, and the PDF writes them the same way. The Meinhardt view shows the equations of the active model and the same equations with the current values, omitting zero terms. With a turned or inclined aperture, the surface with current values is not repeated in Raup's part: its part gives ρ, η and ζ with numbers.

## Morphospace (`js/model/morphospace.js`)

- **Contact curve.** For T = 0 the inner edge of a whorl lies at distance g·D from the axis and the outer edge of the previous whorl at g/W, so they touch exactly when D = 1/W, for any S. The tests check this numerically with `buildShell`.
- **Regions.** Polygons in (log W, D). Gastropods and ammonoids: the region holding 95 % of the species measured by Noshita et al. (2012, 359 living gastropods) and by Walton & Korn (2017, 177 Devonian to Jurassic ammonoids), from a Gaussian kernel density estimate with one point per species (`tools/morphospace/regions.mjs`, which writes `morphospace-data.js`; [VALIDATION.md](VALIDATION.md), Section 5). The gastropod region reaches below D = 0, where most of the measured gastropods lie. Bivalves: an approximate half-ellipse (after Raup 1966), for want of published measurements.
- **Section of the cube.** The plane is a section at the current T, so each region has `tOk(T)`; regions that fail it are drawn faded.
- **Interaction.** In `js/ui/morphospace-chart.js`, the group names are links (`labelBoxes`) that load the typical preset of the group; clicking anywhere else changes only W and D. The W axis can span 1–10 or 1–10⁴ (`MORPHO.logMax`).

## Rendering (`js/ui/scene.js`, `js/ui/views.js` and the render loop in `main.js`)

- **Modes.** *Lines* draws only lines: by default the mesh itself (a `MeshBasicMaterial` with `wireframe`, native 1 px lines with an opacity of its own) and, if chosen in Appearance, the growth and spiral lines, alone or on top of it; *Solid* the surface with `MeshStandardMaterial`, a directional light with soft shadows, a hemisphere light and an environment map (`RoomEnvironment`); *Both* draws both.
- **Lines with a width.** Native WebGL lines are always 1 px wide, so `LineSegments2` with `LineMaterial` is used. The coiling axis is a dashed `Line2` whose width (`state.axisWidth`, 1 px by default) can be changed.
- **Hidden-line removal.** In *Lines* mode the surface is drawn with `colorWrite: false`: it only writes to the depth buffer and hides the back lines. A `polygonOffset` pushes the surface back slightly so the visible lines do not flicker.
- **Axes gizmo.** A second scene with an orthographic camera that copies the orientation of the main camera and is drawn in a corner with `setScissor` / `setViewport`.
- **Standard views.** Each one frames the shell the same way whatever the zoom before it: the 3/4 view at the starting distance of the camera, the other five 15 % farther, as they show the whole length of the shell across the screen. The transition interpolates the camera position in spherical coordinates (azimuth and elevation separately), so the orientation stays continuous even at the apical and umbilical views, which look along the vertical axis. Pending `OrbitControls` inertia is consumed first so the camera does not spin afterwards.
- **Portrait screens.** On mobile the vertical field of view is widened to keep the horizontal framing.
- **Rebuilds.** Any control marks the mesh as dirty and it is rebuilt once on the next frame, even if several values changed.

## Interface

- **Parameters.** `createParam` builds each control (synchronised slider and number box). W has a linear (1–10) and a logarithmic (1–10⁴) scale, and switches to the logarithmic one when its value exceeds 10.
- **Overlaid charts.** The *View* menu of the viewer toolbar (`#viewMenu`, a `<details>` element) toggles two panels on the 3D view, off by default: the morphospace (interactive) and the margin profile, with the same labelled slider that chooses the moment (`#ovProfileRow`; the moment `profileRow` is shared with the advanced view). `drawMorphoOn(canvas)` and `drawProfileOn(canvas, row)` draw on any canvas, also off-screen for the PDF. *Hide info* mode hides them too.
- **Formulas.** MathJax is configured with `startup.typeset: false`; each formula is typeset when its panel becomes visible, through a promise queue so two typesetting jobs never overlap.
- **Languages.** `js/i18n/` holds every string: short interface strings in `en.js` and `es.js`, the long pages of the Theory and Controls windows in `theory-en.js` and `theory-es.js`, and the formulas and references shared by both in `tex.js`. In the HTML, the `data-i18n`, `data-i18n-html` and `data-i18n-title` attributes mark what to translate; everything else (parameters, presets, morphospace, charts) is translated from `main.js`. The page opens in English, or in the language chosen on a previous visit. The choice is stored in `localStorage` through a small `storage` wrapper that does nothing if storage is unavailable.
- **State in the URL.** The current shell is stored in the hash (`#W=2.4&D=0.08&T=1.6&S=1&N=4.5&h=1&v=0&m=lines`) with `history.replaceState`, so copying the address shares the shell. With a pattern applied, `pg=1` and its parameters are added (`pm`, `pDa`, `pD2`, …, `pgr` for the gradient, `ps` for the seed, `pi` for insertion and `pcb`/`pcp` for the colours). The look follows: `lc`, `sc` and `bg` (line, shell and background colours, in hex without `#`) once a colour has been chosen or came in a link, `q` for a mesh resolution other than medium, `bd=0` without growth bands and `ax=1` with the axis shown. `main.js` writes them through the `lookHash` hook of `setHashHooks` and applies them on load (`lookFromHash`).
- **Tabs.** The sidebar has three tabs (Shape, Ornament and Pigment), each with a *Theory* link to its page of the Theory window (*Help → Theory*), which has five pages (Raup, Meinhardt, Ornament · mechanics, Equations and Credits). The pages of each model explain it in words and link (`data-eq-section`) to its section of the Equations page, which holds every formula with what each term means; the controls have a window of their own (*Help → Controls*). The pages contain only theory, controls and credits; technical details live only in this document. Each page is typeset with MathJax the first time it is shown. Secondary sections of the sidebar are `<details class="drawer">`: geometry (open by default), the pigment colours and, in the ornament tab, ribs, cords, spines, keel and change with growth, which have equal rank; `openActiveDrawers` (ornament-tab.js) opens the ones the shell has whenever the relief is replaced (an example, undo, removing it) and never folds one while a slider is moved. The sidebar's scrollbar is thin and in the theme colours, visible only while the pointer is over it.
- **Welcome guide** (`js/ui/guide.js`, `#welcome`). Opens on the first visit, unless the page was opened from a shared link (a hash with shape or pattern), always when the address contains `?guide`, and again from *Help → Guide*; closing it stores `coiling-shells.welcome` in `localStorage`. It has its own small Three.js scene (`buildWelcome`, built the first time it opens) with a snail generated by `buildShell` (`GUIDE_SHAPE`, a garden snail with a taller spire) with a relief added (`GUIDE_ORNAMENT`: reticulate ribs and cords, and a row of spines on the shoulder) in a plain shell colour, `OrbitControls` for rotation which turn it when dragged. The labels of the parts (`shellAnchors`) are anchored to points of the generated mesh: apex, spire, suture, body whorl, aperture (centre of the last ring), coiling axis, a rib and a cord (crests on the last whorl) and a spine (a spine tip, which is a mesh vertex). The suture is computed exactly: two rings one turn apart lie in the same meridian plane, and the crossing of their outlines farther from the axis is the suture seen from outside. The umbilicus is not labelled: it is barely open and only visible from below. Parts that run along a whorl have several candidate points; every few frames each label moves to the closest candidate that is not hidden (for the spine, the one seen most in profile, so it is not foreshortened), tested by ray casting against a coarse copy of the shell, and labels with no visible candidate are faded. When one side of the shell gathers too many labels, those closest to the centre move to the other side; then the labels are spread vertically on each side so they never overlap, also near the top edge. The scene only renders while the guide is open, and the main viewer pauses meanwhile. Beside the shell, six numbered steps (`wel.s1`–`wel.s6`) explain the app: shape, view, colour, learn and export, the shell creator and the challenge.
- **Relief settings only when the relief is there.** `ORNAMENT_NEEDS` (ornament.js) says which settings need which kind of relief: the height, width, asymmetry and position of ribs, cords and spines need at least one of them, and the keel's width and position need a keel height. `syncPresence` (controls.js), called from `markDirty` and before each rebuild, adds the `absent` class (`display: none`) to every slider bound to such a key while its count is 0, in the ornament tab, the shell creator and the challenge alike; the nodules box (which needs ribs and cords) and the second row of spines follow the same rule.
- **Fullscreen and hide info.** Fullscreen uses the Fullscreen API on the viewer container. *Hide info* adds the `clean` class to `<body>`, which hides everything except the canvas and a button to come back.
- **Pointer capture.** `capturePointer` wraps `setPointerCapture`, which throws if the pointer is no longer active (e.g. a cancelled touch).

## Ornament and display orientation

- **Ornament** (`js/model/ornament.js`, used by `buildShell`). The generating curve is displaced along its outward normal in the meridian plane, n ∝ (b cos φ, a sin φ), by g·a·δ, so the relief scales with the aperture. δ = f(s)·[h_r R(θ) + h_c C(u) + h_k K(u) + h_s Σ(θ,u)]: axial ribs (cos² bumps in θ, counted from the final aperture, with an optional skew for varices), spiral cords in the arc-length coordinate u, a keel (one cord at u_k), spines (cones at n_s positions per whorl in m_s rows Δu_s apart, centred on u_s and optionally mirrored at −u_s, rows that coincide drawn once; a spine is drawn only if it lies whole behind the lip and where the shell is no longer tiny: after the first whorls (one, or 30 %) or, if that comes earlier, beyond 20 % of the final size, `SPINE_MIN_SIZE`, which is what lets single-whorl bivalves carry spines; its tip is snapped to a mesh column) and a growth factor f(s) = clamp(1 + c(2s − 1), 0, 2). With nodules, ribs and cords multiply. `makeOrnament` precomputes the per-column normals and profiles; `ornamentResolution` asks for about six segments across each rib, cord and spine base, which `rebuild` honours within a budget of 500 000 vertices (the printable solid has its own row limit). The pattern coordinates (u, v) do not change, so pigmentation lies on top of the relief. `makeOrnament` also returns the crests (rib angles, cord and keel positions, spine centres and base half-widths); with ornament, `buildShell` draws the growth lines on the rib crests, the spiral lines on the cord crests, and each spine as its base outline and two profiles through the tip. Ornamented presets (`ORNAMENT_PRESETS` in `presets.js`) carry Raup's parameters of the real shell as well as its relief.
- **Mechanical model of the cords** (`js/model/mechanics.js`). The mantle edge is an elastic rod (bending stiffness B) on a Winkler foundation (stiffness k) around a margin of length L₀. The buckling load P(n)/P_c = ½[(n/n*)² + (n*/n)²], with n* = Λ^¼/2π and Λ = kL₀⁴/B; `firstMode` picks the whole number of waves with the lowest load, `unstableBand` the range unstable under a load η = P/P_c, and the cord height grows as 0.08·√(η − 1). The panel in the ornament tab draws the curve and the buckled margin on a canvas, and `mechanicalCords` turns the result into cords with a sinusoidal profile.
- **Toolbar.** The render mode comes first and is the most visible control: the active mode is filled with the accent colour, with an icon for each mode. The three lines before it hide or show only the side panel (`#toggleSidebar`, `body.no-sidebar`): its grid column folds to nothing with a transition and the 3D view takes the whole width, while the panel stays in the page so every control keeps its state (on a phone, where the panel is below the view, it is simply hidden). Resizing the canvas empties it, so `resize()` draws the frame again at once (the ResizeObserver runs after layout and before paint): the shell never flickers while the view changes size. Then undo and four menus: *View* (`#viewMenu`: equation, axes and the overlaid charts, as toggles with a check mark), *Appearance* (`#lookMenu`), *Activities* (`#activitiesMenu`: the shell creator and the challenge, each with a line on what it is for; they are shortcuts to the app, so they live here and not above the tabs of the models) and *Help* (`#helpMenu`: guide, theory and controls; the entries of these two menus close the menu as their window opens; the controls are a window of their own, `#controlsDlg`, with the `info.controls` text, apart from the Theory window). Fullscreen and hide info are icons on the right, with their names in the tooltips and for screen readers. On a narrow view (below 1180 px) the menus keep only their icons. Every group of buttons with an active one (render mode, views, orientation, language, tabs, the other segmented controls) gets a sliding pill (`ui/pill.js`): one element per group, absolutely positioned under the active button, which follows `aria-pressed`, `aria-selected` or the `active` class through a MutationObserver and ResizeObservers, and slides with a CSS transition (instantly with reduced motion). The main switches (mode, views, orientation, language) have an accent pill and white text; the others a neutral one. The pill only shows the state: the buttons keep their own logic. The toolbar and the equation panel (`#formula`) share a column over the 3D view (`.viewer-top`, which lets clicks through its empty space): the equation opens just below the toolbar, translucent with a blur behind, and scrolls if it is tall, so opening it never resizes the canvas or moves the shell. Appearance lives in the toolbar, not in a tab, because it affects every tab; the toolbar menus close one another, on a click outside and on Escape.
- **Display orientation.** The meshes, lines and axis are children of `shellGroup`; its quaternion is a presentation transform only. *Vertical* is the identity (OrbitControls orbits around the coiling axis). *Horizontal* turns the axis towards the 3/4 camera, so the plane of coiling stands upright and a horizontal drag shows a planispiral shell face-on. *Free* disables the orbit rotation and turns the group about the screen axes on drag (zoom and pan stay with the camera). The ground is moved to the lowest rotated vertex, the axes gizmo turns with the group, and the standard views are rotated with the base orientation (in free mode a standard view first sets the shell upright). The plate of views resets the group to the model frame while it renders; the GLB, STL and 3MF exports never use it.

## Shell creator

`#wizard` is a modal window with five steps (shape, ornament, colour, look, export). It does not have its own scene or renderer: `openWizard` moves the app's canvas into `#wizView` with `setViewport`, so `resize`, the render loop, the orbit controls, free rotation and `renderViewImage` all use the window's view; closing it moves the canvas back. Its sliders are ordinary `createParam` controls (ids `wz-…`, with plain-language names `wzW`, `wzD`…) bound to the same `state`; their `onChange` updates the matching sidebar control and calls the same handlers (`onShapeChange`, `onOrnamentChange`). Menus, colours and toggles set the sidebar inputs and dispatch their events, so every change goes through one code path, is recorded by undo and written to the URL. `syncWizard` refreshes the window from the state when a step is shown or after undo. Opening it saves the shell of the main view (`saveState`) and loads the shell the app opens with (`startFresh`: the default preset, no relief, no pattern; the look is kept); *Use the shell of the main view* (`#wzImport`) brings the saved shell back with `restoreState`, an ordinary undo step, and closing the window without changing anything restores it with `loadState`. The window's step panels are found inside `#wizard` only, because the challenge window uses the same `.wizard-panel` class. The shape, ornament and colour steps each have a box saying what that part of the shell represents (`.wz-science`, `wz.shape.sci`, `wz.orn.sci`, `wz.colour.sci`, written from the Theory pages), whose link (`[data-theory]`) opens that page with `openInfo`; the Theory window opens over the creator, and the render loop pauses under it as usual. The export step is a radio group of cards (`#wzExports`: PDF sheet, chosen by default, GLB, STL and an image of the view at the screen size); a card only marks the kind of file, and `#wzDownload` calls `exportPDF`, `exportGLB`, `exportSTL` (export-dialog.js, with the size and wall of the export window) or `renderViewImage`; *More export options…* calls `openExport`.

## Challenge

`#challenge` is a modal window built like the shell creator: `openChallenge` moves the app's canvas into `#chView`, and its sliders are `createParam` controls (ids `ch-…`) bound to `state`. The game logic is the pure module `js/model/challenge.js`:

- **Levels** (`LEVELS`), from easier to harder. They come in three blocks (`block`: `shape`, `ornament`, `colour`), shown as numbered steps in one box per block. The free parameters are grouped in boxes like the categories of the main interface (Raup parameters, geometry, ribs, cords, spines, pattern, pigment colours; `GROUP_OF` in ui/challenge.js), and a box is shown only when the level frees one of its parameters. The result of *Check* (likeness and hint) sits between the scrolling controls and the buttons, so it is always in view. Each lists its free parameters (`keys`), what its score judges (`parts`: `shape`, `relief`, `colour`), the score to pass (`pass`, 85 → 90) and how far targets vary (`vary`, `always`); `vague` levels give hints that name the parameter but not the direction until it is close. The levels: W; W, T; W, D, T; the whole shape with the coiling direction (targets always varied, vague hints); the relief (`ribN`, `ribH`, `cordN`, `cordH`, `spineN`, `spineH`) of an ornamented shell whose shape is given; its shape and relief together (vague hints; bivalves left out, since their W of hundreds is beyond the compact slider); the colour (`patternPreset`, `patternSize`, `patternT`, `patternNoise`, `patternAmount`, and the colours `patternBase`, `patternPigment`, set with two colour pickers) of a given shape; and everything at once (all the shape, relief and colour keys; vague hints). Every other parameter is set to the target's value.
- **Targets** (`makeTarget`) are the shape presets, the ornamented presets for the relief levels, a shape preset with a pattern preset for the colour level, and an ornamented preset with a pattern preset for the last level; variants nudge the free parameters by the level's `vary`. Colour targets use the pattern kinds in `CHALLENGE_PATTERNS`, which leaves out the ones with global control (*Oliva*, *Conus*): their look depends on the balance kept by the hormone, so a varied target can lose its triangles. Colour targets are always variants and take one of six pairs of shell colours (`SHELL_COLOURS`) other than the kind's own; their settings and colours are drawn again until the kind's own pattern scores below 75 (`OWN_PATTERN_MAX`), so choosing the right kind is never enough. The player starts away from the target (`startShell` puts each free parameter on the other side of its range; relief starts smooth; the colour level starts from another kind of pattern).
- **Score.** `masks` builds the shell at its normalised size, projects it along the three axes and fills the triangles into a 128 × 128 grid. `silhouettes` then centres each mask on its centre of mass, scales it by its own radius of gyration (so an extra tiny whorl at the apex does not rescale the whole outline) and blurs it a little (so a small shift of the outline is a small difference). `overlap` is the mean soft intersection over union (sum of minima over sum of maxima); the side and top views are also compared mirrored, because a shell and its mirror image look alike. `scoreFromOverlap` maps the overlap to 0–100 with ((overlap − 0.76)/0.24)^0.45, calibrated on real shells so that the score agrees with the eye: variants with every shape parameter a little off score about 93 (80–99), and different shells score 0, except pairs that do look alike (snail-like Trochus and Peringia, Planorbis and Nautilus: below 60). When the level also frees the relief, the guess's outline is drawn with the target's relief, so a difference of relief is counted once, by the relief score. A wrong coiling direction multiplies the score by 0.8. Relief barely changes an outline, so the relief level uses `reliefScore` instead: for each kind of relief present in either shell, the nearness of its number times that of its height. The colour levels use `colourScore`: the mean nearness of the four pattern settings and of the two colours (`colourDistance`, in RGB). Nearness is 1 − (d/2.5)² of the distance d in each parameter's own scale (`SCALE`): a difference the eye barely sees costs almost nothing, a large one a lot. The colour score is kept whole only for the right kind of pattern (a third otherwise). `levelScore` takes the lowest score of the level's `parts`, so none can be skipped.
- **Hints** (`bestHint`) report the free parameter furthest from the target in its own scale (`SCALE`, W logarithmic), with its direction (`up`, `down`, `flip`, `change`; for colours `lighter`, `darker` or `hue`). A wrong kind of pattern always comes first, and the height of ribs, cords or spines is never hinted while there are none (their count comes first). A hint based on silhouettes alone would fail when several parameters are wrong, because setting one right can make the outlines less alike. Tolerances are about half a slider step, so a right answer can always be set exactly; `tests/challenge.test.mjs` plays every level by following the hints with slider steps and checks that it always passes.

The target is a second mesh in the shell group (`targetSolid`, `targetInner`, with the materials of the player's shell; in the colour level, copies of them whose map is the target's own pattern, simulated on the main thread with `simulatePattern` at 1024 × 512, the same seed as the player's, and coloured with `colorize` from pigment.js), built by `targetBuild` at the current mesh quality, with its own coiling axis (`targetAxis`, on the material of the player's axis). While the window is open, the render loop calls `renderChallengeSplit`, which draws the scene twice with the scissor test: one half with only the target (and its axis, if the axis is shown) visible and the other with only the player's shell (and its axis), side by side or one above the other on a portrait view, and with the same camera, so the orbit controls turn both together. Each half has its own ground: before drawing the target, the ground is moved to the target's lowest point (`lowestPoint` in views.js, measured again only when the geometry or the orientation changes), so the target's shadow does not follow the player's shell. On a light background (lightness above 0.6) both halves are drawn on a cooler, darker backdrop (`#cfd8de`), because the cream shell hardly stands out on the cream paper; the user's background is put back after each frame. Opening the challenge saves the user's shell (`saveState` in undo.js) and pauses the page address and the undo history (`pauseAddress` in state.js); the keyboard shortcuts are off while it is open; closing it brings everything back with `loadState`, which is not an undo step. The highest level passed is kept in `localStorage` (`coiling-shells.challenge`). `restartFrom` plays again from a level and forgets the progress from there on: *Start again from level 1* (`#chReset`, always shown, and `chRestart`, shown once the last level is passed) removes the key (`storage.remove`); the button in the corner of each block (`[data-block]`) goes back to the first level of that block and lowers the stored level to the one before it. The note under the shape levels gives the pass score of the current level (`ch.how` with `passScore`). Passing a level fills `#chCompare`: a table of the level's free parameters with the target's value and the player's, formatted as their controls show them (`valueCell`), and, in the levels that judge the shape, `drawMorphoOn` with `marks` draws both shells on the W–D plane (the target a ring, the player a dot, with an HTML legend `.ch-legend` of the same marks; the W axis fits them and the group names are not links). After three failed checks in a round (`fails`), `#chSolve` appears; it opens `#chConfirm`, a small modal `<dialog>` in the app's style (a `form method="dialog"` whose `returnValue` is `ok` or `cancel`), and on `ok` `showSolution` puts the target's values of the level's free parameters on the player's shell and pattern, and fills the comparison with the last attempt (`lastTry`; the column and the legend say so). A round whose solution was shown is not stored as passed. It goes away with the result as soon as the player changes something (`hideResult`), and is redrawn on a change of language.

## Undo

Every change goes through `writeHash`, which also calls `noteChange`. A step is closed 450 ms after the last change: `commitStep` compares a JSON snapshot of the shape, the ornament, the render mode, the pattern and the look (`readLook`: colours, resolution, bands, axis) with the last committed one and, if it differs, pushes the old one onto `undoStack` (at most 50 steps). `undo` closes any step in progress, pops the previous snapshot and restores it through the same controls a user would move (`restoreSnapshot`); the pattern is recomputed only if it changed, and `applyLook` touches only the parts of the look that differ. The camera and the display orientation are not steps.

## Export

Everything happens in a dialog (`#exportDlg`) in the browser, with no server.

- **What is exported follows what is shown.** `colourShown()` is false in *Lines* mode: then the PDF leaves out the pigmentation page and Meinhardt's equations, and the GLB contains only the lines. The 3MF in colour is the exception: it is a model of the shell to print, not of the view, so it keeps the pattern in *Lines* mode too. `withExportAxis` shows or hides the coiling axis according to `#exAxis` while the image, the plate or the PDF are rendered.
- **Image formats and names.** Every image (current view, plate, space–time record) goes through `downloadImage` with the format chosen in its own card: PNG or JPEG with `toBlob`, or as TIFF with `encodeTIFF` (`js/export/imagefile.js`: RGB, 8 bits, Deflate with horizontal predictor, strips of about 256 KB, 300 dpi). The optional name typed in `#exName` replaces the preset name in the PDF title and the 3D files, and `slugify` turns it into the file name.
- **Image of the current view** (`renderViewImage`). The size is either the screen view multiplied (×1, ×2, ×4), a fixed size (`FIXED_SIZES`: 16:9, 16:10, 21:9, 4:3, 1:1 and phone formats, or the device screen) or a custom one, always within 8192 px. `fitFrame` keeps the whole region seen on screen: a wider image keeps the vertical field of view, a taller one widens it to keep the horizontal one. The image is drawn in tiles of up to 2048 px with `camera.setViewOffset` and assembled on a 2D canvas, so it never depends on how large a drawing buffer the browser grants; line widths are scaled with the image through `LineMaterial.resolution`. Each tile is copied in the same task as its render, so `preserveDrawingBuffer` is not needed.
- **Plate of standard views** (`renderPlate`). Six views (apertural, dorsal, apical, umbilical, profile and 3/4) with an `OrthographicCamera`. Each view is framed by projecting the vertices onto the camera plane. In the apical and umbilical views the `up` vector puts the aperture at the bottom. At a fixed size, `plateLayout` (`js/export/imagefile.js`) picks the grid (3 × 2, 2 × 3, 6 × 1 or 1 × 6) that gives the largest views and centres it. During rendering the ground is hidden and the key light is moved to the upper left of the viewer; everything is restored afterwards.
- **PDF** (`js/ui/pdf.js`, `exportPDF`). It receives the app through a context object built in `js/ui/export-dialog.js` (`pdfContext`) and loads jsPDF only when a sheet is made. The background (`#exPdfBg`) is white, the current colour behind the shell images only, or the current colour on the whole sheet; `pdfPalette` then switches text, rules, graphs and equations to light ink on dark colours. Page 1: a line describing the ornament in words, if any (`ornamentSummary`), plate, parameters (with the ornament values), derived values, morphospace (drawn off-screen with the sheet palette) and a link with the current hash. Then, optionally (`#exGrid`, when the shell is not shown as lines and has lines to draw), a page with the six views as the grid of lines only (`renderLinesPlate`: the surface hidden, hidden lines removed if they are in the 3D view). Next, if a pattern is shown: space–time record with labelled axes and the profile moment marked, two pigmented views, the margin profile and the constants. Optional equations page (`#exEq`): the parts of `formulaParts(view)`, the shape on one page and the pigmentation on another, each part with its name and a bar beside its general form and its current values, are typeset by MathJax with SVG output inside a separate iframe (the page uses CHTML output, which cannot be rasterised) and converted to PNG at about 300 dpi. The standard PDF fonts only cover Latin-1, so `pdfSafe` replaces arrows, dashes and Greek letters.
- **3D printing** (`js/export/export3d.js`). `buildPrintMesh` rebuilds the shell at print resolution (at most 160 segments per whorl and 900 rows in total, 96 around the aperture) and turns it into a closed solid:
  - the inner wall is offset inwards along the normal, with the thickness capped at 45 % of the smallest radius of each ring (the tube is solid near the apex);
  - rings close the aperture and the apex;
  - at the end rings the wall is offset within the plane of the ring (Newell normal), so the lip of the aperture and the cap at the apex are flat;
  - because the tube widens, the inner wall is clipped against the planes of the ends within 60° of each end (only there: those planes contain the axis and cut through the other whorls);
  - faces are consistently oriented by construction, and the global orientation is chosen from the sign of the volume;
  - finally the mesh is rescaled so its largest dimension is exactly the requested size (with very thick walls on strongly curved valves the inner wall can protrude by up to 0.6 %).
  - with spines, the size of the largest one (the youngest, next to the aperture: height and base diameter, from `buildShell`'s `spine`) is returned in millimetres; the export window warns when its base is under max(2 mm, 2 × wall) or its height exceeds 2.5 times its base.

  Coordinates are in millimetres, with z = coiling axis (apex up) and the base at z = 0. The 3MF writer is a minimal hand-written ZIP, compressed with `CompressionStream('deflate-raw')` when available. Raup's whorls overlap one another; slicers merge overlapping volumes.
- **Line models for printing** (`buildWireMesh`). The line drawing (the growth and spiral lines, from `lineIndices`, or a sparse mesh, from `sparseMeshEdges`: every few rows and columns of a finer grid and one diagonal per cell, so its lines follow the surface, with as many rows per whorl as make the cells about square, `squareRowsPerTurn`, but no more than keep the finer grid within 200 000 vertices for both valves, `sparseMeshRows`; `sparsePrintMesh` measures the cells on a probe of at most one whorl and builds it, so that tight coils with many whorls get longer cells instead of millions of triangles) of the whole grown shell becomes tubes of a chosen diameter. Points at the same place are welded (the seam); segments that continue one another, turning less than 45°, are chained into one tube; points closer than the radius are merged along each tube, so near the apex the tubes fuse into a solid tip; each tube carries its frame along it (parallel transport), closed lines spread the twist along the loop, and open ones get flat caps. Every tube is a closed, outward solid; crossing tubes overlap and slicers merge them.
- **Colour in the 3MF** (`js/export/print-colour.js`, `printColours`). `buildPrintMesh` and `buildWireMesh` return, for every vertex, the vertex of the surface or the point of the drawing it comes from (`source`, and `inside` for the inner wall), so the colour is read from the shell they were built from: the pigment record at its texture coordinates (bilinear, u repeated around the aperture, as `patternTex`), or the shell colour, multiplied in linear light by the growth bands (the vertex colours of `buildShell`); the inner wall takes the inside colour of the 3D view (`insideColour`: the colour mixed 55 % of the way to white in linear light, as `THREE.Color.lerp`). The colours are read again whenever a new pattern is painted (`patternPainted`), so the 3MF never takes the record of a computation still running. For filaments (`two`) each colour is replaced by the nearer of the two colours of the pattern, and the inner wall takes the shell colour, so only two colours appear. The line models can instead take the colour of the lines (`#lineColor`, `drawing`), not offered for the solid. `to3MF` writes them as an `m:colorgroup` of the Materials and Properties extension: per vertex (`p1`, `p2`, `p3`) in full colour, or per triangle (`p1`, the colour of most of its vertices) for filaments. The preview (`js/ui/print-preview.js`, its own small renderer with orbit controls) shows the same colours, per triangle on non-indexed geometry.
- **GLB** (`GLTFExporter`). Exports the surface with its material (colour, bands or pattern texture) as double-sided. Vertex colours are included only when used, because in glTF they always multiply the texture. In *Lines* and *Both* modes the lines are added as `LineSegments`.
- **Space–time record.** The record in time with the proportions of its panel (`recordImage`: the pattern canvas resampled so that each whorl is as tall as the last whorl on the shell, at most 1024 columns and 4096 rows), in the chosen image format; the *Save pattern* button of the pigment tab shares the same format choice.

## Tests

```bash
npm ci          # optional: lint tools and local copies of the CDN libraries
npm test        # node --test, Node.js ≥ 20
npm run lint      # ESLint, Prettier and tsc (type check)
npm run typecheck # only the type check
npm run coverage  # node tests with coverage (at least 98 % of lines and 90 % of branches; without
                  # the fits of tests/inverse.test.mjs, about ten minutes when instrumented, and inverse.js)
npm run format    # Prettier rewrites the JavaScript in place
npm run test:visual # Playwright: Chromium, Firefox and WebKit (npx playwright install first)
npm run mutation    # Stryker on the pure modules (about 20 minutes)
```

| File | What it checks |
|---|---|
| `tests/raup.test.mjs` | Grid sizes and index ranges; normalisation to the requested size; mirror valve; dextral/sinistral symmetry; dextral shells coil clockwise seen from the apex; with T = 0 every whorl is centred on one plane; arc-length u coordinate; **whorls touch exactly at D = 1/W for any S** (measured on the mesh), overlap below and separate above, and with T > 0 are apart at D = 1/W; growth animation |
| `tests/presets.test.mjs` | Shape presets: valid parameters and finite shells; *Nautilus* and the ammonite are planispiral (T = 0) with overlapping whorls, the ammonite close to the contact curve; real coiling directions (*Physa* sinistral) and a mirrored bivalve; W of *Nautilus* and of the clam within the values measured by Contreras-Figueroa and Aragón (2023) |
| `tests/provenance.test.mjs` | Every value of every preset (shape, ornament, pattern and model defaults) has a source in `provenance.js`, measured and published values with a reference and what was taken from it; [PRESETS.md](PRESETS.md), written from them by `npm run presets`, is up to date |
| `tests/inverse.test.mjs` | The inverse problem (`js/model/inverse.js`) on shells of known parameters built by `raup.js`. Point clouds, reduced to the surface a scanner sees: W, D, T, S and the coiling direction within 1 % (also a tower of 18 whorls); with 1 % noise and a broken apex within 3–5 % (but S on the tower, poorly determined on tall spires); with ribs and cords within 3–10 %; a resample started from the full fit gives the same shell. Axial sections in any position, orientation and scale: within 1 %; with 0.5 % noise and a cut 3 % away from the axis, or with only the last two whorls, within 2–3 %; the part of a whorl inside the one before is left out of the section |
| `tests/validation.test.mjs` | Validation of the shape model ([VALIDATION.md](VALIDATION.md)): W, D, T and S measured on the axial section of the mesh equal the input; the twelve coiled specimens of Contreras-Figueroa & Aragón (2023, Table 1), converted to Raup's parameters (W = e^{2πb}, T = z/d, D and S from the axial section of their surface, computed numerically), fall in the region of their group at their T, but for *Nautilus* and two Cretaceous ammonites with W > 2.25; Raup's ellipse reproduces the axial section of their cephalopods (< 3 %) and bivalves (< 12 %), and turned in its plane those of the gastropods (< 21 %) and bivalves (< 3.5 %), about half as far on average; the *Nautilus* preset has the W, D, T and S measured on a 3D scan of *Nautilus pompilius* (`tools/validation/results.json`) and the W of the *Nautilus* measured by Contreras-Figueroa & Aragón |
| `tests/meinhardt.test.mjs` | Seeded generator; every pattern preset forms a pattern with values in [0, 1]; same seed, same pattern; `extinct` and `uniform` diagnoses; bands are stable in time while flames oscillate; the default constants of each model form a pattern, and those of the activator–substrate model draw travelling waves; in the *Oliva* preset the wave fronts never die out and new ones keep appearing, and without the hormone the same constants form no pattern; in the *Conus* preset most of the margin is pigmented with white gaps that open and close, and without the hormone it forms no such pattern; with the gradient the *Nautilus* preset draws 1.5–2.2 times as many stripes on the outer side of the last whorl as on the inner side, about the same number without it, and G = 0 gives exactly the result without the parameter; the time step keeps diffusion and the linear decays stable, and halving it keeps the pigmented fraction, the lines per row and per column of every preset within 10 % |
| `tests/morphospace.test.mjs` | Contact curve; each shape preset lies in the region of its group, but for *Nautilus*, the ammonite and *Planorbis*, which are checked to lie outside; the gastropod and ammonoid regions are those of the published measurements; freely coiled forms lie outside; regions point to existing presets and state their range of T |
| `tests/export3d.test.mjs` | Every preset and extreme parameters (W 1.01 and 10⁴, D 0.9, T 10, S 0.5 and 2, N 0.25 and 20, mirror valve; walls 0.4 and 6 mm; sizes 30 and 250 mm), every kind of ornament and every ornamented preset give closed, consistently oriented, outward-facing solids of the exact size with the base at z = 0; the line drawing and the mesh as tubes (plain, mirror valve, ribs, cords and spines; two sizes and thicknesses) give closed, outward solids of the exact size, one tube per line; the mesh rows per whorl keep the cells about square, and the vertex limit of the fine grid (`sparseMeshRows`) leaves every preset alone and bounds tight coils (D 0.9, N 20, 3 to 24 cells); the sparse mesh edges, each once and inside the grid, also with an incomplete band at the apex; STL structure; 3MF package (ZIP entries, units, vertex and triangle counts); colours: every vertex knows its source, pattern sampling oriented (v from the apex, u around), exact bilinear values and base on ties for two filaments, `insideColour` equal to `THREE.Color.lerp` towards white, the 3MF colour group per vertex or per triangle (majority colour) |
| `tests/challenge.test.mjs` | Silhouettes of the normalised shell; the score is 100 for the same shell, high for near matches and low across groups; the relief level scores relief, not outline; the colour levels score the kind, settings and colours, and the last level needs all three; every level starts away from its target; following the hints with slider steps always passes every level; targets are real shells or modest variants |
| `tests/ornament.test.mjs` | Bumps (width, asymmetry), cones and growth factor; no relief when every term is off; spines only at their positions, in symmetric rows and in bands of several rows; nodules only at crossings; keel at its position; buckling: minimum load at n*, first whole mode, unstable band, threshold and amplitude; ornamented presets use complete shapes inside the morphospace |
| `tests/imagefile.test.mjs` | TIFF round trip (decoded with zlib, predictor undone) for several sizes and strips; compression of a flat background; reframing at wider and taller aspect ratios; layout of the plate in landscape, portrait and strip formats; file names from free text; fixed sizes within the limit |
| `tests/cdn.test.mjs` | Every library loaded from jsDelivr (in `index.html` and `js/`) is loaded at a single version, equal to its exact version in the `devDependencies` of `package.json` |
| `tests/browser.test.mjs` | Drives the whole interface in headless Chrome over the DevTools protocol (see its header). With `node_modules` installed, requests to jsDelivr are answered from the local copies (CDP `Fetch` domain) and web fonts are answered empty, and the test checks that nothing went to the network | With `axe-core` installed it audits the accessibility of the guide, the tabs, the shell creator and the dialogs and fails on any serious or critical problem. Every command to Chrome has a time limit, the tour reports its stages (`console.info('stage …')`), and a watchdog ends the process after nine minutes, so a hang fails with the stage where it happened instead of blocking CI
| `tests/aperture.test.mjs` | The orientation of the aperture: with its three values at 0 the shell is Raup's, vertex for vertex; the turn turns the last ring by the given angle, in one plane through the axis; Γ turns the radial diameter by Γ about the axis-parallel line (outer lip behind when Γ < 0) and Δ leans the axial diameter by Δ (the part near the apex ahead when Δ > 0); a turned and inclined aperture is a plane curve; such apertures give closed, outward printable solids; Raup's aperture and the presets never fold, the garden snail folds when inclined too far, and the limits stop just before; the inclinations of the presets that have them are those of Noshita et al. (2012) in `tools/morphospace/data/` |
| `tests/patterns.test.mjs` | Measures of a pattern (`pattern-metrics.js`) on records of known shape: bands (width, wavelength, no motion), a travelling wave (speed, switch-ons), a grid of white squares, a margin pigmented all along and a blank one; the engine with the constants, cells and time step of Meinhardt's `OLIVA.BAS` gives the measures of his program (written again in `tools/patterns/oliva-bas.mjs`) within 5–8 % over four seeds |
| `tests/properties.test.mjs` | Properties checked on random inputs with fast-check (fixed seed, `FC_SEED` to change it): every shell is a finite mesh of the requested size with valid indices; a sinistral shell is the mirror image of the dextral one; the faces point out of the tube for either coiling direction and both valves; the unrolled surface has the length of the spiral of centres over the perimeter of the aperture; regions and contact curve; ornament profiles within their height, and the relief drawn with about six segments across each rib, cord and spine; buckling (critical waves, first mode, unstable band); the seeded generator and the stable time step; patterns finite and normalised for any constants; eigenvectors, linear solves, quantiles and Nelder–Mead; the half-plane of the inverse problem; axial sections; printable solids closed, outward and of the requested size; image framing, plate layout and safe file names |
| `tests/visual/app.spec.mjs` | Playwright, in Chromium (with scroll bars that take room), Firefox and WebKit (`npm run test:visual`, `config/playwright.config.mjs`): the morphospace chart, the *Oliva* record, the Theory window and the whole window compared with reference images (`tests/visual/screenshots/<platform>/`, made on macOS); and, on a computer, a large screen and a phone, the title and the tab buttons stay in place when the tab changes, in both languages. CI runs only the tests without reference images |
| `tests/i18n.test.mjs` | Translation helpers (language, fallbacks, function strings) and `applyStatic`; English and Spanish have the same keys; every key and element id used in the HTML, `main.js` and the modules of `js/ui/` exists; no control characters in the strings |

The tests run on every push and pull request through GitHub Actions (`.github/workflows/tests.yml`): one job runs the linter, the type check and the coverage thresholds, another runs the tests on Node 20, 22 and 24 after `npm ci --ignore-scripts`, with the browser test as a separate step, outside `node --test`, so that its error lines reach the run as annotations; a third runs the Playwright tests without reference images in Chromium, Firefox and WebKit.

**Lighthouse.** On the published site (2026-12-03, Lighthouse 13.6, first visit): accessibility, best practices and SEO 100 on a computer and on a simulated phone; performance 96 on a computer and 65 on the phone (largest contentful paint 5.5 s, total blocking time 520 ms). Most of the start-up time on the phone (2.1 of 3.0 s of JavaScript) is the welcome guide, which builds its own ornamented shell on the first visit; the rest is Three.js and MathJax, loaded whole from the CDN. Run with `npx lighthouse@13.6.0 <address>`; it is not in CI, as its performance score varies from run to run and accessibility is already audited by the browser test.

**Mutation testing.** `npm run mutation` (Stryker, `config/stryker.config.mjs`) changes the pure modules in small ways and checks that some test fails for each change; the report goes to `other/mutation/`. Every test file runs again for each change with the code instrumented, so it uses only the fast tests (and `PROPERTIES_QUICK=1` leaves out the two slow properties) and mutates the modules they test: `raup.js`, `ornament.js`, `mechanics.js`, `morphospace.js`, `numeric.js` and `imagefile.js`. It is not in CI. On 2026-12-03 it killed 71 % of the mutants (`mechanics.js` 92 %, `numeric.js` 76 %, `imagefile.js` 75 %, `morphospace.js` 73 %, `ornament.js` 70 %, `raup.js` 66 %). Most survivors change what no test measures on purpose: the shading and colour of the growth bands, the drawing of the lines, the colours and label positions of the chart, TIFF tags the app does not read, and the inner steps of Nelder–Mead, which converges either way.

**Code style.** ESLint (`config/eslint.config.js`, passed with `-c`: the recommended rules, browser, worker and Node globals) and Prettier (the `prettier` field of `package.json`: single quotes, lines of 140 characters) cover the JavaScript; the `lint` and `format` scripts give Prettier only the `.js` and `.mjs` files, so the other files are left alone. Editors find the Prettier settings on their own, but the ESLint and TypeScript settings only if pointed to `config/`. **Types.** `config/jsconfig.json` makes TypeScript check the JavaScript as it is (`checkJs`, no build): JSDoc types describe the data (`ShellShape`, `ShellParams` and `Shell` in raup.js; `OrnamentParams`, `ApertureGeometry`, `Crests` and `Ornament` in ornament.js; `PatternParams` in pigment.js; the `state` object in state.js), Three.js is checked against `@types/three` at the same version, and `js/globals.d.ts` declares the libraries loaded with `<script>` (MathJax, jsPDF). Strict mode is off, and `$`/`qsa` (util.js) return loosely typed elements, so the check is about the data rather than about each DOM control.

**Accessibility.** Text meets WCAG AA contrast (4.5:1) in both themes; every control has an accessible name; dialogs are native `<dialog>` elements; the Theory text can be scrolled with the keyboard; with *reduce motion* in the system settings, transitions and camera animations are instantaneous (`motion()` in views.js). The browser test audits this with axe-core.

The commit that formatted the code is listed in `.git-blame-ignore-revs`, so `git blame` skips it (GitHub reads that file automatically; locally, `git config blame.ignoreRevsFile .git-blame-ignore-revs`).

## Running locally

ES modules do not load from `file://`, so serve the folder:

```bash
python3 -m http.server 8000   # or: npm run serve
# open http://localhost:8000
```

## Deployment

GitHub Pages serves the `main` branch of this repository at https://albertogonzalezcasarrubios.github.io/coiling-shells/. All paths are relative, so the app also works from any subfolder. The previous address (`aplicaciones-varias/shells-morphology/`) redirects here and keeps the shared shell in the hash.

The icon is linked as `favicon.svg?v=N`; if the drawing changes, increase the number so browsers do not keep the old one in their cache.

## Third-party licences

Three.js (MIT), MathJax (Apache-2.0) and jsPDF (MIT) are loaded from a CDN and keep their own licences.
