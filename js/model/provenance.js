/**
 * Where every value of the presets (presets.js) comes from. Not used by the app:
 * it is read by the tests, which fail if a preset sets a value without a source,
 * and by docs/presets.mjs, which writes docs/PRESETS.md from it.
 *
 * Kinds of source:
 * - `measured`: measured on real specimens (a reference and the measurement);
 * - `published`: taken from a published model or program (a reference);
 * - `trait`: a qualitative trait of the real shell, e.g. sinistral, planispiral;
 * - `eye`: chosen by eye so that the shell or the pattern looks like the real one.
 */

/** @typedef {{ kind: 'measured' | 'published' | 'trait' | 'eye', ref?: keyof typeof REFERENCES, note?: string }} Source */

/** The references of the sources: a short form for the notes and the full one. */
export const REFERENCES = {
  CF2023: {
    short: 'Contreras-Figueroa & Aragón, 2023',
    full: 'Contreras-Figueroa, G., & Aragón, J. L. (2023). A mathematical model for mollusc shells based on parametric surfaces and the construction of theoretical morphospaces. *Diversity*, 15, 431. https://doi.org/10.3390/d15030431',
  },
  MK1987: {
    short: 'Meinhardt & Klingler, 1987',
    full: 'Meinhardt, H., & Klingler, M. (1987). A model for pattern formation on the shells of molluscs. *Journal of Theoretical Biology*, 126, 63–89. https://doi.org/10.1016/S0022-5193(87)80101-7',
  },
  M2009: {
    short: 'Meinhardt, 2009',
    full: 'Meinhardt, H. (2009). *The Algorithmic Beauty of Sea Shells* (4th ed.). Springer. https://doi.org/10.1007/978-3-540-92142-4',
  },
  SCAN: {
    short: 'Nautilus pompilius PRI 70573, 3D scan, VALIDATION.md Section 3',
    full: 'Nautilus pompilius PRI 70573, Paleontological Research Institution; 3D model by Emily Hauf, Digital Atlas of Ancient Life, CC0, https://sketchfab.com/3d-models/ff2344351c384ee4be2adb73c22250e7; measured with tools/validation/ (docs/VALIDATION.md, Section 3)',
  },
  NAU2012: {
    short: 'Noshita, Asami & Ubukata, 2012',
    full: 'Noshita, K., Asami, T., & Ubukata, T. (2012). Functional constraints on coiling geometry and aperture inclination in gastropods. *Paleobiology*, 38, 322–334. https://doi.org/10.1666/10060.1; data (Supplementary Table 1, CC0): https://doi.org/10.5281/zenodo.4938068, in tools/morphospace/data/gastropods-noshita-et-al-2012.csv',
  },
  OLIVA: {
    short: 'OLIVA.BAS',
    full: 'Meinhardt, H. OLIVA.BAS, one of the programs published with Meinhardt (2009); archived copy of his program page: https://web.archive.org/web/20220818110544/https://www.eb.tuebingen.mpg.de/emeriti/hans-meinhardt/shell-program/',
  },
};

/** @type {(note?: string, ref?: keyof typeof REFERENCES) => Source} */
const eye = (note, ref) => ({ kind: 'eye', ...(note && { note }), ...(ref && { ref }) });
/** @type {(note?: string) => Source} */
const trait = (note) => ({ kind: 'trait', ...(note && { note }) });
/** @type {(ref: keyof typeof REFERENCES, note?: string) => Source} */
const published = (ref, note) => ({ kind: 'published', ref, ...(note && { note }) });
/** @type {(ref: keyof typeof REFERENCES, note: string) => Source} */
const measured = (ref, note) => ({ kind: 'measured', ref, note });

