# Validation

How well the app's shells correspond to Raup's model and to measured shells. The checks of Sections 1 and 2 are automated tests in [`tests/validation.test.mjs`](../tests/validation.test.mjs), run on every push; Section 3 is run with `npm run validation` on scans that are downloaded separately, and its method is tested on every push in [`tests/inverse.test.mjs`](../tests/inverse.test.mjs). Section 4 gives the expected error of measuring a shell on an axial section, Section 5 draws the regions of the morphospace from published measurements, and Section 6 measures the pigmentation patterns and compares the app's engine with Meinhardt's own program. Section 7 lists what all this does not show.

## 1. The parameters are Raup's

Raup (1966) defined his parameters on the axial section of a shell: W is the factor by which the generating curve grows in one whorl, D the distance of its inner edge from the axis over that of its outer edge, T the descent of its centre along the axis per unit of radial growth, and S its axial over its radial extent.

The test builds shells, sections them along the axis and measures these four quantities on the mesh, as a palaeontologist would on a sectioned shell: the aperture (the last ring) and the ring one whorl before it. For every coiled shape preset and for two further shapes with uncommon values (W = 1.4, D = 0.25, T = 5, S = 0.7, sinistral; W = 6, D = 0.5, T = 0.4, S = 1.8), the measured values equal the input values to within 1 part in 10⁴ (1 in 10³ for T and S). The parameters shown on the sliders are therefore Raup's parameters, not merely parameters of a similar model.

## 2. Measured shells

Contreras-Figueroa & Aragón (2023, Table 1) measured the parameters of their own shell model on photographs of fifteen fossil specimens of gastropods, cephalopods and bivalves. Their model differs from Raup's: it sweeps an ellipse (semi-axes a and 1) in the plane normal to the spiral e^{bt}(d sin t, d cos t, z), tilted by an angle φ, and adds a second rotation ψ for valve-like shells. Two of their parameters convert exactly into Raup's:

- **W = e^{2πb}**, since their spiral grows by e^{2πb} in one whorl;
- **T = z/d**, the height over the radius of their spiral of centres, which is Raup's definition.

D and S have no exact counterpart, because their aperture is not in the axial plane. They are read on the axial section of their surface, computed numerically, as Raup's are; where the section crosses the axis it is cut there, as in Raup's model. ψ is left out. Of the fifteen specimens, the orthocone *Baculites* (W → ∞) and the two limpets (*Scelidotoma*, *Crepidula*), measured by the authors as valves, are left out.

| Specimen | Group | W | T | D | S | Error of Raup's ellipse |
|---|---|---|---|---|---|---|
| *Asperiscala pacis* | gastropod | 1.33 | 8.21 | 0.13 | 1.17 | 3.9 % |
| *Acteon sullivanae* | gastropod | 1.51 | 6.32 | 0.09 | 1.82 | 31.8 % |
| *Lirularia pedroana* | gastropod | 1.79 | 2.50 | 0.01 | 1.00 | 15.2 % |
| *Brachysphingus mammilatus* | gastropod | 1.74 | 3.85 | 0.18 | 1.93 | 23.3 % |
| *Biplica obliqua* | gastropod | 1.93 | 3.54 | 0.25 | 1.96 | 26.1 % |
| *Oregoniceras siskiyouense* | ammonoid | 2.38 | 0 | 0.27 | 0.71 | 0.2 % |
| *Nautilus* aff. *N. cookanum* | nautiloid | 3.13 | 0 | 0.08 | 1.14 | 2.3 % |
| *Cleoniceras susukii* | ammonoid | 2.29 | 0 | 0.16 | 0.41 | 0.0 % |
| *Shasticrioceras patricki* | ammonoid | 1.89 | 0 | 0.31 | 0.62 | 0.1 % |
| *Cucullaea morani* | bivalve | 102 | 0 | 0.13 | 1.25 | 8.8 % |
| *Glycymerita banosensis* | bivalve | 92 | 0 | 0.11 | 1.14 | 2.4 % |
| *Indogrammatodon vancouverensis* | bivalve | 155 | 0 | 0.10 | 1.53 | 11.6 % |

The last column is the error of Raup's aperture: the largest distance between the axial section of the measured shell and the ellipse of Raup's model with the same extents, relative to the size of the aperture (0 % means that they coincide; lower is better).

**Results.**

- **Morphospace.** Nine of the twelve specimens fall in the region of their group in the app's W–D morphospace, at their own T (the regions of `js/model/morphospace.js`; gastropods and ammonoids overlap in W–D and are told apart by T). The *Nautilus* and two Cretaceous ammonites lie beyond the ammonoid region, which is drawn from Palaeozoic to Jurassic ammonoids (Section 5).
- **Presets.** The *Nautilus* preset (W = 3.05, measured on a 3D scan in Section 3) agrees with the measured *Nautilus* (W = 3.13) to within 3 %, and the clam preset (W = 100) lies within the range of the measured bivalves (W = 92–155). The converted D and S of this *Nautilus* (0.08 and 1.14) differ from those measured in 3D on *Nautilus pompilius* (≤ 0 and 0.71): the conversion reads them on a section of a different model of the aperture, and the specimen is a fossil of another species measured on photographs. Where every other preset value comes from is listed in [PRESETS.md](PRESETS.md).
- **Cephalopods.** Raup's elliptical aperture reproduces the measured planispiral shells almost exactly: their axial sections differ from it by 2.3 % at most.
- **Bivalves.** The sections differ by 2–12 %, because their aperture is tilted (φ up to 0.19).
- **Gastropods.** The sections of four of the five gastropods differ by 15–32 %. In their model the aperture is perpendicular to the spiral and tilted by φ (up to 0.30), so in a tall spire it cuts the axial plane obliquely, while Raup's aperture lies in that plane, with its axes parallel and perpendicular to the coiling axis. This is a known limit of Raup's model, which assumes that the aperture lies in a plane containing the axis (see the *What the model leaves out* section of the Theory pages), rather than an error of the app: the overall form (W and T) is reproduced exactly, the outline of the aperture only approximately.
- **An aperture turned in its plane.** The app can turn Raup's ellipse in its own plane (*Aperture orientation*, the turn α; optional, 0 in Raup's model). With the best turn for each specimen, searched every half degree, the sections of the gastropods differ by 2–21 % instead of 4–32 % (*Brachysphingus* 6 % instead of 23 %), and those of the bivalves by 2–3.4 % instead of 2–12 %; on average the distance is about halved. The best turns are 9–43° (modulo the swap of the two axes); the cephalopods (φ = 0) need none. What remains, 19–21 % for *Acteon* and *Biplica*, is an outline that is not an ellipse. `tests/validation.test.mjs` checks this. The two inclinations of that panel, Γ and Δ (Noshita et al. 2012), also change the section, but they are not fitted here: these specimens were measured with the tilt of Contreras-Figueroa and Aragón's model, which has no exact counterpart in Γ and Δ.

