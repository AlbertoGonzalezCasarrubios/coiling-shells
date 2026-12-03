// Mutation testing of the pure modules (npm run mutation): Stryker changes the code
// in small ways (an operator, a constant, a condition) and checks that some test
// fails for each change. Every test file runs again for each change, with the code
// instrumented, which makes slow tests prohibitive (a first run over every pure module
// was estimated at 33–43 hours). So the fast tests run, with the properties of
// tests/properties.test.mjs but its two slow ones (PROPERTIES_QUICK=1), and the
// modules mutated are those they test well: not meinhardt.js, export3d.js,
// challenge.js and inverse.js, whose tests take from seconds to minutes each.
// The report goes to other/mutation/ (not versioned).
export default {
  testRunner: 'tap',
  tap: {
    testFiles: [
      'tests/raup.test.mjs',
      'tests/ornament.test.mjs',
      'tests/morphospace.test.mjs',
      'tests/presets.test.mjs',
      'tests/validation.test.mjs',
      'tests/imagefile.test.mjs',
      'tests/properties.test.mjs',
    ],
  },
  mutate: [
    'js/model/raup.js',
    'js/model/ornament.js',
    'js/model/mechanics.js',
    'js/model/morphospace.js',
    'js/model/numeric.js',
    'js/export/imagefile.js',
  ],
  coverageAnalysis: 'perTest',
  concurrency: 4,
  timeoutMS: 60000,
  dryRunTimeoutMinutes: 20,
  ignorePatterns: ['other', 'docs', 'node_modules', '.github'],
  tempDirName: 'other/.stryker-tmp',
  reporters: ['clear-text', 'progress', 'html', 'json'],
  htmlReporter: { fileName: 'other/mutation/index.html' },
  jsonReporter: { fileName: 'other/mutation/report.json' },
  thresholds: { high: 80, low: 60, break: null },
};