const dextral = trait();
const planispiral = trait('planispiral: the whorls do not descend along the axis');
const oneShell = trait();
const noCoilDirection = trait('a planispiral shell has no coiling direction; the default');
const colours = eye();
/** Raup's aperture, for want of a measured inclination. */
const raupAperture = (note) => eye(note ?? "Raup's aperture: Noshita et al. (2012) measured no shell of this genus");
/** The inclinations measured by Noshita, Asami & Ubukata (2012): Γ and Δ in radians. */
const inclined = (note) => measured('NAU2012', note);
/** The sources of the two inclinations of a preset. */
const aperture = (/** @type {Source} */ s) => ({ apertureGamma: s, apertureDelta: s });
const noInclination = aperture(raupAperture());
const cephalopod = aperture(raupAperture("Raup's aperture: Noshita et al. (2012) measured only gastropods"));

/**
 * Shape presets (PRESETS): one source per parameter. `default` applies to the
 * parameters that are not listed.
 * @type {Record<string, { default: Source } & Record<string, Source>>}
 */
export const SHAPE_SOURCES = {
  caracol: {
    default: eye(),
    hand: dextral,
    mirror: oneShell,
    ...aperture(
      raupAperture(
        "Raup's aperture: with Γ −0.492 and Δ 0.524 of Helix pomatia (Noshita et al. 2012), the closest species they measured, the shell looked less like the real one",
      ),
    ),
  },
  turritella: {
    default: eye(),
    hand: dextral,
    mirror: oneShell,
    ...aperture(inclined('the mean of Turritella rubescens and T. fortilirata: Γ −0.479 and −0.446, Δ 0.358 and 0.492')),
  },
  trochus: {
    default: eye(),
    hand: dextral,
    mirror: oneShell,
    ...aperture(
      raupAperture(
        "Raup's aperture: Trochus erythraeus and T. maculatus have Δ 1.10 and 1.18 (Noshita et al. 2012), which with this preset's T and D parts the whorls (in their model D is −0.16 and −0.27 and the whorls touch)",
      ),
    ),
  },
  planorbis: {
    default: eye(),
    T: eye('almost planispiral: the whorls descend only slightly'),
    hand: trait('sinistral: planorbids are sinistral snails whose shell is carried upside down'),
    mirror: oneShell,
    ...aperture(
      raupAperture(
        "Raup's aperture: with Γ −0.738 and Δ −0.493 of Planorbarius corneus (Noshita et al. 2012), the only planorbid they measured, the whorl looked flattened into a wedge",
      ),
    ),
  },
  physa: {
    default: eye(),
    hand: trait('sinistral, as the real shell'),
    mirror: oneShell,
    ...aperture(inclined('Γ −0.719, Δ 0.223 of Physa acuta')),
  },
  peringia: { default: eye(), hand: dextral, mirror: oneShell, ...noInclination },
  nautilus: {
    default: eye(),
    W: measured('SCAN', 'W 3.05 (95 % interval 2.71–3.21); Contreras-Figueroa & Aragón (2023) measured 3.13 on Nautilus aff. N. cookanum'),
    D: measured('SCAN', "D −0.17: the section reaches the axis, which Raup's model draws as D = 0"),
    S: measured('SCAN', 'S 0.71 (0.68–0.74)'),
    T: measured('SCAN', 'T 0.02 (0.00–0.04): planispiral'),
    hand: noCoilDirection,
    mirror: oneShell,
    ...cephalopod,
  },
  ammonite: { default: eye(), T: planispiral, hand: noCoilDirection, mirror: oneShell, ...cephalopod },
  almeja: {
    default: eye(),
    W: measured('CF2023', 'within the range W = 92–155 measured on three fossil bivalves (Table 1, W = e^{2πb})'),
    turns: trait('a bivalve valve grows less than one whorl'),
    hand: trait('the two valves are mirror images; the default'),
    mirror: trait('two valves, mirror images of each other'),
    ...aperture(raupAperture("Raup's aperture: Noshita et al. (2012) measured only gastropods")),
  },
};

/**
 * Ornament presets (ORNAMENT_PRESETS): the source of the shape (`shapeFrom`
 * names the shape preset it reuses), of the inclinations of its aperture when it
 * has them, and of the relief.
 * @type {Record<string, { shapeFrom?: string, shape?: Source, aperture?: Source, orn?: Source }>}
 */
