# Validation of the shape model

How well the app's shells correspond to Raup's model and to measured shells. Every check below is an automated test in [`tests/validation.test.mjs`](../tests/validation.test.mjs), run on every push.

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
- **Presets.** The *Nautilus* preset (W = 3.2, T = 0) agrees with the measured *Nautilus* (W = 3.13) to within 3 %, and the clam preset (W = 100) lies within the range of the measured bivalves (W = 92–155).
- **Cephalopods.** Raup's elliptical aperture reproduces the measured planispiral shells almost exactly: their axial sections differ from it by 2.3 % at most.
- **Bivalves.** The sections differ by 2–12 %, because their aperture is tilted (φ up to 0.19); an ellipse free to turn in the axial plane would fit them to within 2.5 %.
- **Gastropods.** The sections of four of the five gastropods differ by 15–32 %. In their model the aperture is perpendicular to the spiral and tilted by φ (up to 0.30), so in a tall spire it cuts the axial plane obliquely, while Raup's aperture lies in that plane, with its axes parallel and perpendicular to the coiling axis. This is a known limit of Raup's model, which assumes that the aperture lies in a plane containing the axis (see the *What the model leaves out* section of the Theory pages), rather than an error of the app: the overall form (W and T) is reproduced exactly, the outline of the aperture only approximately.

## 3. What is not validated yet

- **Independent measurements.** The comparison above relies on the measurements of one study and on the conversion between two models. Measuring W, D, T and S directly on axial sections or CT scans of real shells, as Raup proposed, and comparing them with the shells generated by the app, would be a stronger test.
- **Pigmentation.** The patterns are compared with real shells by eye, as in Meinhardt's work; there is no quantitative measure of their likeness.
- **Ornament.** The relief is descriptive; its parameters (number, height and width of ribs, cords and spines) are not measured on real shells.

## References

- Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431
- Raup, D. M. (1966). Geometric analysis of shell coiling: general problems. *Journal of Paleontology*, 40, 1178–1190.
