# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [semantic versioning](https://semver.org/).

## [Unreleased]

### Added
- 3D printing: besides the solid with a wall, *Model* can export the growth and spiral lines (with the numbers set in *Appearance*) or a mesh of triangles as tubes of a chosen thickness, in STL or 3MF: a wire sculpture of the shell. Lines that continue one another become a single tube, crossing tubes overlap and near the apex they fuse into a solid tip. The mesh can be much sparser than in the 3D view, with 24, 16, 12 (the default), 8, 6, 4 or 3 cells around the aperture and as many rows per whorl as make the cells about square (on tight coils with many whorls, fewer, so that the model stays printable); its lines follow the surface over a finer grid. A preview in the export window shows the model to print on the print bed; it turns slowly and can be turned by dragging.
- 3D printing: the 3MF can carry colour (*Colour*), written as a colour group of the 3MF Materials and Properties extension: *full colour*, blended as in the 3D view (the pigment pattern, or the shell colour with its growth bands), or *for filaments*, one colour per triangle (the shell colour, or the base or pigment colour of the pattern), so that a slicer can give each colour a filament; the line models can also take the colour of the lines in *Appearance*. The STL stays one colour, and the preview shows the colours as the 3MF stores them. The printing tips explain how to print them.
- *Mesh opacity* in *Appearance*.
- [VALIDATION.md](VALIDATION.md), Section 3: four figures of the method, drawn from two real scans (*Dactylioceras commune* and *Trochus niloticus*, both CC0) with the measurement itself (`tools/validation/method-figures.mjs`): the points with the fitted spiral motion and the points left out, all points in one half-plane with Raup's ellipse, the sectors and resamples of the bootstrap, W from the venter, and the scan beside Raup's shell built with its measured values. They replace the figure of four axial sections.
- The margin profile of the advanced pigment controls has a slider for the moment of growth it shows, from the apex (0 %) to the aperture (100 %), linked to the slider of the profile on the 3D view; clicking or dragging on the space–time record still works.

### Changed
- The space–time record opens as the *Unrolled shell*, which fits without scrolling; *In time* is one click away. The line that marks the moment of the margin profile, and choosing that moment by clicking or dragging on the record, are no longer limited to the advanced controls.
- The *Lines* and *Both* modes draw the mesh itself by default: the triangles the surface is made of, as the program computes them. The growth and spiral lines, which are only some of its rows and columns, are now an option in *Appearance* (*Show growth and spiral lines*), alone or on top of the mesh, with their number, width and opacity under it. Both choices travel in the address, and the GLB follows them.
- PDF sheet: a new choice, *Line drawing in the PDF*, says how the shell is drawn wherever the sheet has lines (the plate in *Lines* and *Both* modes and the optional page of the six views): growth and spiral lines (the default, since in the small views of a sheet the mesh of medium or high resolution fills them in), the mesh at low, medium or high resolution, or as in the 3D view.
- Both sliders of the margin profile are labelled (*Moment of growth shown*, apex 0 % to aperture 100 %), and the note under the profile and the Theory window mention them. The Theory window names the *View* menu, formerly *Charts*.
- The *Activities* menu has a play icon instead of a star.
- The button that hides the side panel shows an arrow pointing to a bar while the panel is open, and turns into three lines, with a short animation, while it is hidden.
- The *Source* link at the foot of the side panel carries the GitHub mark.
- README: the molecules of Meinhardt's models are said to be not known with certainty, rather than not identified in any mollusc.
- With ribs or cords, the line sliders now work: every crest keeps its line, and asking for more lines than crests adds lines evenly spaced between them (the nearest multiple of the crests); before, the number asked for was ignored.

### Fixed
- The preview of the plate in the export window is drawn at the size it is shown, in the pixels of the screen, and again when the window changes size: before it was a small image enlarged, blurred and pixelated on high-density screens.
- Growth and spiral lines are evenly spaced whatever their number: the mesh is now a multiple of the lines drawn. Before, a number that did not divide the rows or columns of the mesh left uneven gaps, and at low resolution no more than 24 spiral lines were drawn.
- Continuous integration: the browser install of the browser tests is cut after 4 minutes and tried again, up to three times, instead of hanging until the job's time limit.

## [1.7.0] - 2026-12-14

