// Fast core library conformance runner (unit tests of code/* primitives).
// Runs in seconds without executing the 1,800+ archival experiments in test/run.ts.

import { runConformance } from '@/test/suite/conformance'

const started = performance.now()
const { passed, failed } = runConformance()
const elapsedSec = ((performance.now() - started) / 1000).toFixed(2)

console.log(`\nconformance: ${passed} pass, ${failed} fail (${elapsedSec}s)`)

if (failed > 0) {
  process.exit(1)
}
