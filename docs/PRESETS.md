# Where the presets come from

Every value of every preset, and where it comes from. This file is written by `npm run presets` from
[`js/model/presets.js`](../js/model/presets.js) and [`js/model/provenance.js`](../js/model/provenance.js);
a test fails if a preset sets a value without a source or if this file is out of date.

Each value is followed by the kind of its source:

- **M**, measured on real specimens;
- **P**, published: taken from a published model or program;
- **T**, a trait of the real shell (for example sinistral, or planispiral);
- **E**, chosen by eye so that the shell or the pattern looks like the real one.

Values chosen by eye are illustrations of the real shells, not measurements of particular specimens;
[VALIDATION.md](VALIDATION.md) compares the shape model with measured shells.

## Shapes

| Preset | W | D | T | S | turns | hand | mirror | Γ | Δ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `caracol` | 2.4 E | 0.08 E | 1.6 E | 1 E | 4.5 E | 1 T | no T | 0 E | 0 E |
| `turritella` | 1.3 E | 0.1 E | 6.5 E | 1 E | 14 E | 1 T | no T | -0.463 M | 0.425 M |
| `trochus` | 1.45 E | 0 E | 3 E | 0.6 E | 9 E | 1 T | no T | 0 E | 0 E |
| `planorbis` | 2.1 E | 0.3 E | 0.15 E | 1 E | 5 E | -1 T | no T | 0 E | 0 E |
| `physa` | 2.6 E | 0 E | 3 E | 1.5 E | 4.5 E | -1 T | no T | -0.719 M | 0.223 M |
| `peringia` | 1.8 E | 0 E | 3.8 E | 1.2 E | 6.5 E | 1 T | no T | 0 E | 0 E |
| `nautilus` | 3.05 M | 0 M | 0 M | 0.71 M | 4 E | 1 T | no T | 0 E | 0 E |
| `ammonite` | 1.9 E | 0.45 E | 0 T | 0.9 E | 7 E | 1 T | no T | 0 E | 0 E |
| `almeja` | 100 M | 0 E | 0.35 E | 1.1 E | 1 T | 1 T | yes T | 0 E | 0 E |

`hand` is 1 for dextral and −1 for sinistral shells; `mirror` adds the mirror valve of bivalves. Γ and Δ are the
horizontal and vertical inclinations of the aperture, in radians (0 is the aperture of Raup’s model); the turn of
the aperture in its plane, α, is 0 in every preset.

Notes:

- `caracol`, Γ, Δ: Raup's aperture: with Γ −0.492 and Δ 0.524 of Helix pomatia (Noshita et al. 2012), the closest species they measured, the shell looked less like the real one.
- `turritella`, Γ, Δ: the mean of Turritella rubescens and T. fortilirata: Γ −0.479 and −0.446, Δ 0.358 and 0.492 (Noshita, Asami & Ubukata, 2012).
- `trochus`, Γ, Δ: Raup's aperture: Trochus erythraeus and T. maculatus have Δ 1.10 and 1.18 (Noshita et al. 2012), which with this preset's T and D parts the whorls (in their model D is −0.16 and −0.27 and the whorls touch).
- `planorbis`, T: almost planispiral: the whorls descend only slightly.
- `planorbis`, hand: sinistral: planorbids are sinistral snails whose shell is carried upside down.
- `planorbis`, Γ, Δ: Raup's aperture: with Γ −0.738 and Δ −0.493 of Planorbarius corneus (Noshita et al. 2012), the only planorbid they measured, the whorl looked flattened into a wedge.
- `physa`, hand: sinistral, as the real shell.
- `physa`, Γ, Δ: Γ −0.719, Δ 0.223 of Physa acuta (Noshita, Asami & Ubukata, 2012).
- `peringia`, Γ, Δ: Raup's aperture: Noshita et al. (2012) measured no shell of this genus.
- `nautilus`, W: W 3.05 (95 % interval 2.71–3.21); Contreras-Figueroa & Aragón (2023) measured 3.13 on Nautilus aff. N. cookanum (Nautilus pompilius PRI 70573, 3D scan, VALIDATION.md Section 3).
- `nautilus`, D: D −0.17: the section reaches the axis, which Raup's model draws as D = 0 (Nautilus pompilius PRI 70573, 3D scan, VALIDATION.md Section 3).
- `nautilus`, T: T 0.02 (0.00–0.04): planispiral (Nautilus pompilius PRI 70573, 3D scan, VALIDATION.md Section 3).
- `nautilus`, S: S 0.71 (0.68–0.74) (Nautilus pompilius PRI 70573, 3D scan, VALIDATION.md Section 3).
- `nautilus`, hand: a planispiral shell has no coiling direction; the default.
- `nautilus`, Γ, Δ: Raup's aperture: Noshita et al. (2012) measured only gastropods.
- `ammonite`, T: planispiral: the whorls do not descend along the axis.
- `ammonite`, hand: a planispiral shell has no coiling direction; the default.
- `ammonite`, Γ, Δ: Raup's aperture: Noshita et al. (2012) measured only gastropods.
- `almeja`, W: within the range W = 92–155 measured on three fossil bivalves (Table 1, W = e^{2πb}) (Contreras-Figueroa & Aragón, 2023).
- `almeja`, turns: a bivalve valve grows less than one whorl.
- `almeja`, hand: the two valves are mirror images; the default.
- `almeja`, mirror: two valves, mirror images of each other.
- `almeja`, Γ, Δ: Raup's aperture: Noshita et al. (2012) measured only gastropods.

