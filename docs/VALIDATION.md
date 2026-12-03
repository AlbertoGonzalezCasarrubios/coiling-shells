# Validation of the shape model

How well the app's shells correspond to Raup's model and to measured shells. The checks of Sections 1 and 2 are automated tests in [`tests/validation.test.mjs`](../tests/validation.test.mjs), run on every push; Section 3 is run with `npm run validation` on scans that are downloaded separately, and its method is tested on every push in [`tests/measure-mesh.test.mjs`](../tests/measure-mesh.test.mjs).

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

- **Morphospace.** Each specimen falls in the region of its group in the app's W–D morphospace, at its own T (the regions are those of `js/model/morphospace.js`; gastropods and ammonoids overlap in W–D and are told apart by T).
- **Presets.** The *Nautilus* preset (W = 3.05, measured on a 3D scan in Section 3) agrees with the measured *Nautilus* (W = 3.13) to within 3 %, and the clam preset (W = 100) lies within the range of the measured bivalves (W = 92–155). The converted D and S of this *Nautilus* (0.08 and 1.14) differ from those measured in 3D on *Nautilus pompilius* (≤ 0 and 0.71): the conversion reads them on a section of a different model of the aperture, and the specimen is a fossil of another species measured on photographs. Where every other preset value comes from is listed in [PRESETS.md](PRESETS.md).
- **Cephalopods.** Raup's elliptical aperture reproduces the measured planispiral shells almost exactly: their axial sections differ from it by 2.3 % at most.
- **Bivalves.** The sections differ by 2–12 %, because their aperture is tilted (φ up to 0.19); an ellipse free to turn in the axial plane would fit them to within 2.5 %.
- **Gastropods.** The sections of four of the five gastropods differ by 15–32 %. In their model the aperture is perpendicular to the spiral and tilted by φ (up to 0.30), so in a tall spire it cuts the axial plane obliquely, while Raup's aperture lies in that plane, with its axes parallel and perpendicular to the coiling axis. This is a known limit of Raup's model, which assumes that the aperture lies in a plane containing the axis (see the *What the model leaves out* section of the Theory pages), rather than an error of the app: the overall form (W and T) is reproduced exactly, the outline of the aperture only approximately.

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

**Checked on shells of known parameters.** [`tests/measure-mesh.test.mjs`](../tests/measure-mesh.test.mjs) builds shells with `raup.js`, keeps only the surface a scanner sees from outside and measures them on every push: W, D, T, S and the coiling direction come back within 1 %; with noise of 1 % of the size and the first whorls broken off, within 3–5 %; with ribs and spiral cords, within 3–10 %. Ribs were the hardest case: with the usual cut of Tukey's biweight (4.685) they lowered W by up to 15 %, which a tighter cut (3) removes.

**When a measurement is not determined.** After a first run over all the scans, one rule was fixed for every shell: a measurement is reported as *not determined* when the 95 % interval of W spans more than a factor 1.5, or when the surface does not follow a spiral motion (median angle between the normals and the motion above 0.3 rad). Shells cut through their median plane hold half of each generating curve, so only W is measured on them.

### Results