### Added
- *Create your own shell* says what each step represents: in the shape, ornament and colour steps, a short box explains that part of the shell (growth at the edge of the aperture and Raup's four parameters, how ribs and cords form, the pigment as a record of the edge in Meinhardt's models), with a link that opens its page of the Theory window.
- Passing a level of the challenge sets the player's values next to the target's, and in the levels that judge the shape draws both shells on the W–D plane of Raup's morphospace, since somewhat different values can give very similar shells. A legend names the marks of the chart.
- After three failed checks in a challenge level, *Show the solution* appears: after a confirmation in the app's own style, it puts the target's values on the player's shell and compares the last attempt with them; the level does not count as passed.

### Changed
- *Create your own shell* and the challenge have moved from the top of the sidebar to a new *Activities* menu in the toolbar, each with a line on what it is for: they are shortcuts to the app, and the sidebar now starts with the tabs of the models.
- The last step of *Create your own shell* offers the PDF sheet first, then the 3D model with colour (GLB), the file for 3D printing (STL) and an image of the view, each with a line on what it holds; a card marks the kind of file and *Download* saves it. The wallpaper for the screen is no longer the main option (it is the image, and every size stays in the export window).
- The *What it represents* boxes have a soft border and background in the theme colour instead of a coloured left edge, and their texts have been revised.

### Fixed
- On changing to a tab much shorter than the screen, the tab buttons could jump, because the height given to the short tab fell short (the height of the content was read as at least that of the view), and with *reduce motion* the new height only arrived through a transition that did not end; the height is now exact and applies at once.

## [1.6.0] - 2026-12-09

### Changed
- In the *Help* menu, *Theory* comes before *Controls*.
- The Theory window is shorter to read: the pages of Raup, Meinhardt and the ornament explain each model in words, and a new *Equations* page holds every formula with what each term means; each page links to its section there.
- The theory pages of Raup and Meinhardt have been rewritten to be easier to read.
- The *Equations* page explains every term of every equation in its own list, and *Where the equations come from* covers all of them (shape, mirror valve, aperture orientation, relief, cords and pigment): whether each comes from the literature, is adapted from it or is the app's own. In the gradient along the margin, the position of a cell is u = x/n, with n the number of cells, as in the note on symbols.
- In Spanish, the opening of the shell is now *abertura*, the usual term in malacology, instead of *apertura*.
- The garden snail and *Planorbis* presets have Raup's aperture again, as before 1.5.0: with the inclinations measured on *Helix pomatia* and *Planorbarius corneus* they looked less like the real shells (the whorl of *Planorbis* was flattened into a wedge). *Turritella*, *Physa*, *Epitonium* and *Cancellaria* keep theirs ([PRESETS.md](PRESETS.md)).

### Fixed
- When the values of a pattern form none (the activator dies out or the margin stays uniform), the notice was only shown under the space–time record, far down the pigment tab, so the shell just looked blank; it is now also shown at the top of the 3D view.
- In the challenge, with the coiling axis shown, the target showed the axis of the player's shell, which moved as the player changed it; the target now has its own axis.
- The 3D view no longer draws while the Theory or Controls window is open: drawing under their blurred backdrop made some browsers flicker.

## [1.5.0] - 2026-12-04