## Ornamented shells

| Preset | Shape | Relief |
| --- | --- | --- |
| `smooth` | the current shape | none |
| `epitonium` | W 1.4, D 0.15, T 5.2, S 1, turns 10, hand 1, mirror no E; Γ -0.379, Δ 0.228 M | ribN 10, ribH 0.25, ribW 0.12, ribSkew 0.3 E |
| `turritella` | the `turritella` shape preset | cordN 5, cordH 0.1, cordW 0.5 E |
| `calliostoma` | the `trochus` shape preset | cordN 7, cordH 0.04, cordW 0.4, keelH 0.14, keelW 0.08, keelPos 0 E |
| `cancellaria` | W 2.1, D 0.05, T 2.6, S 1.3, turns 6, hand 1, mirror no E; Γ -0.56, Δ 0.414 M | ribN 18, ribH 0.07, ribW 0.3, cordN 10, cordH 0.06, cordW 0.3 E |
| `cerithium` | W 1.55, D 0.05, T 5, S 1.15, turns 11, hand 1, mirror no E; Γ 0, Δ 0 E | ribN 12, ribH 0.16, ribW 0.45, cordN 6, cordH 0.12, cordW 0.5, nodules yes E |
| `astraea` | W 2.2, D 0.02, T 1.6, S 0.7, turns 4.5, hand 1, mirror no E; Γ 0, Δ 0 E | ribN 16, ribH 0.04, ribW 0.3, spineN 10, spineH 0.9, spineW 0.35, spinePos 0 E |
| `dactylioceras` | the `ammonite` shape preset | ribN 34, ribH 0.12, ribW 0.4 E |
| `spinyAmmonite` | W 2.3, D 0.3, T 0, S 1.15, turns 5, hand 1, mirror no E | ribN 12, ribH 0.1, ribW 0.4, spineN 12, spineH 0.55, spineW 0.35, spinePos 0.12, spineBoth yes E |
| `cerastoderma` | the `almeja` shape preset | cordN 24, cordH 0.07, cordW 0.7 E |
| `pitar` | the `almeja` shape preset | ribN 60, ribH 0.025, ribW 0.3, spineN 36, spineH 0.7, spineW 0.45, spinePos 0.25 E |

Notes:

- `epitonium`, Γ, Δ: Γ −0.379, Δ 0.228 of Epitonium scalare, the only species of the genus they measured (Noshita, Asami & Ubukata, 2012).
- `epitonium`, relief: lamellar ribs that line up from whorl to whorl, as on Epitonium clathrus.
- `cancellaria`, Γ, Δ: the mean of Cancellaria nodulifera and C. spengleriana: Γ −0.432 and −0.687, Δ 0.462 and 0.365 (Noshita, Asami & Ubukata, 2012).
- `cerithium`, Γ, Δ: Raup's aperture: Cerithium nodulosus has Γ −0.369 and Δ −0.333 (Noshita et al. 2012), which with this shape fold the surface over itself.
- `astraea`, Γ, Δ: Raup's aperture: Astraea undosa has Δ 1.04 (Noshita et al. 2012), which with this shape parts the whorls.
- `astraea`, relief: peripheral triangular spines, as on Astraea heliotropium.
- `pitar`, relief: spines along the posterior margin, as on Pitar lupanaria.

## Pigmentation patterns

The species presets and, in the last two columns, the constants loaded when the model is changed in the
advanced controls. A dash means that the preset keeps the default value of the app.