| Specimen | Group | W (95 % interval) | D | T | S | Coiling | W from the venter | Model–scan distance (RMS) | In its region |
|---|---|---|---|---|---|---|---|---|---|
| *Nautilus pompilius*, PRI 70573 | nautiloids | 3.05 (2.71–3.21) | ≤ 0 (-0.17) | 0.02 (0.00–0.04) | 0.71 (0.68–0.74) | – | 2.99 | 2.6 % | yes |
| *Nautilus pompilius*, RISD Nature Lab | nautiloids | not determined: W 3.25 (2.94–5.36) ||||||||
| *Nautilus*, Sedgwick Museum EduF466b | nautiloids | 2.53 (2.52–3.61) | – | – | – | – | – | – | – |
| *Nautilus*, D'Arcy Thompson Zoology Museum, Dundee (half section) | nautiloids | not determined: W 1.09 (1.01–1.64) ||||||||
| *Dactylioceras commune*, PRI 76785 | ammonoids | 1.55 (1.42–1.63) | 0.31 (0.28–0.40) | 0.06 (0.04–0.09) | 0.72 (0.69–0.83) | – | 1.50 | 0.8 % | yes |
| *Asteroceras obtusum*, PRI 43873 | ammonoids | 1.90 (1.45–2.16) | 0.30 (-0.01–0.32) | 0.02 (0.00–0.16) | 0.77 (0.60–0.80) | – | 1.74 | 1.7 % | yes |
| *Biomphalaria pfeifferi*, NHM London | gastropods | 2.03 (1.92–2.22) | 0.19 (0.17–0.22) | 0.00 (0.00–0.24) | 0.95 (0.88–1.15) | – | 2.40 | 2.0 % | yes |
| *Architectonica*, RISD Nature Lab | gastropods | 1.42 (1.34–1.46) | 0.17 (0.13–0.26) | 1.36 (1.29–1.63) | 0.71 (0.66–0.80) | dextral | – | 1.9 % | yes |
| *Bulinus globosus*, NHM London | gastropods | 1.71 (1.65–1.76) | 0.08 (0.03–0.12) | 4.19 (3.70–4.46) | 2.11 (2.03–2.24) | sinistral | – | 1.6 % | yes |
| *Helix pomatia*, private collection (Peter Nox) | gastropods | 1.82 (1.76–1.88) | ≤ 0 (-0.49) | 4.49 (3.97–4.73) | 0.95 (0.94–0.98) | dextral | – | 4.0 % | yes |
| *Turritella saemanni*, MNHN Luxembourg EP25401 | gastropods | not measured: the fossil is embedded in a block of rock: its surface cannot be separated ||||||||
| *Turritella*, ENSG Nancy (longitudinal section) | gastropods | 1.11 (1.09–1.15) | 0.18 (0.06–0.25) | 12.28 (10.82–12.45) | 2.17 (2.03–2.45) | dextral | – | 1.2 % | yes |
| *Terebra*, RISD Nature Lab 220.12 | gastropods | 1.25 (1.23–1.28) | 0.07 (0.01–0.17) | 9.56 (9.33–10.02) | 2.82 (2.61–3.04) | dextral | – | 1.1 % | yes |
| *Rhinoclavis vertagus*, private collection (Peter Nox) | gastropods | 1.11 (1.05–1.26) | 0.38 (-0.36–0.67) | 6.24 (5.24–9.03) | 8.17 (7.44–10.00) | dextral | – | 1.4 % | no |
| *Batillaria zonalis*, ffish.asia | gastropods | 1.20 (1.09–1.25) | 0.23 (-0.36–0.60) | 10.21 (8.29–12.99) | 4.90 (4.01–8.79) | dextral | – | 1.3 % | yes |
| *Trochus niloticus*, ffish.asia | gastropods | 1.42 (1.35–1.48) | 0.06 (-0.06–0.17) | 3.17 (2.50–3.49) | 0.54 (0.51–0.70) | dextral | – | 1.9 % | yes |
| *Umbonium giganteum* (shell 1), ffish.asia | gastropods | 1.61 (1.54–1.69) | ≤ 0 (-0.40) | 2.96 (1.76–3.28) | 0.55 (0.53–0.71) | dextral | – | 2.8 % | yes |
| *Umbonium giganteum* (shell 2), ffish.asia | gastropods | 1.61 (1.54–1.69) | ≤ 0 (-0.50) | 3.84 (3.34–3.92) | 0.52 (0.51–0.55) | dextral | – | 4.1 % | yes |
| *Umbonium giganteum* (shell 3), ffish.asia | gastropods | 1.70 (1.62–1.78) | ≤ 0 (-0.47) | 3.07 (2.52–3.28) | 0.55 (0.51–0.58) | dextral | – | 3.7 % | yes |
| *Glycymeris americana*, PRI 76898 | bivalves | not determined: W 1.14 (1.03–2.10) ||||||||
| *Mercenaria mercenaria* (valve 1), ffish.asia | bivalves | not determined: W 1.21 (1.05–6.67) ||||||||
| *Mercenaria mercenaria* (valve 2), ffish.asia | bivalves | not determined: W 1.03 (1.01–4.85) ||||||||
| *cockle (Cardiidae)* (valve 1), RISD Nature Lab | bivalves | not determined: W 1.73 (1.10–2.95) ||||||||
| *cockle (Cardiidae)* (valve 2), RISD Nature Lab | bivalves | not determined: W 1.26 (1.04–6.55) ||||||||
| *Clinocardium nuttallii* (valve 1), Rosario Beach Marine Laboratory | bivalves | not determined: W 63.50 (25.49–120.61) ||||||||
| *Clinocardium nuttallii* (valve 2), Rosario Beach Marine Laboratory | bivalves | not determined: W 63.83 (1.83–178.34) ||||||||

