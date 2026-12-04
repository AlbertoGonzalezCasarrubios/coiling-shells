// Meinhardt's program for Oliva porphyria (OLIVA.BAS, published with Meinhardt 2009
// and on his program page: https://web.archive.org/web/20220818110544/https://www.eb.tuebingen.mpg.de/emeriti/hans-meinhardt/shell-program/),
// written again in JavaScript to compare the app's engine with it
// (docs/VALIDATION.md, Section 6). The algorithm is his, step by step:
//
// - kx = 630 cells with closed ends (no flux through the first and the last cell);
// - time steps of 1, KP = 12 steps per row of the record, KT + 1 = 461 rows;
// - a' = a(1 − r_a − 2D_a) + D_a(a_left + a_right) + z a²/(1 + s_a a²) / (s_b + b),
//   b' = b(1 − r_b/c − 2D_b) + D_b(b_left + b_right) + z a²/(1 + s_a a²),
//   with z = r_a (0.96 + 0.08 ρ) in each cell (ρ uniform in [0, 1)), and the hormone
//   c' = c(1 − r_c) + r_c ⟨a⟩ after every step;
// - initially a = 0, b = 0.1, c = 0.5, and a = 1 in about 30 cells, the first at cell 10
//   and the next 10–110 cells further on;
// - pigment where a > 0.5.
// The basal production BA = 0.1 is declared in the program but not used. The only
// change is the random generator: a seeded one instead of RANDOMIZE TIMER.
import { rng } from '../../js/model/numeric.js';

export const OLIVA_BAS = { kx: 630, KT: 460, KP: 12, DA: 0.015, RA: 0.1, SA: 0.25, DB: 0, RB: 0.014, SB: 0.1, RC: 0.1 };

/**
 * @param {number} seed
 * @param {Partial<typeof OLIVA_BAS>} [over]  other constants
 * @returns {{ a: Float32Array, rows: number, cols: number }}  the activator, one row per line of the record
 */
export function olivaBas(seed = 1, over = {}) {
  const P = { ...OLIVA_BAS, ...over };
  const { kx, KT, KP, DA, RA, SA, DB, RB, SB, RC } = P;
  const rand = rng(seed);
  const a = new Float64Array(kx + 2),
    b = new Float64Array(kx + 2),
    z = new Float64Array(kx + 2);
  for (let i = 1; i <= kx; i++) {
    a[i] = 0;
    b[i] = 0.1;
    z[i] = RA * (0.96 + 0.08 * rand());
  }
  let c = 0.5;
  // About 30 initially active cells (BASIC truncates i + 100·RND + 10 to an integer)
  for (let i = 10, j = 1; j <= 30; j++) {
    a[i] = 1;
    i = Math.round(i + 100 * rand() + 10);
    if (i > kx) break;
  }
  const DAC = 1 - RA - 2 * DA;
  let DBCC = 1 - RB - 2 * DB;
  const rows = KT + 1;
  const out = new Float32Array(rows * kx);
  for (let row = 0; row < rows; row++) {
    for (let it = 0; it < KP; it++) {
      let A1 = a[1],
        B1 = b[1];
      a[kx + 1] = a[kx];
      b[kx + 1] = b[kx];
      let BSA = 0;
      for (let i = 1; i <= kx; i++) {
        const AF = a[i],
          BF = b[i];
        const AQ = (z[i] * AF * AF) / (1 + SA * AF * AF);
        a[i] = AF * DAC + DA * (A1 + a[i + 1]) + AQ / (SB + BF);
        b[i] = BF * DBCC + DB * (B1 + b[i + 1]) + AQ;
        BSA += RC * AF;
        A1 = AF;
        B1 = BF;
      }
      c = c * (1 - RC) + BSA / kx;
      DBCC = 1 - 2 * DB - RB / c;
    }
    // One line of the record per row: row 0 is the start (the apex)
    for (let i = 1; i <= kx; i++) out[row * kx + i - 1] = a[i];
  }
  return { a: out, rows, cols: kx };
}