| Parameter | `nautilus` | `cepaea` | `naticarius` | `oliva` | `conus` | `AI` (default) | `AS` (default) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| model | `AS` P | `AI` P | `AI` E | `AI` P | `AS` P | `AI` E | `AS` E |
| Da | 0.007 E | 0.02 E | 0.05 E | 0.015 P | 0.005 E | 0.04 E | 0.01 E |
| D2 | 0 E | 12 E | 4 E | 0 P | 0 P | 0 E | 0 E |
| ra | 0.3 E | 0.01 E | 0.2 E | 0.1 P | 0.1 P | 0.24 E | 0.05 E |
| r2 | 0 E | 0.015 E | 0.1 E | 0.014 P | 0.005 P | 0.06 E | 0.002 E |
| kappa | 20 E | 0.4 E | 0 E | 0.25 P | 2.5 E | 2 E | 0 E |
| ba | 0.001 E | 0.005 E | 0.05 E | 0 P | 0.001 E | 0.05 E | 0 E |
| b2 | 0.045 E | 0 E | 0 E | 0 P | 0.038 P | 0 E | 0.02 E |
| noise | 0.2 E | 0.05 E | 0.1 E | 0.04 P | 0.05 P | 0.4 E | 0.4 E |
| globalCtl | 0 E | 0 E | 0 E | 0.1 P | 0.05 P | 0 E | 0.02 E |
| grad | 1 P | — | — | — | — | — | — |
| T | 12000 E | 3000 E | 3000 E | 55000 E | 45000 E | 3000 E | 8000 E |
| insertion | yes E | no E | yes E | yes E | yes E | yes E | no E |
| amount | 0.85 E | — | 0.65 E | 0.8 E | 0.85 E | 0.8 E | 0.6 E |
| base | `#f1e7d6` E | `#ecc95a` E | `#f4ead8` E | `#f1dcd6` E | `#f7f1e6` E | `#f1e7d6` E | `#efe3cf` E |
| pigment | `#9c4a1f` E | `#3a2216` E | `#8b4a24` E | `#4b1f2c` E | `#3b2116` E | `#9c4a1f` E | `#5a2d1e` E |
| size | — | — | 1.6 E | 0.3 E | 0.8 E | — | — |

Notes:

- `nautilus`, model: activator–substrate oscillation, §4.1 and §4.5, Fig. 4.8 (Meinhardt, 2009).
- `nautilus`, Da, D2, ra, r2, kappa, ba, b2, noise, globalCtl, T, insertion, amount, base, pigment: the book does not give the constants.
- `nautilus`, grad: graded rates along the margin, Fig. 4.2 (Meinhardt, 2009).
- `cepaea`, model: stable peaks by local self-enhancement and long-range inhibition, ch. 2 (Meinhardt, 2009).
- `oliva`, model: activator–inhibitor with a hormone, eq. 2 and Fig. 8 (Meinhardt & Klingler, 1987).
- `oliva`, Da, D2, ra, r2, kappa, ba, b2, noise, globalCtl: DA .015, DB 0, RA .1, RB .014, SA .25, SB .1, RC .1, ±4 % source density, no basal production (OLIVA.BAS).
- `oliva`, T: long enough for triangles about as tall as they are wide.
- `oliva`, size: 853 cells around the margin: his 630 cells cover one side of the shell.
- `oliva`, amount: lines about as thick as on the real shell.
- `conus`, model, D2, ra, r2, b2, noise, globalCtl: Fig. 9: ρ = 0.1 ± 5 %, μ = 0.1, ν = 0.005, σ = 0.038, D_s = 0, ∂R/∂t = 0.05(Σa/n − R) (Meinhardt & Klingler, 1987).
- `conus`, Da: not given in the paper; 0.005 reproduces its figure.
- `conus`, kappa: the paper has κ = 3, which ends in stripes on a whole shell; 2.5 keeps the triangles with any seed.
- `conus`, ba: not given in the paper; 0.001 reproduces its figure.
- `conus`, T: triangles about as long as they are wide.
- `conus`, amount: a low threshold, so that the steady activation is pigmented.
- `AI` (default), all values: a demonstration set, not a species: oscillation and flames.
- `AS` (default), all values: a demonstration set, not a species: travelling waves and V shapes.

## References

- Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431
- Meinhardt, H., & Klingler, M. (1987). A model for pattern formation on the shells of molluscs. *Journal of Theoretical Biology*, 126, 63–89. https://doi.org/10.1016/S0022-5193(87)80101-7
- Meinhardt, H. (2009). *The Algorithmic Beauty of Sea Shells* (4th ed.). Springer. https://doi.org/10.1007/978-3-540-92142-4
- Nautilus pompilius PRI 70573, Paleontological Research Institution; 3D model by Emily Hauf, Digital Atlas of Ancient Life, CC0, https://sketchfab.com/3d-models/ff2344351c384ee4be2adb73c22250e7; measured with tools/validation/ (docs/VALIDATION.md, Section 3)
- Noshita, K., Asami, T., & Ubukata, T. (2012). Functional constraints on coiling geometry and aperture inclination in gastropods. *Paleobiology*, 38, 322–334. https://doi.org/10.1666/10060.1; data (Supplementary Table 1, CC0): https://doi.org/10.5281/zenodo.4938068, in tools/morphospace/data/gastropods-noshita-et-al-2012.csv
- Meinhardt, H. OLIVA.BAS, one of the programs published with Meinhardt (2009); archived copy of his program page: https://web.archive.org/web/20220818110544/https://www.eb.tuebingen.mpg.de/emeriti/hans-meinhardt/shell-program/