## 3. Shells measured in 3D

Section 2 relies on measurements made by others, on photographs, and on a conversion between two models. Here Raup's parameters are measured directly on 3D models of real shells, and Raup's shell built from them is compared with the scan.

### Data

Twenty-one 3D models from museum and teaching collections, published on Sketchfab under CC0, CC BY or (one) CC BY-NC-SA licences: nautiloids, ammonites, planispiral, trochiform, high-spired and sinistral gastropods, and bivalves, modern and fossil. [`tools/validation/meshes.json`](../tools/validation/meshes.json) lists them with their specimen numbers; `download.mjs` fetches them and records the licence, the author and the SHA-256 of each file, so anyone can check that they measure the same files. The meshes themselves are not in the repository. Most pages do not say how the model was made (photogrammetry or surface scanning, presumably); one is a micro-CT scan.

### Method

[`tools/validation/measure.mjs`](../tools/validation/measure.mjs), with no dependencies beyond the app's own code:

1. **Preparing the mesh.** The connected pieces of each scene are separated; boxes (calibration cubes) and small fragments are dropped, and every remaining piece is measured as one shell (one scene holds three shells of *Umbonium*). Bivalves scanned with both valves are cut into two along the plane that crosses the least surface.
2. **Axis, apex and W.** A shell that grows logarithmically is unchanged by a spiral similarity, a turn about the axis combined with a scaling about the apex, so its surface normals are perpendicular to the velocity field v(x) = c × x + c̄ + γx of that motion. Fitting (c, c̄, γ) to the normals of 6 000 points sampled on the surface is a linear eigenvalue problem (Hofer et al. 2005, extending Pottmann & Randrup 1998 from helical to spiral surfaces). It is reweighted with Tukey's biweight so that ribs, broken lips, the inside of the body chamber and similar parts are left out, and started from several motions, keeping the one that explains most points. The axis is c, the apex the fixed point of the motion and W = e^{2πγ/|c|}.
3. **D, S and T.** Every point is taken to one half-plane through the axis by undoing its turn and its scaling, so that all the whorls fall on one family of curves, each W times the previous one. Raup's generating ellipse is fitted to that family together with small corrections to the axis and the apex (robust loss, Nelder–Mead), and D, S and T are read from it as in Section 1.
4. **Uncertainty.** 95 % intervals by a bootstrap over 24 sectors of azimuth (40 resamples; neighbouring points are not independent, sectors are), with the same estimator as the whole shell. Each shell is also measured on two independent halves (alternate sectors).
5. **A second method for W.** On planispiral shells W is measured again on the outline of the shell in its median plane, the venter, which is a logarithmic spiral: positions rather than normals.
6. **Raup's shell against the scan.** Raup's shell is built by the app's `buildShell` with the measured W, D, T, S, coiling direction and number of whorls, aligned with the scan by a similarity (rotation, translation and scale, since the scans have no common units; a search over the turn about the axis, then ICP with Horn's closed-form step; Besl & McKay 1992, Horn 1987), and the distances between the two surfaces are measured relative to the diagonal of the shell's bounding box.

![How a scan is measured, on a scan of Dactylioceras commune and one of Trochus niloticus: the scan, the points with the fitted spiral motion, all points in one half-plane with Raup's ellipse, and the distance to Raup's shell](images/validation-method.png)

*How a scan is measured (steps 2, 3 and 6), on two scans: Dactylioceras commune PRI 76785, planispiral, and Trochus niloticus, ffish.asia, trochospiral (both CC0). a, e: the scan, drawn as a dense sample of its surface. b, f: the 6 000 points sampled on it; blue, the points that follow the fitted spiral motion; orange, those Tukey's weights leave out; black dot, the apex; dashed, the axis; arrows, the velocity of the motion, tangent to the surface. c, g: every point taken to one half-plane through the axis by undoing its turn and its scaling, with the whorls of Raup's ellipse fitted to them (red), each W times the previous one. d, h: distance from each point of the scan to Raup's shell built with the measured values and aligned on the scan, relative to the size of the shell. The figures of this section are drawn by [`tools/validation/method-figures.mjs`](../tools/validation/method-figures.mjs), which runs the measurement with the seeds of `measure.mjs`, so every value drawn is the one in the table.*

![The 24 sectors of azimuth in two halves, and the values of W of the 40 resamples, for both scans](images/validation-uncertainty.png)

*Uncertainty (step 4). a, c: the 24 sectors of azimuth, seen along the axis; blue and orange, the two halves measured independently. b, d: W of the 40 resamples of sectors (blue), their 95 % interval, and W of the whole shell (red) and of each half (orange).*

![The venter of Dactylioceras in its median plane with the logarithmic spiral fitted to it, and ln r against the angle](images/validation-venter.png)

*W from the venter (step 5), Dactylioceras commune PRI 76785. a: points of the scan within 1 % of its size of the median plane (grey), the outermost point in each of 180 angles about the fitted centre (blue) and the logarithmic spiral fitted to them over the last whorl (red). b: the same outermost points as ln r against the angle along the last whorl; the slope of the line gives W = 1.50, against 1.55 from the surface motion. The first angles, next to the aperture, lie off the line.*

**Checked on shells of known parameters.** [`tests/inverse.test.mjs`](../tests/inverse.test.mjs) builds shells with `raup.js`, keeps only the surface a scanner sees from outside and measures them on every push: W, D, T, S and the coiling direction come back within 1 %; with noise of 1 % of the size and the first whorls broken off, within 3–5 %; with ribs and spiral cords, within 3–10 %. Ribs were the hardest case: with the usual cut of Tukey's biweight (4.685) they lowered W by up to 15 %, which a tighter cut (3) removes.