export const ORNAMENT_SOURCES = {
  smooth: {},
  epitonium: {
    shape: eye(),
    aperture: inclined('Γ −0.379, Δ 0.228 of Epitonium scalare, the only species of the genus they measured'),
    orn: eye('lamellar ribs that line up from whorl to whorl, as on Epitonium clathrus'),
  },
  turritella: { shapeFrom: 'turritella', orn: eye() },
  calliostoma: { shapeFrom: 'trochus', orn: eye() },
  cancellaria: {
    shape: eye(),
    aperture: inclined('the mean of Cancellaria nodulifera and C. spengleriana: Γ −0.432 and −0.687, Δ 0.462 and 0.365'),
    orn: eye(),
  },
  cerithium: {
    shape: eye(),
    aperture: raupAperture(
      "Raup's aperture: Cerithium nodulosus has Γ −0.369 and Δ −0.333 (Noshita et al. 2012), which with this shape fold the surface over itself",
    ),
    orn: eye(),
  },
  astraea: {
    shape: eye(),
    aperture: raupAperture("Raup's aperture: Astraea undosa has Δ 1.04 (Noshita et al. 2012), which with this shape parts the whorls"),
    orn: eye('peripheral triangular spines, as on Astraea heliotropium'),
  },
  dactylioceras: { shapeFrom: 'ammonite', orn: eye() },
  spinyAmmonite: { shape: eye(), orn: eye() },
  cerastoderma: { shapeFrom: 'almeja', orn: eye() },
  pitar: { shapeFrom: 'almeja', orn: eye('spines along the posterior margin, as on Pitar lupanaria') },
};

/**
 * Pattern presets (PATTERN_PRESETS) and the constants of the advanced controls
 * (MODEL_DEFAULTS): one source per parameter they set.
 * @type {Record<string, { default: Source } & Record<string, Source>>}
 */
export const PATTERN_SOURCES = {
  nautilus: {
    default: eye('the book does not give the constants'),
    model: published('M2009', 'activator–substrate oscillation, §4.1 and §4.5, Fig. 4.8'),
    grad: published('M2009', 'graded rates along the margin, Fig. 4.2'),
  },
  cepaea: {
    default: eye(),
    model: published('M2009', 'stable peaks by local self-enhancement and long-range inhibition, ch. 2'),
  },
  naticarius: { default: eye() },
  oliva: {
    default: published('OLIVA', 'DA .015, DB 0, RA .1, RB .014, SA .25, SB .1, RC .1, ±4 % source density, no basal production'),
    model: published('MK1987', 'activator–inhibitor with a hormone, eq. 2 and Fig. 8'),
    T: eye('long enough for triangles about as tall as they are wide'),
    insertion: eye(),
    size: eye('853 cells around the margin: his 630 cells cover one side of the shell'),
    amount: eye('lines about as thick as on the real shell'),
    base: colours,
    pigment: colours,
  },
  conus: {
    default: published('MK1987', 'Fig. 9: ρ = 0.1 ± 5 %, μ = 0.1, ν = 0.005, σ = 0.038, D_s = 0, ∂R/∂t = 0.05(Σa/n − R)'),
    Da: eye('not given in the paper; 0.005 reproduces its figure'),
    ba: eye('not given in the paper; 0.001 reproduces its figure'),
    kappa: eye('the paper has κ = 3, which ends in stripes on a whole shell; 2.5 keeps the triangles with any seed'),
    T: eye('triangles about as long as they are wide'),
    insertion: eye(),
    size: eye(),
    amount: eye('a low threshold, so that the steady activation is pigmented'),
    base: colours,
    pigment: colours,
  },
  'MODEL_DEFAULTS.AI': { default: eye('a demonstration set, not a species: oscillation and flames') },
  'MODEL_DEFAULTS.AS': { default: eye('a demonstration set, not a species: travelling waves and V shapes') },
};

/** The source of one parameter. */
export const sourceOf = (/** @type {{ default: Source } & Record<string, Source>} */ entry, /** @type {string} */ key) =>
  entry[key] ?? entry.default;