### Added
- *Aperture orientation* in the Shape tab: the aperture turned in its own plane (α) and inclined out of the plane through the axis by the horizontal and vertical inclinations of Noshita, Asami and Ubukata (2012), Γ and Δ, as in real shells; optional, with the three at 0 the shell is Raup's. The gastropod presets (garden snail, *Turritella*, *Planorbis*, *Physa*) and the *Epitonium*, *Cancellaria* and *Cerithium* ornament presets take the inclinations they measured on the same species or genus ([PRESETS.md](PRESETS.md)); *Trochus* and *Astraea* keep Raup's aperture, because their measured inclinations part the whorls of these presets. The sliders cover the range of the 390 shells measured and stop where the surface would fold over itself or whorls that touch would come apart (`apertureBreaks` in `raup.js`); the turn reaches ±0.8 rad, which with S from 0.5 to 2 covers every orientation of the ellipse. The turn is dimmed, and its note says why, while S = 1: a turned circle is the same circle. They are in the address, the undo history, the equations and the PDF sheet. Turned in its plane, Raup's ellipse comes about twice as close to the axial sections of the gastropods and bivalves measured by Contreras-Figueroa and Aragón (2023) ([VALIDATION.md](VALIDATION.md), Section 2).
- Measures of the pigmentation patterns (`js/model/pattern-metrics.js`): pigmented share, lines per row and their width, switch-ons, spectral wavelength, speed of the fronts and white regions. With them, the app's engine is compared with Meinhardt's own program for *Oliva porphyria* (`OLIVA.BAS`, written again in `tools/patterns/oliva-bas.mjs`), which it matches within the spread between seeds, and the presets are checked for convergence in the time step and in the size of the cells (`npm run patterns`; [VALIDATION.md](VALIDATION.md), Section 6).
- Validation on 3D scans of real shells ([VALIDATION.md](VALIDATION.md), Section 3, and `tools/validation/`): 21 scans from museum and teaching collections, W, D, T and S measured from the spiral motion of the surface and its axial section, with bootstrap intervals, two independent halves, a second method for W and the distance between Raup's shell and the scan; the method is tested on shells built by the model (`tests/inverse.test.mjs`).
- [PRESETS.md](PRESETS.md): where every value of every preset comes from (measured, published, a trait of the real shell, or chosen by eye), written from `js/model/provenance.js` by `npm run presets`; a test fails if a preset sets a value without a source.
- The inverse problem as a pure module, `js/model/inverse.js`: W, D, T and S measured on a cloud of points with normals (a 3D scan) or on the outlines of an axial section traced in any position, orientation and units (a cut shell, a CT slice, a drawing), with gradient-free fits. Its expected error on sections, with tracing noise, a cut beside the axis or missing first whorls, is measured by `tools/validation/section-error.mjs` and given in [VALIDATION.md](VALIDATION.md), Section 4.
- Property-based tests (`tests/properties.test.mjs`, fast-check): statements that must hold for any valid input, checked on many random ones with a fixed seed: every shell is a finite mesh of the requested size whose faces point out of the tube; the unrolled surface has the proportions of the spiral and the aperture; every printable solid is closed and outward; patterns are finite and normalised for any constants; the numerical tools, the buckling model, the ornament profiles and the image framing behave as stated.
- Mutation testing of the pure modules with Stryker (`npm run mutation`, not in CI: it takes about 20 minutes).
- Tests in Chromium, Firefox and WebKit with Playwright (`npm run test:visual`): comparisons of parts of the interface with reference images (macOS only), and checks that the title and the tab buttons stay in place when the tab changes, which also run in CI.
- PDF sheet: an optional page with the six views as the grid of lines only (spiral and growth lines), next to the solid shell.