**When a measurement is not determined.** After a first run over all the scans, one rule was fixed for every shell: a measurement is reported as *not determined* when the 95 % interval of W spans more than a factor 1.5, or when the surface does not follow a spiral motion (median angle between the normals and the motion above 0.3 rad). Shells cut through their median plane hold half of each generating curve, so only W is measured on them.

### Results

| Specimen | Group | W (95 % interval) | D | T | S | Coiling | W from the venter | Model–scan distance (RMS) | In its region |
|---|---|---|---|---|---|---|---|---|---|
| *Nautilus pompilius*, PRI 70573 | nautiloids | 3.05 (2.71–3.21) | ≤ 0 (-0.17) | 0.02 (0.00–0.04) | 0.71 (0.68–0.74) | – | 2.99 | 2.6 % | – |
| *Nautilus pompilius*, RISD Nature Lab | nautiloids | not determined: W 3.25 (2.94–5.36) ||||||||
| *Nautilus*, Sedgwick Museum EduF466b | nautiloids | 2.53 (2.52–3.61) | – | – | – | – | – | – | – |
| *Nautilus*, D'Arcy Thompson Zoology Museum, Dundee (half section) | nautiloids | not determined: W 1.09 (1.01–1.64) ||||||||
| *Dactylioceras commune*, PRI 76785 | ammonoids | 1.55 (1.42–1.63) | 0.31 (0.28–0.40) | 0.06 (0.04–0.09) | 0.72 (0.69–0.83) | – | 1.50 | 0.8 % | yes |
| *Asteroceras obtusum*, PRI 43873 | ammonoids | 1.90 (1.45–2.16) | 0.30 (-0.01–0.32) | 0.02 (0.00–0.16) | 0.77 (0.60–0.80) | – | 1.74 | 1.7 % | yes |
| *Biomphalaria pfeifferi*, NHM London | gastropods | 2.03 (1.92–2.22) | 0.19 (0.17–0.22) | 0.00 (0.00–0.24) | 0.95 (0.88–1.15) | – | 2.40 | 2.0 % | yes |
| *Architectonica*, RISD Nature Lab | gastropods | 1.42 (1.34–1.46) | 0.17 (0.13–0.26) | 1.36 (1.29–1.63) | 0.71 (0.66–0.80) | dextral | – | 1.9 % | yes |
| *Bulinus globosus*, NHM London | gastropods | 1.71 (1.65–1.76) | 0.08 (0.03–0.12) | 4.19 (3.70–4.46) | 2.11 (2.03–2.24) | sinistral | – | 1.6 % | yes |
| *Helix pomatia*, private collection (Peter Nox) | gastropods | 1.82 (1.76–1.88) | ≤ 0 (-0.49) | 4.49 (3.97–4.73) | 0.95 (0.94–0.98) | dextral | – | 4.0 % | no |
| *Turritella saemanni*, MNHN Luxembourg EP25401 | gastropods | not measured: the fossil is embedded in a block of rock: its surface cannot be separated ||||||||
| *Turritella*, ENSG Nancy (longitudinal section) | gastropods | 1.11 (1.09–1.15) | 0.18 (0.06–0.25) | 12.28 (10.82–12.45) | 2.17 (2.03–2.45) | dextral | – | 1.2 % | no |
| *Terebra*, RISD Nature Lab 220.12 | gastropods | 1.25 (1.23–1.28) | 0.07 (0.01–0.17) | 9.56 (9.33–10.02) | 2.82 (2.61–3.04) | dextral | – | 1.1 % | yes |
| *Rhinoclavis vertagus*, private collection (Peter Nox) | gastropods | 1.11 (1.05–1.26) | 0.38 (-0.36–0.67) | 6.24 (5.24–9.03) | 8.17 (7.44–10.00) | dextral | – | 1.4 % | no |
| *Batillaria zonalis*, ffish.asia | gastropods | 1.20 (1.09–1.25) | 0.23 (-0.36–0.60) | 10.21 (8.29–12.99) | 4.90 (4.01–8.79) | dextral | – | 1.3 % | yes |
| *Trochus niloticus*, ffish.asia | gastropods | 1.42 (1.35–1.48) | 0.06 (-0.06–0.17) | 3.17 (2.50–3.49) | 0.54 (0.51–0.70) | dextral | – | 1.9 % | yes |
| *Umbonium giganteum* (shell 1), ffish.asia | gastropods | 1.61 (1.54–1.69) | ≤ 0 (-0.40) | 2.96 (1.76–3.28) | 0.55 (0.53–0.71) | dextral | – | 2.8 % | yes |
| *Umbonium giganteum* (shell 2), ffish.asia | gastropods | 1.61 (1.54–1.69) | ≤ 0 (-0.50) | 3.84 (3.34–3.92) | 0.52 (0.51–0.55) | dextral | – | 4.1 % | no |
| *Umbonium giganteum* (shell 3), ffish.asia | gastropods | 1.70 (1.62–1.78) | ≤ 0 (-0.47) | 3.07 (2.52–3.28) | 0.55 (0.51–0.58) | dextral | – | 3.7 % | no |
| *Glycymeris americana*, PRI 76898 | bivalves | not determined: W 1.14 (1.03–2.10) ||||||||
| *Mercenaria mercenaria* (valve 1), ffish.asia | bivalves | not determined: W 1.21 (1.05–6.67) ||||||||
| *Mercenaria mercenaria* (valve 2), ffish.asia | bivalves | not determined: W 1.03 (1.01–4.85) ||||||||
| *cockle (Cardiidae)* (valve 1), RISD Nature Lab | bivalves | not determined: W 1.73 (1.10–2.95) ||||||||
| *cockle (Cardiidae)* (valve 2), RISD Nature Lab | bivalves | not determined: W 1.26 (1.04–6.55) ||||||||
| *Clinocardium nuttallii* (valve 1), Rosario Beach Marine Laboratory | bivalves | not determined: W 63.50 (25.49–120.61) ||||||||
| *Clinocardium nuttallii* (valve 2), Rosario Beach Marine Laboratory | bivalves | not determined: W 63.83 (1.83–178.34) ||||||||