*D ≤ 0*: the fitted section reaches across the axis (Raup's model draws it as D = 0, a solid axis). *In its region*: the shell lies in the region of its group in the app's W–D morphospace, at its T. The full results, with the agreement of the two halves and all the distances, are in [`tools/validation/results.json`](../tools/validation/results.json).

![Axial sections of four scanned shells with the whorls of Raup's model fitted to them](images/validation-sections.svg)

*Axial sections of four scans (grey: every point of the scan taken to one half-plane; red: the fitted whorls of Raup's model). From top left: Nautilus pompilius PRI 70573 (CC0), Dactylioceras commune PRI 76785 (CC0), Biomphalaria pfeifferi NHM (CC BY, NHM Imaging), Terebra RISD Nature Lab (CC BY).*

![Bland–Altman plots of the measurements](images/validation-bland-altman.svg)

**What the results show.**

- **W and the coiling direction are measured reliably.** On 16 shells, two independent halves give the same W with a bias of −0.5 % and limits of agreement of −7.8 % to +6.7 % (Bland & Altman 1986). The sinistral *Bulinus* is found sinistral and every other gastropod dextral. Shells of one species agree: the three *Umbonium giganteum* of one scene have W 1.61, 1.61 and 1.70.
- **T is measured with limits of agreement of about ±16 %** between halves, **D of about ±19 %** (of D + 1), **S of about ±11 %**; the bootstrap intervals in the table are of the same order. On tall spires (*Rhinoclavis*, *Batillaria*) S is poorly determined: each whorl shows only a narrow band between its sutures, and the rest of the ellipse is an extrapolation.
- **Raup's shell reproduces the scans closely.** The root mean square distance from the scan to the model is 0.8–4.1 % of the size of the shell (median 1.9 %), and 95 % of the scan lies within 1.5–8.6 %. The largest distances (one-sided Hausdorff distance 8–29 %) come from the parts Raup's model leaves out: the flared or broken lip, the siphonal notch, the columella and the inside of the body chamber seen through the aperture. The distance from the model to the scan (RMS 2.2–7.9 %) is larger because the model also contains the hidden inner whorls and the earliest whorls, which a scan of the outside does not.
- **The two methods for W agree on three of four planispiral shells** (*Nautilus* 3.05 and 2.99, *Dactylioceras* 1.55 and 1.50, *Asteroceras* 1.90 and 1.74), but not on *Biomphalaria* (2.03 and 2.40); with four shells the limits of agreement (±22 %) say little.
- **The presets.** Measured shells of the same kind as a preset: *Trochus* (W 1.42, D 0.06, T 3.17, S 0.54) is almost the trochus preset chosen by eye (1.45, 0, 3, 0.6), and *Biomphalaria*, a planorbid, is close to the planorbis preset (W 2.03 against 2.1). The nautilus preset now takes its W, D, T and S from the scan of *Nautilus pompilius* PRI 70573 (3.05, 0, 0, 0.71). Others differ: the high-spired shells have larger T (6–12) and S (2–8) than the turritella preset (6.5, 1); *Helix pomatia* has a smaller W and a larger T (1.82, 4.49) than the garden-snail preset (2.4, 1.6), and *Bulinus* a smaller W than the *Physa* preset (1.71 against 2.6). See [PRESETS.md](PRESETS.md).
- **The morphospace regions.** Fourteen of the fifteen fully measured shells lie in the region of their group; *Rhinoclavis* (S 8, D 0.38), whose S is poorly determined, does not. This is after one change made because of these measurements: the lower edge of the ammonoid region (`js/model/morphospace.js`) was lowered by 0.05 in D so that it reaches D = 0 at the W of *Nautilus*, where the scanned *Nautilus pompilius* lies; before it, *Nautilus* and *Dactylioceras* (D 0.31) fell just below the region. The regions remain approximate.

**What could not be measured, and why.** *Turritella saemanni* EP25401 is embedded in a block of rock. Two of the three nautiloids cut through their median plane (RISD, Dundee) show their chambers and septa, which outweigh the outer surface: their W is not determined; the third (Sedgwick, a fossil) gives W 2.53, at the lower end of its own interval (2.52–3.61). None of the seven valves of bivalves is determined either: a valve covers a small part of a whorl, too little to fix the motion (the two valves of *Clinocardium* give W ≈ 64, in the range of bivalves, but with intervals of 25–121 and 2–178).

Its limits are listed in Section 4.

## 4. Limitations

What these checks do not show, to be stated wherever the validation is cited.

**The shape model.**

- Raup's model is a description of form, not of growth: an ellipse of fixed shape swept along a logarithmic spiral, with the aperture in a plane through the axis. Real apertures are tilted (Section 2) and many are not ellipses (siphonal canals, notches, the slit of cones and cowries, flared lips: [ROADMAP.md](ROADMAP.md)); the parameters of real shells also change during growth, which the model does not allow.
- Section 1 shows that the app computes Raup's model correctly; it says nothing about how well the model describes real shells, which is what Sections 2 and 3 address.

**The comparison with published measurements (Section 2).**

- It relies on twelve specimens measured by one study, on photographs, and on a conversion between two models of the aperture; D and S have no exact counterpart in that model and are read on a numerical section.

**The measurements on 3D scans (Section 3).**

- **The scans.** Twenty-one models from public collections, chosen for their licence and availability rather than sampled systematically. Most pages do not state how the model was made or its accuracy; several are fossils, which may be deformed or incomplete. Errors of the scan go into the measurement.
- **D and S depend on the ellipse.** Where whorls overlap, the hidden part of the generating curve is extrapolated from the visible part by Raup's ellipse; a section that is not elliptical changes D and S (and T through the centre of the ellipse), but not W. On tall spires S is poorly determined.
- **What could not be measured.** No bivalve: a valve covers too small a part of a whorl to fix the spiral motion. Nor shells cut through their median plane whose chambers and septa are in the scan, nor a fossil embedded in rock.
- **The rule for "not determined"** (Section 3) was chosen after a first run over all the scans, not fixed in advance.
- **Uncertainty.** The bootstrap intervals and the agreement between halves measure the sampling of each scan, not the variation between specimens of a species, nor errors of the scan or of the model's form. The second method for W was available for four shells only.
- **A change made after seeing the data.** The lower edge of the ammonoid region of the morphospace was lowered to include the scanned *Nautilus* (Section 3).
- **No comparison with published measurements of the same specimens.** No scanned specimen had published values of W, D, T and S. Micro-CT scans, which show the inner whorls and the true axial section, would test D and S directly; six are listed in [`tools/validation/meshes.json`](../tools/validation/meshes.json), among them *Nautilus pompilius* PIMUZ 7825, measured by Tajika & Klug (2020).

**The presets.** Most values are chosen by eye ([PRESETS.md](PRESETS.md)); only the nautilus preset and the W of the clam preset are measured. Several presets differ from measured shells of the same kind (Section 3).

**Not validated at all.**

- **Pigmentation.** The patterns are compared with real shells by eye, as in Meinhardt's work; there is no quantitative measure of their likeness.
- **Ornament.** The relief is descriptive; its parameters (number, height and width of ribs, cords and spines) are not measured on real shells.

## References

- Besl, P. J., & McKay, N. D. (1992). A method for registration of 3-D shapes. *IEEE Transactions on Pattern Analysis and Machine Intelligence*, 14, 239–256. https://doi.org/10.1109/34.121791
- Bland, J. M., & Altman, D. G. (1986). Statistical methods for assessing agreement between two methods of clinical measurement. *The Lancet*, 327, 307–310. https://doi.org/10.1016/S0140-6736(86)90837-8
- Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431
- Hofer, M., Odehnal, B., Pottmann, H., Steiner, T., & Wallner, J. (2005). 3D shape recognition and reconstruction based on line element geometry. In *Proceedings of the Tenth IEEE International Conference on Computer Vision (ICCV 2005)*, vol. 2. https://www.geometrie.tuwien.ac.at/ig/publications/oldpub/2005/hopsw_line_05/hopsw_line_05.html
- Horn, B. K. P. (1987). Closed-form solution of absolute orientation using unit quaternions. *Journal of the Optical Society of America A*, 4, 629–642. https://doi.org/10.1364/JOSAA.4.000629
- Pottmann, H., & Randrup, T. (1998). Rotational and helical surface approximation for reverse engineering. *Computing*, 60, 307–322. https://doi.org/10.1007/BF02684378
- Raup, D. M. (1966). Geometric analysis of shell coiling: general problems. *Journal of Paleontology*, 40, 1178–1190.
- Tajika, A., & Klug, C. (2020). How many ontogenetic points are needed to accurately describe the ontogeny of a cephalopod conch? A case study of the modern nautilid *Nautilus pompilius*. *PeerJ*, 8, e8849. https://doi.org/10.7717/peerj.8849