### Changed
- The equations, in the panel and the PDF, are grouped in parts (Raup's model, mirror valve, aperture orientation, ornament; reaction–diffusion, sources, gradient), each with its name and a bar beside its general form and its current values. In the PDF the shape and the pigmentation equations each have a page, with more room between parts.
- The figure of axial sections in [VALIDATION.md](VALIDATION.md), Section 3: each section with the apex up and its own proportions (the tall *Terebra* in a column of its own instead of squeezed against the edge), the whorls cut at the axis, the parameters under each panel and one legend for all; `tools/validation/measure.mjs` keeps the data of each section for it.
- The screenshots of the README and of the manual are taken again from this version; the manual describes the aperture orientation, the equations by parts and the grid page of the PDF, and the example report of the README is the nautilus with its pattern, in five pages.
- [ROADMAP.md](ROADMAP.md) and the limitations of [VALIDATION.md](VALIDATION.md) and of the README say what the aperture orientation already does.
- The knob of the sliders is light (white, or light grey in the dark theme) with a fine edge, so it stands out from the filled part of the track.
- The *Nautilus* shape preset takes W, D, T and S from a 3D scan of *Nautilus pompilius* PRI 70573 (W 3.2 → 3.05, D 0.02 → 0, S 0.85 → 0.71): a closed umbilicus and a slightly narrower whorl.
- The gastropod and ammonoid regions of the morphospace are drawn from published measurements: the region holding 95 % of 359 living gastropods (Noshita et al. 2012) and of 177 Devonian to Jurassic ammonoids (Walton & Korn 2017), from a kernel density estimate (`tools/morphospace/`, `npm run regions`; [VALIDATION.md](VALIDATION.md), Section 5). The ammonoid region no longer claims to include nautiloids. The bivalve region remains approximate.

### Fixed
- The title of the side panel no longer wraps differently on changing tab: a short tab without a scroll bar used to widen the panel (the scroll bar now always has its room), and the Spanish title, a pixel too long, broke in three lines with the bar and in two without it (it is now slightly smaller, in two lines).
- The Shape, Ornament and Pigment buttons no longer jump when the tab changes: with the panel scrolled down, a shorter tab used to scroll it back up. The panel now keeps its scroll, and a shorter tab gets the height it needs.
- The language buttons of the welcome guide: on opening, the guide focused its first button, whose focus ring showed as a line beside the green pill; the guide now takes the focus itself, and the ring of those buttons is drawn inside them. The sliding pills are sized to fractions of a pixel, so they cover the whole button.
- A link that changes only the aperture orientation (`#aw=…`) no longer shows the garden snail as the selected preset.

## [1.4.0] - 2026-12-02

### Added
- Validation of the shape model ([VALIDATION.md](VALIDATION.md) and `tests/validation.test.mjs`): W, D, T and S measured on the generated mesh equal Raup's parameters it was built with, and twelve fossil shells measured by Contreras-Figueroa & Aragón (2023) fall in the morphospace region of their group, with Raup's aperture reproducing the axial section of the cephalopods to within 2.3 %.
- [ROADMAP.md](ROADMAP.md): ideas for future work that anyone can pick up.
- Tests of the geometry and of the integration: whorls apart at D = 1/W when T > 0, dextral shells clockwise seen from the apex, planispiral shells centred on one plane, the shape presets, the stability of the time step and patterns that keep their statistics with half the step, and the presets against the expansion rates measured by Contreras-Figueroa and Aragón (2023).
- Contreras-Figueroa and Aragón (2023) in the references, the About pages (a later model with a tilting aperture and a method to measure its parameters on photographs) and the roadmap.
- Spines in several rows, with the number of rows and the gap between them, for bands of spines or whole spiny valves.
- Challenge: *Start again from level 1* is always at hand, and each block has a button to play it again from its first level.
- User manual in PDF, in English, for students and the general public: every part of the app step by step, with screenshots, tips and a glossary (`docs/manual/`). `npm run manual` rebuilds it, screenshots included, from the app itself.
- *Oliva porphyria* and *Conus marmoreus* pattern presets, with the global control of Meinhardt and Klingler (1987): a hormone made by the active cells counts the travelling waves, and when few are left the active cells switch to a steady activation and send out backward waves on many lines at once. In *Oliva* (activator–inhibitor, with the constants of Meinhardt's own program `OLIVA.BAS`: no basal production, so the cells are excitable) the hormone makes the inhibitor vanish quickly, and the lines branch into tent-shaped triangles, small ones mixed with large ones and with stretches of dense parallel lines. In *Conus* (activator–substrate) it raises the production of substrate, and the cells between branches stay pigmented: white triangles on a dark net. Neither is used in the challenge.
- *Gradient along the margin* (G) in the advanced pattern controls, after Meinhardt's *The Algorithmic Beauty of Sea Shells* (2009, ch. 4): the cells on the outer side of the whorl run up to 1 + G times faster. The *Nautilus* preset now follows Meinhardt's simulation (Fig. 4.2): the activator–substrate model with strong saturation and G = 1, so, as on the real shell, the outer side has about twice as many stripes and the extra ones merge or end towards the inside. It is in the equations, the PDF sheet and the address (`pgr`).

### Changed
- While a slider is dragged with the mouse its knob shows the halo of the keyboard focus, and a lighter one under the pointer.
- *About* is now *Theory* (*Teoría*), in the *Help* menu, since it holds the explanations of the models; the credits are its last page.
- Three lines at the start of the toolbar hide or show only the side panel with the sliders, so the 3D view takes the whole width while the toolbar and the views stay.
- Smoother interface: in every group of buttons (render mode, views, orientation, language, tabs and the other selectors) a pill slides under the active button, like the segmented controls of iOS and macOS. The active view and the orientation are now highlighted in the accent colour, as the render mode, and the view goes back to none when the shell is turned by hand. Menus, the equation, the charts and notices appear with a short fade, and the controls over the 3D view look like slightly raised glass (translucent, with a light top edge and a soft shadow). The drop-down lists are raised fields with their own chevron; in Chrome and Edge the list itself is a rounded panel with the groups of presets and the current one ticked (`appearance: base-select`; other browsers keep their own list). The sliders have an oval knob of solid accent colour, like the pill of the render mode, which widens a little under the pointer and while dragged, and the number boxes and parameter cards answer to the pointer and to focus.
- Viewer toolbar reorganised in one row: the render mode (*Lines*, *Solid*, *Both*) is highlighted, with the active mode in the accent colour and an icon for each; *Equation*, *Axes* and the graphs are in a *View* menu, *Guide*, *Controls* and *About* in a *Help* menu (the controls now have a window of their own, apart from the About pages), and *Fullscreen* and *Hide info* are icons on the right. The equation opens just below the toolbar, as a translucent panel over the 3D view, so the shell no longer moves when it is shown or hidden.
- The clam preset uses W = 100 instead of 1000, as measured on real bivalves by Contreras-Figueroa and Aragón (2023): the valve is a little more inflated and its umbo shows more. The cockle and *Pitar* ornament presets share its shape.
- Documentation: the contact curve is stated precisely (whorls touch at D = 1/W, overlap below it and separate above it, for T = 0); a note on the symbols shared by Raup's and Meinhardt's models; the source of each pattern equation (Meinhardt 2009, Meinhardt & Klingler 1987, and how the hormone model relates to eq. 9 of Fowler et al. 1992); the limits of the time step. In the equation of the source density the margin cells are counted as i = 1…n instead of x = 1…N, which was also the number of whorls.
- *Create your own shell* starts from the garden snail the app opens with; *Use the shell of the main view* brings in the shell you were looking at, and closing the window without changing anything gives it back.
- About pages: *Conus marmoreus* follows the model of Meinhardt and Klingler (1987), and the text now explains that Meinhardt (2009) later proposed a separate extinguishing reaction for it; *Nautilus* and *Oliva* follow the book; *Naticarius* notes that Meinhardt later proposed two coupled systems for rows of spots. Saturation reaches 50 on a logarithmic scale, global control 0.2 and pattern size goes down to 0.2.
- *Global control* is now the hormone of Meinhardt and Klingler in both models; in the activator–substrate model it replaces a simplified version that raised the basal production. The theory page, the equations and the PDF sheet show it. The growth time slider reaches 60000, saturation 4, and the production of inhibitor or substrate goes down to 0.0001.
- Smoother patterns: the margin is turned into the texture with a Gaussian of 0.6 cells instead of straight lines between cells, and the record has 4096 rows instead of 2048 (when the graphics card allows it), so fronts are no longer drawn as staircases on the last whorls.
- The app is now called *Coiling Shells: Form and Colour* (in Spanish, *Conchas en espiral: forma y color*), like its repository and address; version 1.3.0 was published as *Theoretical Shells: Form and Colour*.
- Tidier repository: `ARCHITECTURE.md`, `CHANGELOG.md` and `LICENSE-CONTENT.md` are now in `docs/`, the ESLint and TypeScript settings in `config/`, and the Prettier settings in `package.json`.

### Fixed
- The 3D view no longer flickers while it is resized (for example while the side panel folds away): the shell is drawn again straight after each resize, before the page is painted, instead of on the next frame.
- The browser test no longer fails now and then on slower machines: undo waits for the address to settle before going one step further, the accessibility audit checks the colours once the transitions have ended, and the test says which shell the exports start from.
- The render mode chosen by the user is kept: changing the relief, opening the Ornament or Pigment tab, undoing, or coming back from the challenge or the shell creator no longer switches *Lines* to *Solid* (which showed the pattern's colours). Only choosing a pattern switches *Lines* to *Solid*, since colour cannot be seen in lines, and a notice over the 3D view says so and offers *Back to lines*; in *Lines* mode with a pattern, the Pigment tab offers *Show as solid*.
- A shape preset keeps the orientation chosen by the user; planispiral shells are only turned face-on while the user has not chosen one.
- After *Create your own shell* had been opened, the challenge showed no sliders: the creator hid every step panel on the page, including the challenge's, which uses the same class.
- The challenge said that 90 % passes every level; it now gives the score of the current level (85 % in the first one).
- The space–time record in time, its PDF version and the gallery thumbnails squeezed the whole growth into a fixed box, so long records such as *Oliva* looked flattened into horizontal streaks. Each whorl is now as tall as the last whorl on the shell: the record scrolls and opens on the aperture, the PDF draws it narrower when it is tall, the saved pattern image has the same proportions, and the thumbnails show the last part of the growth.
- With a long panel in the sidebar (for example the pigment tab with a pattern), the whole page could scroll and push the app up: the hidden labels for screen readers hung from the page instead of from the sidebar.
- Challenge: the target's shadow no longer moves when the player's shell changes; each shell stands on its own ground.
- Challenge: on the light theme the shells are drawn on a cooler, darker backdrop, so the cream shell stands out.

## [1.3.0] - 2026-11-11

### Added
- *Challenge: match the shell*: a game for learning what each parameter does. The target shell (a real one with its name hidden, or a variant) and the player's shell side by side in 3D, turning together; *Check* gives the likeness and a hint, and from 90 % the level is passed and the shell revealed. Eight levels in three blocks (each in its own box), harder step by step; the controls are grouped by category as in the sidebar. Shape: W; W and T; W, D and T; the whole shape (targets further from the real shells, hints that name the parameter but not the direction). Ornament: the relief with the shape given; shape and relief together. Colour: the pattern (its kind, settings and two colours, with colour pickers) on a given shape; and everything at once. The score needed rises from 85 % to 90 %; a level that judges several things scores the one furthest off. The likeness compares the outlines from the front, the side and above, centred, scaled and slightly blurred so that shells that look alike score high, the relief itself in the relief levels, and the pattern settings and colours in the colour levels. The user's own shell, the page address and the undo history are left untouched. The highest level passed is remembered; after the last one, *Start again* forgets it. The welcome guide has a sixth step about the challenge.

### Changed
- The height, width, asymmetry and position of ribs, cords and spines, and the width and position of the keel, only show when the shell has that relief (in the ornament tab, the shell creator and the challenge); so do the nodules box and the second row of spines.
- The ornament page of the About window is rewritten to be clearer: a sketch of the kinds of ornament, the terms explained (suture, periphery, shoulder), a table of which control does what, the formula after the explanation in words, and the mechanical model of the cords explained with the same names as its panel. Two details are corrected: the change with growth is limited between 0 and 2, and positive values make the relief appear late.
- Accessibility: secondary text meets WCAG AA contrast (4.5:1) in both themes, the format selector of the pattern has a label, the About text can be scrolled with the keyboard, and *reduce motion* in the system settings makes transitions and camera animations instantaneous.
- The stylesheet is split by area (`base`, `sidebar`, `viewer`, `dialogs`), loaded in cascade order; the computed style of every element is unchanged.
- Development: type check of the JavaScript with TypeScript and JSDoc (`npm run typecheck`), with the JSDoc corrected where it no longer described the code; coverage with thresholds (`npm run coverage`), both in CI; new tests for the line drawing with relief, the translation helpers and the 3MF without compression; the browser test covers the advanced controls, the mechanical model, the morphospace chart, the growth animation and every export, audits accessibility with axe-core, and can no longer hang.

## [1.2.0] - 2026-11-10

### Added
- The page address also stores the look: line, shell and background colours (once chosen), mesh resolution, growth bands and axis, so a shared link opens with the same appearance.
- Undo includes the look: a change of colour, palette, resolution, bands or axis is a step like any other.
- Spines on bivalves. Spines used to be left out of the first whorl, so a bivalve, with a single whorl, could never have them; now they start after the first whorls or, if that comes earlier, where the shell reaches 20 % of its final size. Coiled shells are unchanged. New example: the spiny venus *Pitar lupanaria*.
- *Naticarius* pattern preset: spots in spiral rows. A medium-range inhibitor keeps the activator peaks apart, as in the bands, and outlives the activator, as in the flames, so each peak switches on and off in place.
- The 3D printing section warns, only when the shell has spines, if the largest ones would be too thin or slender to print well at the chosen size and wall.

### Changed
- The pattern follows a dragged slider: a new simulation starts as soon as the previous one ends, with the latest values, instead of waiting until the slider is released.
- The *Save pattern* button of the pigment tab offers PNG, JPG or TIFF, the same choice as in the export window.
- Secondary sections of the sidebar fold: the pigment colours and, in the ornament tab, ribs, cords, spines, keel and change with growth, which now have equal rank. The ornament sections the shell has open by themselves when an example is loaded, and the rest stay folded.
- The sidebar's scrollbar is thin, in the theme colours, and only visible while the pointer is over the panel.

- jsPDF updated from 2.5.1 to 4.2.1. Version 2.5.1 has published security advisories; the app was not exposed to them in practice, because it only writes its own images and text into the PDF, but the update removes them.
- Development: ESLint and Prettier (`npm run lint`, also in CI); the code is formatted with Prettier. The browser test serves Three.js, MathJax and jsPDF from local copies installed with `npm ci` at the same versions as the CDN, so it no longer depends on the CDN, and a test keeps those versions equal.

### Fixed
- Since the code was organised in folders (1.1.0) the pattern worker was looked for in the wrong folder: patterns were computed on the main thread, which froze the interface for a moment on every change, and the thumbnails of the pattern gallery stayed blank. The browser test now checks both.

## [1.1.0] - 2026-11-09

### Added
- Welcome guide on the first visit: an interactive 3D snail generated by the model, with a reticulate relief and spines added and its parts labelled (apex, spire, suture, body whorl, aperture, coiling axis, rib, cord and spine), and a five-step tutorial whose last step presents the shell creator. The *Guide* button opens it again and `?guide` in the address always shows it; it does not open by itself from shared links.
- Language selector in the guide.
- *Create your own shell*: a window that walks through five steps (shape, ornament, colour, look and export) with simplified controls and plain-language names for Raup's parameters, around a live 3D view. It is the app itself, not a copy: its 3D canvas moves into the window and every control acts on the same state, so undo, the page address and all the exports work as usual. The colour step offers solid colour, the pattern presets and the oblique waves of the activator–substrate model, with the simple sliders of the pigment tab and a button for another variant. The last step names the shell and downloads a wallpaper the size of the screen or the PDF sheet, or opens the export window.
- Image export in JPG and TIFF as well as PNG, for the current view, the plate of views and the space–time record.
- Fixed image sizes for the current view (16:9 Full HD, QHD and 4K, 16:10, 21:9, 4:3, 1:1, phone screens, the device's own screen, or a custom size), useful as wallpapers. The framing adapts to the new proportions so the shell is never cut.
- The plate of standard views can be exported at the same sizes; the six views are arranged in the grid (3 × 2, 2 × 3, 6 × 1 or 1 × 6) that makes them largest in the chosen format.
- A name of your own for the shell, used as the title of the PDF sheet and as the name of the downloaded files.
- PDF background: white, the shell images on the current colour, or the whole sheet in the current colour.
- *Peringia ulvae* shape preset.
- Undo: the arrow button in the toolbar, or Ctrl+Z / ⌘Z, goes back one step (shape, ornament, render mode and pattern; quick successive changes such as dragging a slider make one step).
- *Remove ornament* and *Remove colour* buttons.
- *Controls* page in the About window, with the mouse, touch and keyboard controls, which no longer take space over the 3D view.
- *Ornament* tab: a relief added to Raup's surface along the normal of the aperture, growing with the shell. Axial ribs (number, height, width and an asymmetry for varices), spiral cords, nodules where they cross, a keel, spines in one or two rows, and a change of strength with growth. Its examples load the shape of a real shell together with its relief: *Epitonium clathrus*, *Turritella*, *Calliostoma*, *Cancellaria*, *Cerithium*, the sun shell *Astraea*, a ribbed and a spiny ammonite, and a cockle; shells that Raup's model cannot draw, such as *Murex* with its siphonal canal, are left out. The relief appears in the equation, the 3D files and the PDF sheet, which describes it in words under the title and lists its values with the parameters.
- With ornament, the line drawing follows the relief, like a scientific illustration: growth lines on the crests of the ribs, spiral lines on the crests of the cords and keel, and each spine outlined as a cone.
- Mechanical model of the spiral cords, after Moulton, Goriely and Chirat: the mantle edge as an elastic rod on an elastic foundation, which buckles when it grows faster than the margin. An interactive panel draws the buckling load against the number of waves and the buckled margin, and grows the predicted cords on the shell. A new About page, *Ornament · mechanics*, explains the descriptive and the mechanical models with their references.
- Orientation of the shell in the viewer: coiling axis vertical (orbit around it, as before), horizontal (planispiral shells such as *Nautilus* and ammonites seen face-on, chosen automatically by their presets) or free rotation, turning the shell by hand in any direction. It only changes the presentation: the plate of views, the GLB, STL and 3MF files keep the model frame, while the image of the current view shows what is on screen.

### Fixed
- The PNG export at four times the screen resolution was cropped on high-density screens, because the browser granted a smaller drawing buffer than requested. Images of the current view are now drawn in tiles, so their size no longer depends on the drawing buffer.

### Changed
- The code is organised in folders by role: `js/model/` (the science, pure and tested), `js/export/` (file formats), `js/ui/` (one module per part of the interface, connected by `main.js`), `js/i18n/` (interface strings, About pages and formulas in separate files) and `js/workers/`. `main.js` went from about 3 800 to 600 lines. Nothing changes for the user.
- A test drives the whole interface in headless Chrome (guide, tabs, modes, orientations, equations, undo, shell creator, About pages and exports) and fails on any error in the page; `npm run test:fast` skips it.
- The ornament tab sits between the shape and pigment tabs, and has simple controls (number and height of ribs, cords and spines) and advanced ones (widths, asymmetry, positions, keel, change with growth and the mechanical model). Spines are drawn whole: never across the lip of the aperture, where they would open it into a funnel, nor on the first whorls.
- *Appearance* (colours, background, resolution, lines, axis) moved from the shape tab to a menu in the viewer toolbar, because it affects every tab.
- The app remembers the visitor's choice of language (it still opens in English the first time).
- *Trochus* preset: lower expansion rate (W = 1.45), more whorls (9) and a flatter aperture, for the many-whorled, straight-sided cone of real top shells.
- *Physa* preset: lower expansion rate (W = 2.6) and whorls coiled tightly around the axis (D = 0), with a short pointed spire over a large body whorl.
- *Nautilus* pattern preset: faster reactions, stronger saturation and weaker coupling between cells give about ten broad, wavy flame stripes per whorl instead of three thin lines.
- Changing to the activator–substrate model now loads an excitable set of constants that draws travelling waves (oblique lines and V shapes).

### Removed
- *Oliva porphyria* pattern preset. The simplified global control of the app gives oblique lines and V shapes but not the dense network of triangles of a real *Oliva*, so the preset did not look like the species. The model remains available in the advanced controls, and the explanations now say what it can and cannot reproduce.

## [1.0.0] - 2026-11-06

First release in its own repository. The app was previously published as `shells-morphology/` in [aplicaciones-varias](https://github.com/AlbertoGonzalezCasarrubios/aplicaciones-varias); that address now redirects here.

### Shape
- Raup's coiling model with W, D, T, S, N and dextral or sinistral coiling, with the equation shown in general form and with the current values.
- Mirror valve for equivalve bivalves, and presets for gastropods, cephalopods and a bivalve.
- Line, solid and combined render modes; the six standard views of malacology; growth animation.

### Morphospace
- Interactive W–D morphospace with the contact curve D = 1/W and the approximate regions of the main groups, drawn as a section of Raup's W–D–T cube at the current T.
- Group names load a typical shell of each group; the W axis can span 1–10 or 1–10⁴.

### Colour
- Meinhardt's activator–inhibitor and activator–substrate models, with global control and cell insertion.
- Presets for *Nautilus*, *Cepaea nemoralis* and *Oliva porphyria*; simple and advanced controls.
- Space–time record in time or unrolled with the true proportions of the shell; margin profile of the activator and the inhibitor or substrate.
- Pattern cells spaced by arc length along elliptical apertures.

### Export
- PNG of the current view, plate of standard views, PDF sheet with optional equations, closed solids for 3D printing (STL, 3MF) and a coloured 3D model (GLB).

### Project
- English and Spanish interface, explanations and documentation.
- Automated test suite (`npm test`) with continuous integration.
- Licences: MIT for the code and CC BY 4.0 for texts and images.

[Unreleased]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/compare/v1.7.0...HEAD
[1.7.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.7.0
[1.6.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.6.0
[1.5.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.5.0
[1.4.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.4.0
[1.3.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.3.0
[1.2.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.2.0
[1.1.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.1.0
[1.0.0]: https://github.com/AlbertoGonzalezCasarrubios/coiling-shells/releases/tag/v1.0.0