*D ≤ 0*: the fitted section reaches across the axis (Raup's model draws it as D = 0, a solid axis). *In its region*: the shell lies in the region of its group in the app's W–D morphospace (Section 5), at its T and its D (also below 0); nautiloids have no region. The full results, with the agreement of the two halves and all the distances, are in [`tools/validation/results.json`](../tools/validation/results.json).

![A scan of Dactylioceras and one of Trochus beside Raup's shell built with their measured values, and the distance between them](images/validation-scan-model.png)

*The scan and Raup's shell built by the app with its measured W, D, T and S, aligned on it by a similarity (step 6): Dactylioceras commune PRI 76785 (a–c) and Trochus niloticus, ffish.asia (d–f), both CC0. c, f: distance from each point of the scan to Raup's shell, relative to the size of the shell; root mean square 0.8 % and 1.9 %.*

![Bland–Altman plots of the measurements](images/validation-bland-altman.svg)

**What the results show.**

- **W and the coiling direction are measured reliably.** On 16 shells, two independent halves give the same W with a bias of −0.5 % and limits of agreement of −7.8 % to +6.7 % (Bland & Altman 1986). The sinistral *Bulinus* is found sinistral and every other gastropod dextral. Shells of one species agree: the three *Umbonium giganteum* of one scene have W 1.61, 1.61 and 1.70.
- **T is measured with limits of agreement of about ±16 %** between halves, **D of about ±19 %** (of D + 1), **S of about ±11 %**; the bootstrap intervals in the table are of the same order. On tall spires (*Rhinoclavis*, *Batillaria*) S is poorly determined: each whorl shows only a narrow band between its sutures, and the rest of the ellipse is an extrapolation.
- **Raup's shell reproduces the scans closely.** The root mean square distance from the scan to the model is 0.8–4.1 % of the size of the shell (median 1.9 %), and 95 % of the scan lies within 1.5–8.6 %. The largest distances (one-sided Hausdorff distance 8–29 %) come from the parts Raup's model leaves out: the flared or broken lip, the siphonal notch, the columella and the inside of the body chamber seen through the aperture. The distance from the model to the scan (RMS 2.2–7.9 %) is larger because the model also contains the hidden inner whorls and the earliest whorls, which a scan of the outside does not.
- **The two methods for W agree on three of four planispiral shells** (*Nautilus* 3.05 and 2.99, *Dactylioceras* 1.55 and 1.50, *Asteroceras* 1.90 and 1.74), but not on *Biomphalaria* (2.03 and 2.40); with four shells the limits of agreement (±22 %) say little.
- **The presets.** Measured shells of the same kind as a preset: *Trochus* (W 1.42, D 0.06, T 3.17, S 0.54) is almost the trochus preset chosen by eye (1.45, 0, 3, 0.6), and *Biomphalaria*, a planorbid, is close to the planorbis preset (W 2.03 against 2.1). The nautilus preset now takes its W, D, T and S from the scan of *Nautilus pompilius* PRI 70573 (3.05, 0, 0, 0.71). Others differ: the high-spired shells have larger T (6–12) and S (2–8) than the turritella preset (6.5, 1); *Helix pomatia* has a smaller W and a larger T (1.82, 4.49) than the garden-snail preset (2.4, 1.6), and *Bulinus* a smaller W than the *Physa* preset (1.71 against 2.6). See [PRESETS.md](PRESETS.md).
- **The morphospace regions.** Both ammonoids and seven of the twelve fully measured gastropods lie in the regions of their group, which are now drawn from published measurements (Section 5, where the shells outside are discussed).

**What could not be measured, and why.** *Turritella saemanni* EP25401 is embedded in a block of rock. Two of the three nautiloids cut through their median plane (RISD, Dundee) show their chambers and septa, which outweigh the outer surface: their W is not determined; the third (Sedgwick, a fossil) gives W 2.53, at the lower end of its own interval (2.52–3.61). None of the seven valves of bivalves is determined either: a valve covers a small part of a whorl, too little to fix the motion (the two valves of *Clinocardium* give W ≈ 64, in the range of bivalves, but with intervals of 25–121 and 2–178).

Its limits are listed in Section 7.

## 4. Measuring a shell on an axial section

The method of Section 3 needs a 3D model. Most shells are measured instead on a section along the coiling axis: a cut shell, a CT slice, a drawing. [`js/model/inverse.js`](../js/model/inverse.js) (`fitAxialSection`) measures W, D, T and S on the outlines of the whorls of such a section, traced as points in any position, orientation and units, with no need to mark the axis or the apex.

### Method

On an axial section each whorl appears twice, once on each side of the axis, the two half a whorl apart; on one side each outline is W times the one before about the apex, and the two sides are mirror images across the axis, √W apart.

1. **Start.** The apex and W that best superimpose the points on themselves shrunk about the apex by 1/W (a grid over apex positions and W, then Nelder–Mead), and the direction of the axis across which the points reflected and shrunk by √W fall on themselves. Two or three whorls at once superimpose the points as well as one, so the smallest such factor is taken, and √W is tried as well.
2. **Fit.** The axis, the apex, W and Raup's ellipse are then fitted together by Nelder–Mead, with a robust loss narrowed in steps (8 %, 3 % and 1 % of the size of the section, or twice the noise of the outlines, estimated from their spread across the line through their neighbours). As in Section 3, every point is taken to one half-plane by undoing its turn and its scaling (half a whorl for the side opposite the largest whorl). With W free, a family of whorls piled up near W = 1 would pass close to any point, so the distance is measured both ways: from the outlines to the nearest whorl of the model, and from the model to the outlines. Where a whorl overlaps the one before (D < 1/W), the part of it inside that whorl is left out of the model, as it is missing from a real section.
3. **What a section cannot give.** A section does not tell a dextral shell from a sinistral one, so T is given without sign. A planispiral shell gives T = 0 only if the section is cut through its axis.

### Expected error

[`tools/validation/section-error.mjs`](../tools/validation/section-error.mjs) draws the axial sections of the eight coiled shape presets (W 1.3–3.05, T 0–6.5, 4–14 whorls) with Raup's model, puts each in three random positions, orientations and scales, adds noise or removes parts as a tracing would, fits them and compares the result with the parameters they were drawn with ([`section-error.json`](../tools/validation/section-error.json)). Errors are the median and the 90th percentile over the 24 sections of each row; noise is Gaussian, with the given standard deviation in each coordinate as a share of the size of the section.

| Section | W | D | S | T | Fits off by more than 10 % in W |
|---|---|---|---|---|---|
| Exact outlines | 0.0 % / 0.2 % | 0.000 / 0.001 | 0.0 % / 0.2 % | 0.00 / 0.01 | 0 of 24 |
| Noise 0.5 % of the size | 0.2 % / 0.7 % | 0.002 / 0.007 | 0.7 % / 35.4 % | 0.00 / 0.17 | 1 of 24 |
| Noise 1 % | 0.7 % / 425.9 % | 0.004 / 0.109 | 1.9 % / 119.3 % | 0.04 / 2.08 | 8 of 24 |
| Noise 2 % | 29.5 % / 419.1 % | 0.045 / 0.455 | 39.6 % / 975.7 % | 0.61 / 4.96 | 13 of 24 |
| Only the last 2 whorls, noise 0.5 % | 14.6 % / 273.3 % | 0.008 / 0.155 | 2.8 % / 170.2 % | 0.02 / 3.76 | 12 of 24 |
| Cut 3 % of the shell away from the axis, noise 0.5 % | 0.8 % / 12.2 % | 0.002 / 0.035 | 0.5 % / 1.8 % | 0.02 / 0.24 | 3 of 24 |

*W and S: relative error; D and T: absolute error. Median / 90th percentile.*

- **Clean outlines.** Drawn exactly, the sections give back W, D, S and T almost exactly. With tracing noise of 0.5 % of the size, the median errors are 0.2 % in W, 0.002 in D, 0.7 % in S and 0.00 in T; one section of 24 (a *Turritella* of 14 whorls) fails. A cut 3 % of the shell away from the axis adds little in most sections, but three of 24 fail.
- **Noisy or incomplete outlines.** With noise of 1 % and 2 % of the size, and on sections that show only the last two whorls, the start of the fit goes wrong in a third to a half of the sections: the fit then finds two whorls for one (W²) or a W unrelated to the shell. Tall spires with few whorls shown are the worst case: their two whorls are nearly alike.
- **Telling a wrong fit.** In this study every fit whose outlines lie more than 3 % of the size of the section from the fitted model (`rms`) was wrong, and every one closer was right (the largest `rms` of a right fit was 2.9 %, the smallest of a wrong one 3.3 %). The threshold was read from these results, not fixed in advance, but it suggests checking `rms` before using the parameters of a fit.
- A fit takes 15–20 s.

`tests/inverse.test.mjs` checks the first rows on every push.

## 5. Regions of the morphospace

Raup (1966, 1967) outlined the regions of his W–D plane that gastropods, ammonoids and bivalves occupy by eye on plots of measured shells, and the app drew approximate regions after him. Here the gastropod and ammonoid regions are computed from published measurements.

### Data

- **Gastropods.** Noshita, Asami & Ubukata (2012), Supplementary Table 1: W, T and D of 390 shells of 359 living species (258 marine, 28 freshwater and 104 land shells), from museum collections; the table also gives the two inclinations of the aperture, which most gastropod presets use ([PRESETS.md](PRESETS.md)). CC0, [Dryad](https://doi.org/10.5061/dryad.6mk023c0).
- **Ammonoids.** Walton & Korn (2017): the whorl expansion rate and the umbilical width index through the growth of 177 species, Devonian to Jurassic (30 Devonian, 115 Carboniferous, 11 Permian, 18 Triassic and 3 Jurassic). CC0, [Dryad](https://doi.org/10.5061/dryad.c17p8). The whorl expansion rate is Raup's W. The umbilical width index (the width of the umbilicus over the diameter of the conch) is taken as Raup's D: both are the distance of the inner edge of the whorl from the axis over that of its outer edge, and on a logarithmic spiral the ratio is the same whether it is read on one side or across the shell. Where whorls overlap, the edge of the umbilicus lies outside the hidden inner edge of the generating curve, so the index is an upper bound of D. Each species is represented by its values at the largest diameter measured, the adult shell.
- Raup (1967) and Saunders et al. (2004) measured W and D on hundreds of ammonoid genera, but their measurements are published as plots, and no table of them was found. No published measurements of bivalves were found: their region remains approximate (after Raup 1966).

[`tools/morphospace/extract.mjs`](../tools/morphospace/extract.mjs) downloads both datasets, checks them against their MD5 sums and writes them as CSV into [`tools/morphospace/data/`](../tools/morphospace/data/); `regions.mjs` computes the regions and writes [`js/model/morphospace-data.js`](../js/model/morphospace-data.js) and the figure (`npm run regions`).

### Method

One point per species, the mean of its specimens, in (log₁₀ W, D); a Gaussian kernel density estimate with Scott's bandwidth on each axis (n^−1/6 times the smaller of the standard deviation and the interquartile range over 1.349); and, as the region, the highest-density region that holds 95 % of the species (Hyndman 1996): the contour of the density at the value exceeded at 95 % of the species, traced by marching squares. Its largest part is kept: it holds 93 % of the gastropods (two small islands are left out) and 94 % of the ammonoids.

![The species measured by Noshita et al. and by Walton and Korn in the W–D plane, with the regions holding 95 % of each group](images/morphospace-regions.svg)

### Results

- **Gastropods** lie at W 1.21–4.30 and D −0.33–0.19 (5–95 %). Most of them (266 of the 390 shells) have D < 0: their generating curve crosses the axis, which Raup's model draws as D = 0, a solid columella. The region therefore reaches below D = 0, which the app's chart does not show. The approximate region drawn before held as many species (93 %, counting D < 0 as 0) but extended to D = 0.42 at all W up to 3.9; the measured gastropods reach D 0.4 only at W ≈ 1.5.
- **Ammonoids** lie at W 1.46–2.10 and D 0.01–0.35. The approximate band drawn before (below the contact curve D = 1/W) held 27 % of these species: most involute ammonoids with a low W lay below it.

### Checks with independent measurements

- **The specimens of Section 2.** The five gastropods and the three bivalves of Contreras-Figueroa & Aragón (2023) lie in their regions; of their cephalopods, only *Shasticrioceras* (W 1.89) lies in the ammonoid region. The *Nautilus* (W 3.13) and two Cretaceous ammonites, *Oregoniceras* (W 2.38) and *Cleoniceras* (W 2.29), lie beyond it: their W is above that of all but a few of the Palaeozoic to Jurassic ammonoids of Walton & Korn. `tests/validation.test.mjs` checks this.
- **The scans of Section 3.** Both ammonoids (*Dactylioceras*, *Asteroceras*) and seven of the twelve gastropods lie in their regions (the column *In its region* of the table in Section 3). Of the five gastropods outside, *Turritella* and *Rhinoclavis* (W 1.11) lie below the W of almost all the gastropods of Noshita et al. (5 % have W below 1.21), and *Helix* and two *Umbonium* have a D of −0.47 to −0.50, at or next to the lower bound of the fit (−0.5), below the region. The *Nautilus* has no region.
- **The presets.** Three shape presets lie outside the region of their group, which `tests/morphospace.test.mjs` checks: *Nautilus* (a nautiloid, W 3.05), the ammonite (W 1.9, D 0.45, an evolute shell chosen by eye) and *Planorbis* (W 2.1, D 0.3, chosen by eye, just above the gastropod region). So do two ornament presets, the spiny ammonite (W 2.3) and *Dactylioceras*, which uses the shape of the ammonite preset (`tests/ornament.test.mjs`). The *Dactylioceras commune* scanned in Section 3 (W 1.55, D 0.31) lies inside the region.

## 6. Pigmentation patterns

The patterns were so far compared with real shells by eye, as Meinhardt did. Here they are described by numbers, which allow three checks: that the app's engine computes Meinhardt's model as his own program does, that the patterns do not depend on the time step, and how much they depend on the size of the cells.

### Measures

[`js/model/pattern-metrics.js`](../js/model/pattern-metrics.js) measures a space–time record of the margin (one row per moment, one column per cell), from a quarter of the way in, so that the start does not count:

- **pigmented share**: the part of the record above the pigment threshold;
- **lines per row**: pigmented stretches crossing the margin at one moment, and their mean **width** in cells;
- **switch-ons**: how often a cell becomes pigmented, per cell and per 100 rows;
- **spectral wavelength**: the wavelength at the centre of mass of the power spectrum along the margin (Fourier transform of each row, averaged over the rows); the wavelength of the highest peak is also given, but on irregular patterns it jumps between seeds;
- **front speed**: how fast the edges of the pigment move along the margin, in cells per row: for a front a(x, t) = g(x − ct), |∂a/∂t| / |∂a/∂x| = |c|, whose median is taken where the record is steep;
- **white regions**: the median area of the unpigmented regions that pigment encloses (the white triangles of *Oliva*); it varies much between seeds.

[`tests/patterns.test.mjs`](../tests/patterns.test.mjs) checks them on records of known shape (bands, a travelling wave, a grid).

### The app's engine and Meinhardt's program

Meinhardt published a short program for *Oliva porphyria*, `OLIVA.BAS`, with his book and on his web page (archived; the source is shown on the page). [`tools/patterns/oliva-bas.mjs`](../tools/patterns/oliva-bas.mjs) writes its algorithm again, step by step: 630 cells with closed ends, time steps of 1, 12 steps per row, the hormone that controls the life time of the inhibitor, and Meinhardt's initial state, with a seeded random generator instead of `RANDOMIZE TIMER`. (The program declares a basal production `BA = 0.1` but does not use it; the app's preset has none either.) The app's engine was run with the same constants and cells, no cell insertion, and the time step doubled to Meinhardt's 1; it differs only in a periodic margin instead of closed ends and in the first active cells. Pigment is where a > 0.5, as in the program. Mean ± SD over 8 seeds:

| Measure | OLIVA.BAS | App engine, step 1 | App engine, step 0.5 |
|---|---|---|---|
| Pigmented share | 0.15 ± 0.00 | 0.15 ± 0.00 | 0.16 ± 0.00 |
| Lines per row | 37.46 ± 2.29 | 37.54 ± 1.27 | 38.82 ± 2.26 |
| Line width (cells) | 2.60 ± 0.16 | 2.57 ± 0.08 | 2.58 ± 0.15 |
| Switch-ons (per cell, per 100 rows) | 4.78 ± 0.09 | 4.76 ± 0.10 | 4.93 ± 0.09 |
| Spectral wavelength (cells) | 7.97 ± 0.21 | 7.99 ± 0.13 | 8.32 ± 0.24 |
| Front speed (cells per row) | 0.86 ± 0.03 | 0.86 ± 0.02 | 0.86 ± 0.03 |
| White regions (median area, cells × rows) | 314.38 ± 224.16 | 309.13 ± 167.02 | 287.00 ± 131.74 |

![The record of OLIVA.BAS and of the app's engine with the same constants (seed 1)](images/oliva-bas-comparison.png)

*Left: Meinhardt's program; right: the app's engine with the same constants, cells and time step (seed 1). The start is at the top.*

With the same time step every measure agrees within the spread between seeds; with the app's step (0.5, as the app runs it), within 1–4 %. `tests/patterns.test.mjs` checks the agreement on every push.

### Convergence

Each pattern preset was run as the app draws it (cells inserted as the shell grows, the preset's own pigment threshold, W 2.4, 4.5 whorls, 1024 rows), with 8 seeds, and measured on the last quarter of the record, where the margin has its full number of cells. Then again with half and a quarter of the time step, and with twice as many cells, each half as wide (diffusion constants × 4, so that the diffusion lengths stay the same; lengths are compared in the original cells). The table gives the value, and the change of the mean; \* marks changes larger than 5 % and than twice their standard error.

| Preset | Measure | Value (mean ± SD over seeds) | dt / 2 | dt / 4 | Cells × 2 |
|---|---|---|---|---|---|
| nautilus | Pigmented share | 0.40 ± 0.00 | +0 % | +0 % | +3 % |
| nautilus | Lines per row | 10.65 ± 0.61 | −3 % | −4 % | +40 % * |
| nautilus | Line width (cells) | 9.60 ± 0.48 | +4 % | +4 % | −27 % * |
| nautilus | Switch-ons (per cell, per 100 rows) | 5.52 ± 0.08 | −0 % | −0 % | +9 % * |
| nautilus | Spectral wavelength (cells) | 19.70 ± 1.04 | +3 % | +3 % | −32 % * |
| nautilus | Front speed (cells per row) | 1.43 ± 0.08 | +3 % | +4 % | −24 % * |
| nautilus | White regions (median area, cells × rows) | 2908.63 ± 5584.74 | −87 % | −74 % | −36 % |
| cepaea | Pigmented share | 0.51 ± 0.02 | +0 % | +0 % | +1 % |
| cepaea | Lines per row | 8.24 ± 0.90 | +0 % | +0 % | −6 % |
| cepaea | Line width (cells) | 16.11 ± 1.55 | +0 % | +0 % | +7 % |
| cepaea | Switch-ons (per cell, per 100 rows) | 0.00 ± 0.00 | +0 % | +0 % | −60 % * |
| cepaea | Spectral wavelength (cells) | 29.34 ± 2.60 | +0 % | +0 % | +5 % |
| cepaea | Front speed (cells per row) | 0.00 ± 0.00 | +0 % | −0 % | −17 % |
| cepaea | White regions (median area, cells × rows) | 0.00 ± 0.00 | +0 % | +0 % | +0 % |
| naticarius | Pigmented share | 0.05 ± 0.00 | −1 % | −1 % | −9 % |
| naticarius | Lines per row | 2.47 ± 0.25 | −1 % | +0 % | +6 % |
| naticarius | Line width (cells) | 3.10 ± 0.28 | +0 % | −1 % | −15 % * |
| naticarius | Switch-ons (per cell, per 100 rows) | 1.72 ± 0.52 | −4 % | −7 % | −15 % |
| naticarius | Spectral wavelength (cells) | 10.26 ± 1.41 | +2 % | +1 % | −12 % |
| naticarius | Front speed (cells per row) | 1.43 ± 0.53 | −5 % | −8 % | −4 % |
| naticarius | White regions (median area, cells × rows) | 0.00 ± 0.00 | +0 % | +0 % | +0 % |
| oliva | Pigmented share | 0.27 ± 0.00 | +5 % | +8 % * | −27 % * |
| oliva | Lines per row | 30.67 ± 0.65 | +2 % | +6 % * | −30 % * |
| oliva | Line width (cells) | 7.38 ± 0.14 | +2 % | +2 % | −9 % |
| oliva | Switch-ons (per cell, per 100 rows) | 18.06 ± 0.31 | +3 % | +2 % | −14 % |
| oliva | Spectral wavelength (cells) | 18.97 ± 0.30 | −1 % | −0 % | −23 % * |
| oliva | Front speed (cells per row) | 4.49 ± 0.33 | +3 % | −12 % * | +194 % * |
| oliva | White regions (median area, cells × rows) | 4.13 ± 0.64 | +18 % * | +12 % | −5 % |
| conus | Pigmented share | 0.49 ± 0.03 | +3 % | +2 % | −15 % * |
| conus | Lines per row | 10.31 ± 1.28 | +5 % | +6 % | −20 % |
| conus | Line width (cells) | 15.66 ± 2.99 | −4 % | −6 % | +112 % |
| conus | Switch-ons (per cell, per 100 rows) | 11.44 ± 0.52 | +3 % | +4 % | +43 % * |
| conus | Spectral wavelength (cells) | 19.66 ± 1.41 | −0 % | −3 % | −37 % * |
| conus | Front speed (cells per row) | 3.34 ± 0.38 | −0 % | −4 % | +3147 % * |
| conus | White regions (median area, cells × rows) | 72.50 ± 15.89 | −18 % | −15 % | +452 % |

**What the results show.**

- **The time step.** With half and a quarter of the step, most measures change by less than 5 %, and none by more than 12 % (but the white regions, which vary much between seeds): the integration in time has converged, as the stability bound of the step ([ARCHITECTURE.md](ARCHITECTURE.md), Integration) intends.
- **The size of the cells.** With cells half as wide, many measures change by 10–40 %, and some change completely: the front speed of *Oliva* and of *Conus*, the line width of *Conus*. Only the bands of *Cepaea*, whose inhibitor diffuses fast, keep their lines, widths and wavelength within 7 %. This is expected: in Meinhardt's models the cells are cells, not the points of a discretised continuum, and fronts jump from one cell to the next with the weak coupling of most presets (the engine says so, [`meinhardt.js`](../js/model/meinhardt.js)). So the *pattern size* control, which sets the number of cells, is a parameter of the model and not a numerical setting, and the patterns of these presets are not solutions of a continuous reaction–diffusion equation.
- **Seeds.** The spread between seeds is small for the shares, the line counts and the spectral wavelength (a few per cent), larger for the front speed of *Naticarius* (spots) and for the white regions.

`npm run patterns` runs all this (`tools/patterns/measure.mjs`) and writes [`tools/patterns/measures.json`](../tools/patterns/measures.json) and the figure.

## 7. Limitations

What these checks do not show, to be stated wherever the validation is cited.

**The shape model.**

- Raup's model is a description of form, not of growth: an ellipse of fixed shape swept along a logarithmic spiral, with the aperture in a plane through the axis. Real apertures are tilted (Section 2): the app can turn and incline the ellipse with the angles measured by Noshita et al. (2012), but the measurements of Sections 2 and 3 use Raup's aperture, and the presets take the inclinations of their species without refitting W, D, T and S. Many apertures are not ellipses (siphonal canals, notches, the slit of cones and cowries, flared lips: [ROADMAP.md](ROADMAP.md)); the parameters of real shells also change during growth, which the model does not allow.
- Section 1 shows that the app computes Raup's model correctly; it says nothing about how well the model describes real shells, which is what Sections 2 and 3 address.

**The comparison with published measurements (Section 2).**

- It relies on twelve specimens measured by one study, on photographs, and on a conversion between two models of the aperture; D and S have no exact counterpart in that model and are read on a numerical section.

**The measurements on 3D scans (Section 3).**

- **The scans.** Twenty-one models from public collections, chosen for their licence and availability rather than sampled systematically. Most pages do not state how the model was made or its accuracy; several are fossils, which may be deformed or incomplete. Errors of the scan go into the measurement.
- **D and S depend on the ellipse.** Where whorls overlap, the hidden part of the generating curve is extrapolated from the visible part by Raup's ellipse; a section that is not elliptical changes D and S (and T through the centre of the ellipse), but not W. On tall spires S is poorly determined.
- **What could not be measured.** No bivalve: a valve covers too small a part of a whorl to fix the spiral motion. Nor shells cut through their median plane whose chambers and septa are in the scan, nor a fossil embedded in rock.
- **The rule for "not determined"** (Section 3) was chosen after a first run over all the scans, not fixed in advance.
- **Uncertainty.** The bootstrap intervals and the agreement between halves measure the sampling of each scan, not the variation between specimens of a species, nor errors of the scan or of the model's form. The second method for W was available for four shells only.
- **No comparison with published measurements of the same specimens.** No scanned specimen had published values of W, D, T and S. Micro-CT scans, which show the inner whorls and the true axial section, would test D and S directly; six are listed in [`tools/validation/meshes.json`](../tools/validation/meshes.json), among them *Nautilus pompilius* PIMUZ 7825, measured by Tajika & Klug (2020).

**Measuring on a section (Section 4).** The expected error is that of sections drawn by Raup's model itself, so it measures the fit, not how well an ellipse describes a real whorl (which Section 3 does on scans). Tracing noise of 1 % of the size or more, or a section showing only the last whorls, can lead the fit to a wrong W; the distance of the outlines to the fitted model (`rms`) is then several times the noise, which tells such fits apart (Section 4).

**The regions of the morphospace (Section 5).**

- **The ammonoid sample.** Walton & Korn chose their species to study how globular and pachyconic conchs grow: most are Carboniferous, three are Jurassic and none Cretaceous. Evolute serpenticones and the Cretaceous ammonites with a higher W are underrepresented, as the two Cretaceous ammonites of Section 2 show. The region is that of this sample, not of all ammonoids.
- **D of ammonoids** is the umbilical width index, an upper bound of Raup's D where whorls overlap; and only adult values are used, while the parameters change through growth.
- **Choices.** The share (95 %), the bandwidth and the averaging of specimens into species are choices that move the outlines; the kernel smooths them.
- **Not covered.** No nautiloids and no bivalves: the bivalve region remains approximate, and no region shows where *Nautilus* lies.

**The presets.** Most values are chosen by eye ([PRESETS.md](PRESETS.md)); only the nautilus preset and the W of the clam preset are measured. Several presets differ from measured shells of the same kind (Section 3).

**The pigmentation patterns (Section 6).** They depend on the size of the cells, which is part of the model: doubling the cells changes most measures by 10–40 %. The program compared is Meinhardt's short version for *Oliva*; the app's engine differs from it in the margin (periodic instead of closed ends) and in the first active cells.

**Not validated at all.**

- **Pigmentation against real shells.** The patterns are measured (Section 6), and the engine computes the model as Meinhardt's program does, but they are compared with real shells only by eye, as in Meinhardt's work: no measure of a real shell's pattern was made. The comparison with Meinhardt's program covers one preset, *Oliva*; the others use his models with constants of their own.
- **Ornament.** The relief is descriptive; its parameters (number, height and width of ribs, cords and spines) are not measured on real shells.

## References

- Besl, P. J., & McKay, N. D. (1992). A method for registration of 3-D shapes. *IEEE Transactions on Pattern Analysis and Machine Intelligence*, 14, 239–256. https://doi.org/10.1109/34.121791
- Bland, J. M., & Altman, D. G. (1986). Statistical methods for assessing agreement between two methods of clinical measurement. *The Lancet*, 327, 307–310. https://doi.org/10.1016/S0140-6736(86)90837-8
- Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431
- Hofer, M., Odehnal, B., Pottmann, H., Steiner, T., & Wallner, J. (2005). 3D shape recognition and reconstruction based on line element geometry. In *Proceedings of the Tenth IEEE International Conference on Computer Vision (ICCV 2005)*, vol. 2. https://www.geometrie.tuwien.ac.at/ig/publications/oldpub/2005/hopsw_line_05/hopsw_line_05.html
- Horn, B. K. P. (1987). Closed-form solution of absolute orientation using unit quaternions. *Journal of the Optical Society of America A*, 4, 629–642. https://doi.org/10.1364/JOSAA.4.000629
- Hyndman, R. J. (1996). Computing and graphing highest density regions. *The American Statistician*, 50, 120–126. https://doi.org/10.1080/00031305.1996.10474359
- Meinhardt, H. (2009). *The Algorithmic Beauty of Sea Shells* (4th ed.). Springer. https://doi.org/10.1007/978-3-540-92142-4
- Meinhardt, H. OLIVA.BAS, a short program for the pattern of *Oliva porphyria*; archived copy of his program page: https://web.archive.org/web/20220818110544/https://www.eb.tuebingen.mpg.de/emeriti/hans-meinhardt/shell-program/
- Meinhardt, H., & Klingler, M. (1987). A model for pattern formation on the shells of molluscs. *Journal of Theoretical Biology*, 126, 63–89. https://doi.org/10.1016/S0022-5193(87)80101-7
- Noshita, K., Asami, T., & Ubukata, T. (2012). Functional constraints on coiling geometry and aperture inclination in gastropods. *Paleobiology*, 38, 322–334. https://doi.org/10.1666/10060.1. Data: https://doi.org/10.5061/dryad.6mk023c0
- Pottmann, H., & Randrup, T. (1998). Rotational and helical surface approximation for reverse engineering. *Computing*, 60, 307–322. https://doi.org/10.1007/BF02684378
- Raup, D. M. (1966). Geometric analysis of shell coiling: general problems. *Journal of Paleontology*, 40, 1178–1190.
- Raup, D. M. (1967). Geometric analysis of shell coiling: coiling in ammonoids. *Journal of Paleontology*, 41, 43–65.
- Saunders, W. B., Work, D. M., & Nikolaeva, S. V. (2004). The evolutionary history of shell geometry in Paleozoic ammonoids. *Paleobiology*, 30, 19–43. https://doi.org/10.1666/0094-8373(2004)030<0019:TEHOSG>2.0.CO;2
- Tajika, A., & Klug, C. (2020). How many ontogenetic points are needed to accurately describe the ontogeny of a cephalopod conch? A case study of the modern nautilid *Nautilus pompilius*. *PeerJ*, 8, e8849. https://doi.org/10.7717/peerj.8849
- Walton, S. A., & Korn, D. (2017). Iterative ontogenetic development of ammonoid conch shapes from the Devonian through to the Jurassic. *Palaeontology*, 60, 703–726. https://doi.org/10.1111/pala.12308. Data: https://doi.org/10.5061/dryad.c17p8
