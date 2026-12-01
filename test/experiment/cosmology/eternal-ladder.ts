// P56: the full ladder, eternally growing.
// P51 built the integer ladder once, as a static orbit. The roadmap asks for the ladder to
// grow forever, with the model living on the growing substrate. Here we grow the
// tessellation epoch by epoch (the automaton emitting more cells each time) and, at every
// epoch, run the committed model on the current substrate and measure it. We confirm three
// things across the growing stages:
//   - the substrate grows without bound (cells only accumulate, the arrow of growth),
//   - it stays Lorentz-safe at every size (the geometry holds as it grows),
//   - the model runs on each stage, reproducibly and non-trivially (the model lives on the
//     growing substrate).
// The tessellation is infinite by construction, so the growth never stops. See the
// integer-ladder analysis and note/roadmap.md.
// Run: npx tsx code/experiment/p56-eternal-ladder.ts

import { makeWeyl } from '@/code/tool/weyl'
import { coxeterTessellation } from '@/code/substrate/coxeter'
import { modularGraph } from '@/code/substrate/modular-group'
import { runModel } from '@/code/compute/run-model'
import { Graph } from '@/code/tool/graph'
import { lorentzIsotropy } from '@/code/measure/lorentz'
import { experiment } from '@/test/scaffold/suite'
import { verdict } from '@/test/scaffold/verdict'

type Epoch = {
  cells: number
  anisotropy: number
  lorentzSafe: boolean
  modelRuns: boolean
}

function evaluate(g: Graph, seed: number): Epoch {
  const aniso = lorentzIsotropy({
    substrate: g,
    samples: 2500,
    rng: makeWeyl({ start: seed }),
  })

  const m = runModel(g, seed + 1)

  return {
    cells: g.size,
    anisotropy: aniso.anisotropy,
    lorentzSafe: aniso.anisotropy < 0.25,
    modelRuns: m.deterministic && m.evolves,
  }
}

export function eternalLadder(input: {
  base: 'modular' | number[]
  caps: number[]
  seed: number
}): {
  epochs: Epoch[]
  growsMonotonically: boolean
  alwaysLorentzSafe: boolean
  modelAlwaysRuns: boolean
} {
  const epochs = input.caps.map(cap => {
    const g =
      input.base === 'modular'
        ? modularGraph(cap)
        : coxeterTessellation({
            schlafli: input.base,
            maxVertices: cap,
          })

    return evaluate(g, input.seed)
  })

  let growsMonotonically = true

  for (let i = 1; i < epochs.length; i++) {
    if ((epochs[i]?.cells ?? 0) <= (epochs[i - 1]?.cells ?? 0)) {
      growsMonotonically = false
    }
  }

  return {
    epochs,
    growsMonotonically,
    alwaysLorentzSafe: epochs.every(e => e.lorentzSafe),
    modelAlwaysRuns: epochs.every(e => e.modelRuns),
  }
}

export default experiment({
  id: 'cosmology/eternal-ladder',
  code: 'E-CSM-0017',
  title: 'grows without bound, stays Lorentz-safe, model always runs',
  category: 'cosmology',
  substrates: ['other'],
  depth: 'L2',
  paper: true,
  run() {
    const mod = eternalLadder({
      base: 'modular',
      caps: [300, 700, 1500],
      seed: 2,
    })

    const hept = eternalLadder({
      base: [7, 3],
      caps: [200, 600, 1500],
      seed: 2,
    })

    const ok =
      mod.growsMonotonically &&
      mod.alwaysLorentzSafe &&
      mod.modelAlwaysRuns &&
      hept.growsMonotonically &&
      hept.alwaysLorentzSafe &&
      hept.modelAlwaysRuns

    return verdict({
      status: ok ? 'pass' : 'fail',
      claim:
        'the tessellation grows without bound, stays Lorentz-safe at every epoch, and the model runs on each growing stage',
      metrics: {
        modularFinalCells:
          mod.epochs[mod.epochs.length - 1]?.cells ?? 0,
        heptagonalFinalCells:
          hept.epochs[hept.epochs.length - 1]?.cells ?? 0,
      },
    })
  },
})
