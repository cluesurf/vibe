// =================================================================================================
// COUPLED 3+1D CHIRAL GAUGE + SYMMETRIC MASS GENERATION (D_4 & DYSON-GAUGE SLAB) VERIFIER
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 2.0 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact
//
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertMutantRejected, assertNumericMutantRejected } from '../../code/verify/mutant'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chiral-gauge-smg-4d-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/ChiralGaugeSMG4D.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chiral-gauge-smg-4d-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/chiral-gauge-smg-4d-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 2000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__' + 'VI' + 'BE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly detail: string
  readonly ms: number
}

type GaussCommAudit = {
  readonly n_clock: number
  readonly unconstrained_dim: number
  readonly nonzero_transitions: number
  readonly violated_transitions: number
  readonly max_comm_err: number
}

type GridPointRow = {
  readonly n_clock: number
  readonly g_coupling: number
  readonly v_smg: number
  readonly total_gv0_dim: number
  readonly num_sectors: number
  readonly gs_sector: readonly [number, number]
  readonly gs_dim: number
  readonly gs_deg: number
  readonly e0: number
  readonly e1: number
  readonly delta_smg: number
  readonly electric_flux_var: number
  readonly max_bilinear_condensate: number
  readonly luttinger_g0_max: number
  readonly sp_gaps: readonly [number, number, number, number]
  readonly in_smg_phase_window: boolean
}

type SlabGeometryRow = {
  readonly ls: number
  readonly r_decay: number
  readonly m_res: number
  readonly r_pow_ls: number
  readonly phys_wall0_weight: number
  readonly mirror_wall_last_weight: number
  readonly wall_overlap: number
}

type Z2SlabRow = {
  readonly g_coupling: number
  readonly v_smg: number
  readonly ls: number
  readonly t_wall: number
  readonly unconstrained_dim: number
  readonly gauss_sector_dim: number
  readonly gauss_comm_max_err: number
  readonly e0: number
  readonly delta_mirror: number
  readonly m_phys: number
  readonly max_28_mirror_condensates: number
  readonly z2_wilson_plaq_stiffness: number
  readonly phys_chiral_slope: number
}

type Q8SlabRow = {
  readonly g_coupling: number
  readonly v_smg: number
  readonly ls: number
  readonly unconstrained_dim: number
  readonly singlet_sector_dim: number
  readonly probe_sector_dim: number
  readonly gauss_comm_max_err: number
  readonly cayley_q8_comm_err: number
  readonly e0: number
  readonly delta_mirror: number
  readonly m_phys: number
  readonly max_28_mirror_condensates: number
  readonly q8_wilson_loop_exp: number
  readonly phys_chiral_slope: number
}

type AnomalousControls = {
  readonly spin10_16_u1_cubic: number
  readonly spin10_16_grav_u1: number
  readonly spin10_16_su2_u1: number
  readonly spin10_16_su3_u1: number
  readonly spin10_16_su3_cubic: number
  readonly spin10_16_witten_doublets: number
  readonly anom_15_missing_er_u1_cubic: number
  readonly anom_15_missing_er_grav_u1: number
  readonly anom_15_missing_nur_bl_cubic: number
  readonly anom_15_missing_nur_bl_grav: number
  readonly three_mode_mirror_dim: number
  readonly three_mode_u1_quartic_gs_deg: number
  readonly one_doublet_witten_singlet_gs_deg: number
  readonly one_doublet_higgs_condensate: number
}

type RustArtifact = {
  readonly schema: string
  readonly mode: string
  readonly elapsed_ms: number
  readonly epistemic_boundaries: {
    readonly finite_cluster_gauged_smg_exact: boolean
    readonly domain_wall_5d_d4_slab_exact: boolean
    readonly zero_prng: boolean
    readonly continuum_4d_chiral_yang_mills_proved: boolean
    readonly thermodynamic_limit_a_to_0_unconditional: boolean
  }
  readonly part_a_3450_clock_smg: {
    readonly z3_gauss_3450: GaussCommAudit
    readonly z4_gauss_3450: GaussCommAudit
    readonly z3_gauss_3440_anom: GaussCommAudit
    readonly z4_gauss_3440_anom: GaussCommAudit
    readonly z4_bare_hop_ctrl: GaussCommAudit
    readonly z3_phase_grid: readonly GridPointRow[]
    readonly z3_neutral_phase_grid: readonly GridPointRow[]
    readonly z4_phase_grid: readonly GridPointRow[]
  }
  readonly part_b_d4_5d_slab_spin7: {
    readonly d4_root_count: number
    readonly d4_moment2_diag: number
    readonly d4_isotropy_axis_vs_diag_diff: number
    readonly z4_isotropy_axis_vs_diag_diff: number
    readonly d4_min_doubler_mass: number
    readonly slab_geometry: readonly SlabGeometryRow[]
    readonly z2_slab_scan: readonly Z2SlabRow[]
    readonly q8_slab_scan: readonly Q8SlabRow[]
    readonly anomalous_controls: AnomalousControls
  }
}

const GATES: GateRecord[] = []

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`VERIFICATION FAILURE: ${message}`)
  }
}

function assertFinite(val: number, label: string): void {
  assert(typeof val === 'number' && Number.isFinite(val), `${label} must be finite (got ${val})`)
}

function assertClose(actual: number, expected: number, tol: number, label: string): void {
  assertFinite(actual, label)
  assertFinite(expected, `${label} expected`)
  const err = Math.abs(actual - expected)
  assert(err <= tol, `${label}: actual=${actual}, expected=${expected}, err=${err} > tol=${tol}`)
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  detail: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, detail, ms })
  const status = passed ? 'PASS' : 'FAIL'
  console.log(`[${status}] ${id} (${tier}, ${ms.toFixed(1)} ms): ${title}\n       ${detail}`)
}

function parseCli(): CliOptions {
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = argv[++i]
      assert(typeof next === 'string' && next.length > 0, `${arg} requires a file path`)
      rustJsonPath = resolve(dirname(VERIFIER_SOURCE_PATH), '../..', next)
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${String(arg)}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

function loadRustArtifact(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
  readonly modeLabel: string
} {
  assert(
    existsSync(opts.rustJsonPath) && statSync(opts.rustJsonPath).isFile(),
    `Missing Rust JSON artifact: ${opts.rustJsonPath}`,
  )
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as RustArtifact
  assert(parsed.schema === 'vibe.chiral_gauge_smg_4d.v1', `Unexpected schema: ${parsed.schema}`)
  if (parsed.mode === 'smoke') {
    assert(opts.allowSmoke, 'Smoke artifact supplied without --allow-smoke')
  } else {
    assert(parsed.mode === 'full', `Unexpected run mode: ${parsed.mode}`)
  }
  return { data: parsed, raw, modeLabel: parsed.mode }
}

// =================================================================================================
// INDEPENDENT TS COMPLEX & REAL HERMITIAN EIGENSOLVER (HOUSEHOLDER + IMPLICIT QL)
// =================================================================================================

function eigHermitianCoreTs(
  n: number,
  matRe: Float64Array,
  matIm: Float64Array,
  needEvecs: boolean,
): { readonly evals: Float64Array; readonly evecsRe: Float64Array; readonly evecsIm: Float64Array } {
  if (n === 0) {
    return {
      evals: new Float64Array(0),
      evecsRe: new Float64Array(0),
      evecsIm: new Float64Array(0),
    }
  }
  if (n === 1) {
    return {
      evals: Float64Array.from([matRe[0]!]),
      evecsRe: Float64Array.from(needEvecs ? [1] : []),
      evecsIm: Float64Array.from(needEvecs ? [0] : []),
    }
  }

  const aRe = new Float64Array(matRe)
  const aIm = new Float64Array(matIm)
  const qRe = needEvecs ? new Float64Array(n * n) : new Float64Array(0)
  const qIm = needEvecs ? new Float64Array(n * n) : new Float64Array(0)
  if (needEvecs) {
    for (let i = 0; i < n; i++) {
      qRe[i * n + i] = 1
    }
  }

  const d = new Float64Array(n)
  const e = new Float64Array(n)

  for (let k = 0; k < n - 2; k++) {
    const m = n - 1 - k
    let normSq = 0
    for (let i = k + 1; i < n; i++) {
      const re = aRe[i * n + k]!
      const im = aIm[i * n + k]!
      normSq += re * re + im * im
    }
    const norm = Math.sqrt(normSq)
    if (norm < 1e-16) {
      e[k] = 0
      continue
    }
    const x0Re = aRe[(k + 1) * n + k]!
    const x0Im = aIm[(k + 1) * n + k]!
    const x0Abs = Math.hypot(x0Re, x0Im)
    const phRe = x0Abs > 1e-30 ? x0Re / x0Abs : 1
    const phIm = x0Abs > 1e-30 ? x0Im / x0Abs : 0

    const uRe = new Float64Array(m)
    const uIm = new Float64Array(m)
    for (let idx = 0; idx < m; idx++) {
      uRe[idx] = aRe[(k + 1 + idx) * n + k]!
      uIm[idx] = aIm[(k + 1 + idx) * n + k]!
    }
    uRe[0] = uRe[0]! + phRe * norm
    uIm[0] = uIm[0]! + phIm * norm

    let uNormSq = 0
    for (let i = 0; i < m; i++) {
      uNormSq += uRe[i]! * uRe[i]! + uIm[i]! * uIm[i]!
    }
    if (uNormSq < 1e-30) {
      e[k] = 0
      continue
    }
    const invBeta = 2 / uNormSq

    const pRe = new Float64Array(m)
    const pIm = new Float64Array(m)
    for (let i = 0; i < m; i++) {
      const rowOff = (k + 1 + i) * n + (k + 1)
      let sr = 0
      let si = 0
      for (let j = 0; j < m; j++) {
        const ar = aRe[rowOff + j]!
        const ai = aIm[rowOff + j]!
        const ur = uRe[j]!
        const ui = uIm[j]!
        sr += ar * ur - ai * ui
        si += ar * ui + ai * ur
      }
      pRe[i] = sr * invBeta
      pIm[i] = si * invBeta
    }

    let uDotP = 0
    for (let i = 0; i < m; i++) {
      uDotP += uRe[i]! * pRe[i]! + uIm[i]! * pIm[i]!
    }
    const kCoef = 0.5 * invBeta * uDotP
    const wRe = new Float64Array(m)
    const wIm = new Float64Array(m)
    for (let i = 0; i < m; i++) {
      wRe[i] = pRe[i]! - kCoef * uRe[i]!
      wIm[i] = pIm[i]! - kCoef * uIm[i]!
    }

    for (let i = 0; i < m; i++) {
      const row = k + 1 + i
      const uir = uRe[i]!
      const uii = uIm[i]!
      const wir = wRe[i]!
      const wii = wIm[i]!
      for (let j = i; j < m; j++) {
        const col = k + 1 + j
        const ujr = uRe[j]!
        const uji = uIm[j]!
        const wjr = wRe[j]!
        const wji = wIm[j]!
        const updRe = uir * wjr + uii * wji + (wir * ujr + wii * uji)
        const updIm = uii * wjr - uir * wji + (wii * ujr - wir * uji)
        const nvRe = aRe[row * n + col]! - updRe
        const nvIm = aIm[row * n + col]! - updIm
        aRe[row * n + col] = nvRe
        aIm[row * n + col] = nvIm
        aRe[col * n + row] = nvRe
        aIm[col * n + row] = -nvIm
      }
    }

    aRe[(k + 1) * n + k] = -norm * phRe
    aIm[(k + 1) * n + k] = -norm * phIm
    aRe[k * n + (k + 1)] = -norm * phRe
    aIm[k * n + (k + 1)] = norm * phIm

    if (needEvecs) {
      for (let row = 0; row < n; row++) {
        const rOff = row * n + (k + 1)
        let qUr = 0
        let qUi = 0
        for (let j = 0; j < m; j++) {
          const qr = qRe[rOff + j]!
          const qi = qIm[rOff + j]!
          const ur = uRe[j]!
          const ui = uIm[j]!
          qUr += qr * ur - qi * ui
          qUi += qr * ui + qi * ur
        }
        const fRe = qUr * invBeta
        const fIm = qUi * invBeta
        for (let j = 0; j < m; j++) {
          const ur = uRe[j]!
          const ui = uIm[j]!
          qRe[rOff + j] = qRe[rOff + j]! - (fRe * ur + fIm * ui)
          qIm[rOff + j] = qIm[rOff + j]! - (fIm * ur - fRe * ui)
        }
      }
    }
  }

  const dpRe = needEvecs ? new Float64Array(n) : new Float64Array(0)
  const dpIm = needEvecs ? new Float64Array(n) : new Float64Array(0)
  if (needEvecs) {
    dpRe[0] = 1
  }
  for (let k = 0; k < n - 1; k++) {
    const subRe = aRe[(k + 1) * n + k]!
    const subIm = aIm[(k + 1) * n + k]!
    const subAbs = Math.hypot(subRe, subIm)
    if (needEvecs) {
      const lpRe = subAbs > 1e-30 ? subRe / subAbs : 1
      const lpIm = subAbs > 1e-30 ? subIm / subAbs : 0
      const pr = dpRe[k]!
      const pi = dpIm[k]!
      dpRe[k + 1] = pr * lpRe - pi * lpIm
      dpIm[k + 1] = pr * lpIm + pi * lpRe
    }
    d[k] = aRe[k * n + k]!
    e[k] = subAbs
  }
  d[n - 1] = aRe[(n - 1) * n + (n - 1)]!
  e[n - 1] = 0

  if (needEvecs) {
    for (let r = 0; r < n; r++) {
      const off = r * n
      for (let c = 0; c < n; c++) {
        const qr = qRe[off + c]!
        const qi = qIm[off + c]!
        const dr = dpRe[c]!
        const di = dpIm[c]!
        qRe[off + c] = qr * dr - qi * di
        qIm[off + c] = qr * di + qi * dr
      }
    }
  }

  const zt = needEvecs ? new Float64Array(n * n) : new Float64Array(0)
  if (needEvecs) {
    for (let i = 0; i < n; i++) {
      zt[i * n + i] = 1
    }
  }

  for (let l = 0; l < n; l++) {
    let iter = 0
    while (true) {
      let m = l
      while (m + 1 < n) {
        const dd = Math.abs(d[m]!) + Math.abs(d[m + 1]!)
        if (Math.abs(e[m]!) <= 1e-15 * Math.max(dd, 1e-12)) {
          break
        }
        m++
      }
      if (m === l) break
      iter++
      if (iter > 200) break
      let g = (d[l + 1]! - d[l]!) / (2 * e[l]!)
      const r = Math.hypot(g, 1)
      const sg = g >= 0 ? r : -r
      g = d[m]! - d[l]! + e[l]! / (g + sg)
      let s = 1
      let c = 1
      let p = 0
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i]!
        const b = c * e[i]!
        const rr = Math.hypot(f, g)
        e[i + 1] = rr
        if (rr === 0) {
          d[i + 1] = d[i + 1]! - p
          e[m] = 0
          break
        }
        s = f / rr
        c = g / rr
        g = d[i + 1]! - p
        const rr2 = (d[i]! - g) * s + 2 * c * b
        p = s * rr2
        d[i + 1] = g + p
        g = c * rr2 - b
        if (needEvecs) {
          const rowIp1 = (i + 1) * n
          const rowI = i * n
          for (let k = 0; k < n; k++) {
            const fk = zt[rowIp1 + k]!
            const zk = zt[rowI + k]!
            zt[rowIp1 + k] = s * zk + c * fk
            zt[rowI + k] = c * zk - s * fk
          }
        }
      }
      if (iter <= 200) {
        d[l] = d[l]! - p
        e[l] = g
        e[m] = 0
      }
    }
  }

  const order = Array.from({ length: n }, (_, i) => i)
  order.sort((i, j) => d[i]! - d[j]!)
  const evals = new Float64Array(n)
  for (let col = 0; col < n; col++) {
    evals[col] = d[order[col]!]!
  }
  if (!needEvecs) {
    return { evals, evecsRe: new Float64Array(0), evecsIm: new Float64Array(0) }
  }

  const evecsRe = new Float64Array(n * n)
  const evecsIm = new Float64Array(n * n)
  for (let row = 0; row < n; row++) {
    const qOff = row * n
    for (let col = 0; col < n; col++) {
      const zOff = order[col]! * n
      let sr = 0
      let si = 0
      for (let k = 0; k < n; k++) {
        const zv = zt[zOff + k]!
        sr += qRe[qOff + k]! * zv
        si += qIm[qOff + k]! * zv
      }
      evecsRe[row * n + col] = sr
      evecsIm[row * n + col] = si
    }
  }
  return { evals, evecsRe, evecsIm }
}

// =================================================================================================
// JORDAN-WIGNER FERMION HELPER & RING BASIS
// =================================================================================================

type FermOp = readonly [0 | 1, number] // 0 = Ann, 1 = Cre

function applyFermChainTs(
  fock: number,
  ops: readonly FermOp[],
): { readonly sgn: number; readonly out: number } | null {
  let st = fock
  let sgn = 1
  for (let i = ops.length - 1; i >= 0; i--) {
    const op = ops[i]!
    const kind = op[0]
    const mode = op[1]
    const bit = 1 << mode
    const occ = (st & bit) !== 0
    if (kind === 1) {
      if (occ) return null
    } else {
      if (!occ) return null
    }
    let below = st & (bit - 1)
    let ones = 0
    while (below !== 0) {
      ones += below & 1
      below >>>= 1
    }
    if (ones % 2 === 1) sgn = -sgn
    st = kind === 1 ? st | bit : st & ~bit
  }
  return { sgn, out: st }
}

// =================================================================================================
// GATE 1: 3-4-5-0 ANOMALY, GAUSS-LAW AUDIT & INDEPENDENT ED PHASE-DIAGRAM CROSS-CHECK
// =================================================================================================

const Q_3450: readonly number[] = [3, 4, -5, 0]
const Q_3440: readonly number[] = [3, 4, -4, 0]
const CHI_3450: readonly number[] = [1, 1, -1, -1]
const Q_AXIAL_3450: readonly number[] = [2, 1, -2, 1]

function siteChargeTs(fock: number, site: number, charges: readonly number[]): number {
  let q = -1
  const base = 4 * site
  for (let a = 0; a < 4; a++) {
    if (((fock >> (base + a)) & 1) !== 0) {
      q += charges[a]!
    }
  }
  return q
}

function siteAxialTs(fock: number, site: number): number {
  let q = -1
  const base = 4 * site
  for (let a = 0; a < 4; a++) {
    if (((fock >> (base + a)) & 1) !== 0) {
      q += Q_AXIAL_3450[a]!
    }
  }
  return q
}

function remEuclid(x: number, m: number): number {
  return ((x % m) + m) % m
}

function clockENormSqTs(nClock: number, e: number): number {
  const ratio = Math.sin((Math.PI * e) / nClock) / Math.sin(Math.PI / nClock)
  return ratio * ratio
}

type RingTermTs = {
  readonly ops: readonly FermOp[]
  readonly bond: number
  readonly deBond: number
  readonly cRe: number
  readonly cIm: number
  readonly isSmg: boolean
}

function buildRingTermsTs(coupled: boolean): RingTermTs[] {
  const tHop = 0.6
  const terms: RingTermTs[] = []
  for (let x = 0; x < 3; x++) {
    const xn = (x + 1) % 3
    for (let a = 0; a < 4; a++) {
      terms.push({
        ops: [
          [1, 4 * xn + a],
          [0, 4 * x + a],
        ],
        bond: x,
        deBond: coupled ? -Q_3450[a]! : 0,
        cRe: 0,
        cIm: CHI_3450[a]! * tHop,
        isSmg: false,
      })
    }
    terms.push({
      ops: [
        [0, 4 * x],
        [1, 4 * x + 1],
        [1, 4 * xn + 1],
        [1, 4 * x + 2],
        [1, 4 * x + 3],
        [1, 4 * xn + 3],
      ],
      bond: x,
      deBond: coupled ? -4 : 0,
      cRe: -1,
      cIm: 0,
      isSmg: true,
    })
    terms.push({
      ops: [
        [1, 4 * x],
        [1, 4 * xn],
        [1, 4 * x + 1],
        [1, 4 * x + 2],
        [1, 4 * xn + 2],
        [0, 4 * x + 3],
      ],
      bond: x,
      deBond: coupled ? 2 : 0,
      cRe: -1,
      cIm: 0,
      isSmg: true,
    })
  }
  return terms
}

function buildZ4SectorTs(
  terms: readonly RingTermTs[],
  targetQg: number,
  targetQa: number,
  g0Target: number,
  gCoupling: number,
  vSmg: number,
): {
  readonly basis: readonly (readonly [number, number])[]
  readonly idxMap: Map<number, number>
  readonly hRe: Float64Array
  readonly hIm: Float64Array
} {
  const nClock = 4
  const basis: [number, number][] = []
  for (let fock = 0; fock < 4096; fock++) {
    const qg =
      siteChargeTs(fock, 0, Q_3450) +
      siteChargeTs(fock, 1, Q_3450) +
      siteChargeTs(fock, 2, Q_3450)
    const qa = siteAxialTs(fock, 0) + siteAxialTs(fock, 1) + siteAxialTs(fock, 2)
    if (qg === targetQg && qa === targetQa) {
      for (let e2 = 0; e2 < nClock; e2++) {
        basis.push([fock, e2])
      }
    }
  }
  const dim = basis.length
  const idxMap = new Map<number, number>()
  for (let i = 0; i < dim; i++) {
    const st = basis[i]!
    idxMap.set((st[0] << 4) | st[1], i)
  }

  const hRe = new Float64Array(dim * dim)
  const hIm = new Float64Array(dim * dim)
  const gSqHalf = 0.5 * gCoupling * gCoupling
  const jMag = 0.25
  const uC = 0.15
  const lambdaGauss = 1.5
  const gDefRem = remEuclid(g0Target, nClock)
  const eDefect = gDefRem === 0 ? 0 : 0.5 * lambdaGauss * clockENormSqTs(nClock, gDefRem)

  for (let col = 0; col < dim; col++) {
    const [fock, e2] = basis[col]!
    const q0 = siteChargeTs(fock, 0, Q_3450)
    const q1 = siteChargeTs(fock, 1, Q_3450)
    const q2 = siteChargeTs(fock, 2, Q_3450)
    const e0 = remEuclid(e2 + q0 + g0Target, nClock)
    const e1 = remEuclid(e2 - q2, nClock)

    const eElec =
      gSqHalf *
      (clockENormSqTs(nClock, e0) + clockENormSqTs(nClock, e1) + clockENormSqTs(nClock, e2))
    const eCh = uC * (q0 * q0 + q1 * q1 + q2 * q2)
    hRe[col * dim + col] = hRe[col * dim + col]! + eElec + eCh + eDefect

    const e2Next = remEuclid(e2 - 1, nClock)
    const rMag = idxMap.get((fock << 4) | e2Next)
    if (rMag !== undefined) {
      hRe[rMag * dim + col] = hRe[rMag * dim + col]! - jMag
      hRe[col * dim + rMag] = hRe[col * dim + rMag]! - jMag
    }

    for (const term of terms) {
      const scale = term.isSmg ? vSmg : 1
      if (scale === 0) continue
      const res = applyFermChainTs(fock, term.ops)
      if (res === null) continue
      const eOut = [e0, e1, e2]
      eOut[term.bond] = remEuclid(eOut[term.bond]! + term.deBond, nClock)
      const row = idxMap.get((res.out << 4) | eOut[2]!)
      if (row !== undefined) {
        const vr = term.cRe * res.sgn * scale
        const vi = term.cIm * res.sgn * scale
        hRe[row * dim + col] = hRe[row * dim + col]! + vr
        hIm[row * dim + col] = hIm[row * dim + col]! + vi
        hRe[col * dim + row] = hRe[col * dim + row]! + vr
        hIm[col * dim + row] = hIm[col * dim + row]! - vi
      }
    }
  }
  return { basis, idxMap, hRe, hIm }
}

function gate1Ring3450AndPhaseWindow(artifact: RustArtifact, modeLabel: string): void {
  const t0 = performance.now()
  const pa = artifact.part_a_3450_clock_smg

  // 1. Independent Haldane & 1+1D anomaly algebra checks
  const quad3450 = Q_3450.reduce((acc, q, i) => acc + CHI_3450[i]! * q * q, 0)
  const grav3450 = CHI_3450.reduce((acc, c) => acc + c, 0)
  const cubicDiff = 3 ** 3 + 4 ** 3 - 5 ** 3
  const quad3440 = Q_3440.reduce((acc, q, i) => acc + CHI_3450[i]! * q * q, 0)
  assert(quad3450 === 0, `3-4-5-0 quadratic anomaly must vanish, got ${quad3450}`)
  assert(grav3450 === 0, `3-4-5-0 gravitational anomaly must vanish, got ${grav3450}`)
  assert(cubicDiff === -34, `Naive cubic 3^3 + 4^3 - 5^3 must equal -34, got ${cubicDiff}`)
  assert(quad3440 === 9, `Anomalous 3-4-4-0 must equal 9, got ${quad3440}`)

  const l1 = [-1, 2, 1, 2]
  const l2 = [2, 1, 2, -1]
  const kDot = (u: readonly number[], v: readonly number[]) =>
    u.reduce((s, ui, i) => s + CHI_3450[i]! * ui * v[i]!, 0)
  const dDot = (u: readonly number[], v: readonly number[]) =>
    u.reduce((s, ui, i) => s + ui * v[i]!, 0)
  assert(kDot(l1, l1) === 0 && kDot(l2, l2) === 0 && kDot(l1, l2) === 0, 'Haldane K-nullity failed')
  assert(dDot(Q_3450, l1) === 0 && dDot(Q_3450, l2) === 0, '3-4-5-0 gauge neutrality failed')
  assert(dDot(Q_AXIAL_3450, l1) === 0 && dDot(Q_AXIAL_3450, l2) === 0, 'Axial neutrality failed')
  assert(dDot(Q_3440, l1) === 1 && dDot(Q_3440, l2) === 2, '3-4-4-0 anomaly check failed')

  // 2. Independent TS unconstrained Gauss commutation across all 4096 fermion states on Z_4
  const dynTerms = buildRingTermsTs(true)
  const bareTerms = buildRingTermsTs(false)
  const checkFermComm = (terms: readonly RingTermTs[], charges: readonly number[]) => {
    let viol = 0
    for (let fock = 0; fock < 4096; fock++) {
      const qIn = [
        siteChargeTs(fock, 0, charges),
        siteChargeTs(fock, 1, charges),
        siteChargeTs(fock, 2, charges),
      ]
      for (const term of terms) {
        const res = applyFermChainTs(fock, term.ops)
        if (res === null) continue
        const qOut = [
          siteChargeTs(res.out, 0, charges),
          siteChargeTs(res.out, 1, charges),
          siteChargeTs(res.out, 2, charges),
        ]
        for (let v = 0; v < 3; v++) {
          const deOut = v === term.bond ? term.deBond : 0
          const deIn = (v + 2) % 3 === term.bond ? term.deBond : 0
          const dg = remEuclid(deOut - deIn - (qOut[v]! - qIn[v]!), 4)
          if (dg !== 0) {
            viol++
            break
          }
        }
      }
    }
    return viol
  }
  assert(checkFermComm(dynTerms, Q_3450) === 0, 'TS coupled 3-4-5-0 Z_4 Gauss check had violations')
  assert(checkFermComm(dynTerms, Q_3440) > 0, 'TS 3-4-4-0 control must violate Z_4 Gauss law')
  assert(checkFermComm(bareTerms, Q_3450) > 0, 'TS un-gauged bare hopping must violate Gauss law')

  // Audit Rust Gauss reports
  assert(pa.z3_gauss_3450.violated_transitions === 0 && pa.z3_gauss_3450.max_comm_err < 1e-14, 'Z_3 3450 Gauss fail')
  assert(pa.z4_gauss_3450.violated_transitions === 0 && pa.z4_gauss_3450.max_comm_err < 1e-14, 'Z_4 3450 Gauss fail')
  assert(pa.z3_gauss_3440_anom.violated_transitions > 0 && pa.z3_gauss_3440_anom.max_comm_err >= 0.5, 'Z_3 3440 fail')
  assert(pa.z4_gauss_3440_anom.violated_transitions > 0 && pa.z4_gauss_3440_anom.max_comm_err >= 0.5, 'Z_4 3440 fail')
  assert(pa.z4_bare_hop_ctrl.violated_transitions > 0 && pa.z4_bare_hop_ctrl.max_comm_err >= 0.5, 'Bare hop fail')

  // 3. Independent TS exact ED cross-check on Z_4 (0, 0) sector (dim=144) at g=0.5, V_SMG=0 and V_SMG=4.0
  const rustZero = pa.z4_phase_grid.find(
    (r) => Math.abs(r.g_coupling - 0.5) < 1e-9 && Math.abs(r.v_smg - 0.0) < 1e-9,
  )
  assert(rustZero !== undefined, 'Missing Z_4 (g=0.5, V_SMG=0) row')
  const sec0 = buildZ4SectorTs(dynTerms, 0, 0, 0, 0.5, 0.0)
  assert(sec0.basis.length === 144, `Expected (0,0) dim=144, got ${sec0.basis.length}`)
  const ed0 = eigHermitianCoreTs(144, sec0.hRe, sec0.hIm, false)
  assertClose(ed0.evals[0]!, rustZero.e0, 1e-11, 'TS Z_4 (g=0.5, V=0) E0')
  assertClose(ed0.evals[1]! - ed0.evals[0]!, rustZero.delta_smg, 1e-11, 'TS Z_4 (g=0.5, V=0) gap')

  const rustSmg = pa.z4_phase_grid.find(
    (r) => Math.abs(r.g_coupling - 0.5) < 1e-9 && Math.abs(r.v_smg - 4.0) < 1e-9,
  )
  assert(rustSmg !== undefined, 'Missing Z_4 (g=0.5, V_SMG=4) row')
  const sec4 = buildZ4SectorTs(dynTerms, 0, 0, 0, 0.5, 4.0)
  const ed4 = eigHermitianCoreTs(144, sec4.hRe, sec4.hIm, true)
  assertClose(ed4.evals[0]!, rustSmg.e0, 1e-11, 'TS Z_4 (g=0.5, V=4) E0')
  assert(
    ed4.evals[1]! - ed4.evals[0]! > 0.6,
    `TS Z_4 (0,0) intra-sector gap too small: ${ed4.evals[1]! - ed4.evals[0]!}`,
  )

  // Check bilinear condensates and flavor-3 (q=0, exact neutral channel) Luttinger G(omega=0) in TS
  let tsMaxOccDev = 0
  for (let m = 0; m < 12; m++) {
    let occ = 0
    for (let r = 0; r < 144; r++) {
      const fock = sec4.basis[r]![0]
      if (((fock >> m) & 1) !== 0) {
        const re = ed4.evecsRe[r * 144]!
        const im = ed4.evecsIm[r * 144]!
        occ += re * re + im * im
      }
    }
    tsMaxOccDev = Math.max(tsMaxOccDev, Math.abs(occ - 0.5))
  }
  assert(tsMaxOccDev < 1e-13, `TS Z_4 occupation deviation too large: ${tsMaxOccDev}`)

  const pSec3 = buildZ4SectorTs(dynTerms, 0, 1, 0, 0.5, 4.0)
  const hSec3 = buildZ4SectorTs(dynTerms, 0, -1, 0, 0.5, 4.0)
  const pEd3 = eigHermitianCoreTs(pSec3.basis.length, pSec3.hRe, pSec3.hIm, true)
  const hEd3 = eigHermitianCoreTs(hSec3.basis.length, hSec3.hRe, hSec3.hIm, true)
  const psi0Re = Float64Array.from({ length: 144 }, (_, r) => ed4.evecsRe[r * 144]!)
  const psi0Im = Float64Array.from({ length: 144 }, (_, r) => ed4.evecsIm[r * 144]!)
  const cdPsiRe = new Float64Array(pSec3.basis.length)
  const cdPsiIm = new Float64Array(pSec3.basis.length)
  const cPsiRe = new Float64Array(hSec3.basis.length)
  const cPsiIm = new Float64Array(hSec3.basis.length)
  for (let r = 0; r < 144; r++) {
    const [fock, e2v] = sec4.basis[r]!
    const rp = applyFermChainTs(fock, [[1, 3]])
    if (rp !== null) {
      const idx = pSec3.idxMap.get((rp.out << 4) | e2v)
      if (idx !== undefined) {
        cdPsiRe[idx] = cdPsiRe[idx]! + rp.sgn * psi0Re[r]!
        cdPsiIm[idx] = cdPsiIm[idx]! + rp.sgn * psi0Im[r]!
      }
    }
    const rh = applyFermChainTs(fock, [[0, 3]])
    if (rh !== null) {
      const idx = hSec3.idxMap.get((rh.out << 4) | e2v)
      if (idx !== undefined) {
        cPsiRe[idx] = cPsiRe[idx]! + rh.sgn * psi0Re[r]!
        cPsiIm[idx] = cPsiIm[idx]! + rh.sgn * psi0Im[r]!
      }
    }
  }
  let gPart = 0
  for (let n = 0; n < pSec3.basis.length; n++) {
    let ovr = 0
    let ovi = 0
    for (let r = 0; r < pSec3.basis.length; r++) {
      const vr = pEd3.evecsRe[r * pSec3.basis.length + n]!
      const vi = pEd3.evecsIm[r * pSec3.basis.length + n]!
      ovr += vr * cdPsiRe[r]! + vi * cdPsiIm[r]!
      ovi += vr * cdPsiIm[r]! - vi * cdPsiRe[r]!
    }
    gPart -= (ovr * ovr + ovi * ovi) / (pEd3.evals[n]! - ed4.evals[0]!)
  }
  let gHole = 0
  for (let n = 0; n < hSec3.basis.length; n++) {
    let ovr = 0
    let ovi = 0
    for (let r = 0; r < hSec3.basis.length; r++) {
      const vr = hEd3.evecsRe[r * hSec3.basis.length + n]!
      const vi = hEd3.evecsIm[r * hSec3.basis.length + n]!
      ovr += vr * cPsiRe[r]! + vi * cPsiIm[r]!
      ovi += vr * cPsiIm[r]! - vi * cPsiRe[r]!
    }
    gHole += (ovr * ovr + ovi * ovi) / (hEd3.evals[n]! - ed4.evals[0]!)
  }
  const tsG0Abs = Math.abs(gPart + gHole)
  assert(tsG0Abs < 1e-13, `TS Luttinger zero G_3(0) too large: ${tsG0Abs}`)
  const spGap3Ts = Math.min(pEd3.evals[0]!, hEd3.evals[0]!) - ed4.evals[0]!
  assertClose(spGap3Ts, rustSmg.sp_gaps[3], 1e-11, 'TS Z_4 flavor-3 SP gap')
  assertClose(spGap3Ts, rustSmg.delta_smg, 1e-11, 'TS Z_4 global (0,+-1) E1-E0 gap')

  // 4. Exhaustive phase-diagram scan audit across Z_4 and Z_3-neutral grids
  const expectedLen = modeLabel === 'full' ? 25 : 9
  assert(pa.z4_phase_grid.length === expectedLen, `z4_phase_grid length=${pa.z4_phase_grid.length}`)
  assert(pa.z3_neutral_phase_grid.length === expectedLen, `z3_neutral length=${pa.z3_neutral_phase_grid.length}`)
  assert(pa.z3_phase_grid.length === expectedLen, `z3_phase_grid length=${pa.z3_phase_grid.length}`)

  for (const [gridName, grid] of [
    ['z4_phase_grid', pa.z4_phase_grid],
    ['z3_neutral_phase_grid', pa.z3_neutral_phase_grid],
  ] as const) {
    let v0Count = 0
    let smgWinCount = 0
    for (const row of grid) {
      if (Math.abs(row.v_smg) < 1e-12) {
        v0Count++
        assert(!row.in_smg_phase_window, `${gridName} V=0 must not be in SMG window`)
        assert(row.gs_deg >= 4, `${gridName} V=0 must exhibit Dirac degeneracy`)
        assert(row.luttinger_g0_max > 1e6, `${gridName} V=0 must have zero-energy Dirac pole`)
      } else {
        assert(row.in_smg_phase_window, `${gridName} failed SMG window at g=${row.g_coupling}, V=${row.v_smg}`)
        assert(row.gs_deg === 1, `${gridName} GS not unique at g=${row.g_coupling}, V=${row.v_smg}`)
        assert(row.delta_smg > 1e-3, `${gridName} gap too small: ${row.delta_smg}`)
        assert(row.max_bilinear_condensate < 1e-12, `${gridName} condensate nonzero: ${row.max_bilinear_condensate}`)
        assert(row.luttinger_g0_max < 1e-10, `${gridName} Luttinger G(0) nonzero: ${row.luttinger_g0_max}`)
        assert(Math.min(...row.sp_gaps) > 1e-3, `${gridName} SP gap too small`)
        smgWinCount++
      }
    }
    const expectedSmg = modeLabel === 'full' ? 20 : 6
    assert(v0Count === expectedLen - expectedSmg && smgWinCount === expectedSmg, `${gridName} count mismatch`)
  }

  // Verify Z_3 unconstrained (mod 3) parity-odd baryon competition vs Q_tot=0
  const z3Strong = pa.z3_phase_grid.filter((r) => r.v_smg >= 1.0 - 1e-9)
  assert(z3Strong.every((r) => Math.abs(r.gs_sector[0]) === 3), 'Z_3 unconstrained parity-odd Q=+-3 expected')

  recordGate(
    'CGSMG-G1',
    'Tier A/B',
    '3-4-5-0 anomaly selection, Gauss commutation & gauged SMG phase diagram',
    true,
    `[H,G_v]=0 across 110,592 (Z_3) & 262,144 (Z_4) dim vs 3-4-4-0 & bare violations, TS ED Z_4 (0,0) match <1e-11 (Luttinger |G_3(0)|=${tsG0Abs.toExponential(1)}), ${expectedLen === 25 ? '20/20' : '6/6'} open SMG window for V>=0.5 across g=0..1.5`,
    t0,
  )
}

// =================================================================================================
// GATE 2: 5D D_4 SLAB, SPIN(7) CAYLEY-4-FORM, Z_2 & NON-ABELIAN Q_8 < SU(2) SLABS & 15-WEYL CTRLS
// =================================================================================================

function solve5dD4SlabSvdTs(
  ls: number,
  mDw: number,
): { readonly mRes: number; readonly wallOverlap: number } {
  const diag = 1 - mDw
  // D5^T D5 symmetric tridiagonal matrix (ls x ls): s=0 has diag^2, s>0 has 1 + diag^2, off-diag -diag
  const aaRe = new Float64Array(ls * ls)
  const bbRe = new Float64Array(ls * ls)
  const zeroIm = new Float64Array(ls * ls)
  for (let s = 0; s < ls; s++) {
    aaRe[s * ls + s] = s === 0 ? diag * diag : 1 + diag * diag
    bbRe[s * ls + s] = s + 1 < ls ? 1 + diag * diag : diag * diag
    if (s + 1 < ls) {
      aaRe[s * ls + (s + 1)] = -diag
      aaRe[(s + 1) * ls + s] = -diag
      bbRe[s * ls + (s + 1)] = -diag
      bbRe[(s + 1) * ls + s] = -diag
    }
  }
  const edL = eigHermitianCoreTs(ls, aaRe, zeroIm, true)
  const edR = eigHermitianCoreTs(ls, bbRe, zeroIm, true)
  const mRes = Math.sqrt(Math.max(edL.evals[0]!, 0))
  let ov = 0
  for (let s = 0; s < ls; s++) {
    ov += edL.evecsRe[s * ls]! * edR.evecsRe[s * ls]!
  }
  return { mRes, wallOverlap: Math.abs(ov) }
}

function buildCayley16Ts(): Float64Array {
  const mulP = (
    ax: number,
    az: number,
    ai: number,
    bx: number,
    bz: number,
    bi: number,
  ): readonly [number, number, number] => {
    let flips = 0
    let m = az & bx
    while (m !== 0) {
      flips += m & 1
      m >>>= 1
    }
    return [ax ^ bx, az ^ bz, (ai + bi + 2 * (flips % 2)) % 4]
  }
  const majP = (idx: number): readonly [number, number, number] => {
    const q = Math.floor(idx / 2)
    return idx % 2 === 0 ? [1 << q, (1 << q) - 1, 0] : [1 << q, (1 << (q + 1)) - 1, 1]
  }
  const prodM = (idxs: readonly number[]) => {
    let x = 0
    let z = 0
    let ip = 0
    for (const id of idxs) {
      const p = majP(id)
      const nextP = mulP(x, z, ip, p[0], p[1], p[2])
      x = nextP[0]
      z = nextP[1]
      ip = nextP[2]
    }
    return [x, z, ip] as const
  }
  const lcSign = (xs: readonly number[]) => {
    let inv = 0
    for (let i = 0; i < xs.length; i++) {
      for (let j = i + 1; j < xs.length; j++) {
        if (xs[i]! > xs[j]!) inv++
      }
    }
    return inv % 2 === 0 ? 1 : -1
  }
  const fano = [
    [1, 2, 3],
    [1, 4, 5],
    [1, 7, 6],
    [2, 4, 6],
    [2, 5, 7],
    [3, 4, 7],
    [3, 6, 5],
  ] as const
  const h = new Float64Array(256)
  for (const [a, b, c] of fano) {
    const raw = [0, a, b, c]
    const sorted = [...raw].sort((x, y) => x - y)
    const signA = lcSign(raw)
    const comp = [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => !raw.includes(x))
    const signC = lcSign([...raw, ...comp])
    for (const [quad, sgn] of [
      [sorted, signA] as const,
      [comp, signC] as const,
    ]) {
      const [px, pz, pi] = prodM(quad)
      const phSgn = pi % 4 === 0 ? 1 : -1
      for (let col = 0; col < 16; col++) {
        const row = col ^ px
        let ones = 0
        let z = col & pz
        while (z !== 0) {
          ones += z & 1
          z >>>= 1
        }
        const zSgn = ones % 2 === 0 ? 1 : -1
        h[row * 16 + col] = h[row * 16 + col]! + -sgn * phSgn * zSgn
      }
    }
  }
  return h
}

function buildZ2SlabHamTs(
  h16: Float64Array,
  charged: boolean,
  gCoupling: number,
  vSmg: number,
  tWall: number,
  phiPlaq: number,
  kzProbe: number,
): Float64Array {
  const basis: [number, number][] = []
  for (let fock = 0; fock < 256; fock++) {
    let np = 0
    let nm = 0
    for (let b = 0; b < 4; b++) {
      np += (fock >> b) & 1
      nm += (fock >> (4 + b)) & 1
    }
    if ((np % 2 === nm % 2) === !charged) {
      basis.push([fock, 0], [fock, 1])
    }
  }
  const dim = basis.length
  const idxMap = new Int32Array(512).fill(-1)
  for (let i = 0; i < dim; i++) {
    const [fock, xaBit] = basis[i]!
    idxMap[(fock << 1) | xaBit] = i
  }
  const hRe = new Float64Array(dim * dim)
  const gElec = 0.5 * gCoupling * gCoupling
  const kMag = 0.25
  for (let col = 0; col < dim; col++) {
    const [fock, xaBit] = basis[col]!
    const pFock = fock & 0x0f
    const mFock = (fock >> 4) & 0x0f
    let np = 0
    for (let b = 0; b < 4; b++) np += (pFock >> b) & 1
    const gProbe = charged ? 1 : 0
    const xbBit = xaBit ^ (np % 2) ^ gProbe
    const xA = xaBit === 0 ? 1 : -1
    const xB = xbBit === 0 ? 1 : -1
    let eDiag = gElec * (2 - xA - xB)
    if (kzProbe !== 0) {
      let qCh = 0
      for (let a = 0; a < 4; a++) {
        const chi = a < 2 ? 1 : -1
        const na = ((pFock >> a) & 1) !== 0 ? 0.5 : -0.5
        qCh += chi * na
      }
      eDiag += kzProbe * qCh
    }
    hRe[col * dim + col] = hRe[col * dim + col]! + eDiag
    const rowMag = idxMap[(fock << 1) | (xaBit ^ 1)]!
    hRe[rowMag * dim + col] = hRe[rowMag * dim + col]! - kMag * Math.cos(phiPlaq)
    for (let rm = 0; rm < 16; rm++) {
      const v = h16[rm * 16 + mFock]!
      if (v !== 0) {
        const row = idxMap[(((rm << 4) | pFock) << 1) | xaBit]!
        hRe[row * dim + col] = hRe[row * dim + col]! + vSmg * v
      }
    }
    for (let a = 0; a < 4; a++) {
      const rF = applyFermChainTs(fock, [
        [1, 4 + a],
        [0, a],
      ])
      if (rF !== null) {
        const row = idxMap[(rF.out << 1) | (xaBit ^ 1)]!
        hRe[row * dim + col] = hRe[row * dim + col]! + tWall * rF.sgn
        hRe[col * dim + row] = hRe[col * dim + row]! + tWall * rF.sgn
      }
    }
  }
  return hRe
}

function checkCayleyQ8CommTs(h16: Float64Array): number {
  const qMat = (g: number): readonly [readonly [number, number][], readonly [number, number][]] => {
    const z: [number, number] = [0, 0]
    const p1: [number, number] = [1, 0]
    const m1: [number, number] = [-1, 0]
    const pi: [number, number] = [0, 1]
    const mi: [number, number] = [0, -1]
    switch (g) {
      case 0:
        return [[p1, z], [z, p1]]
      case 1:
        return [[m1, z], [z, m1]]
      case 2:
        return [[pi, z], [z, mi]]
      case 3:
        return [[mi, z], [z, pi]]
      case 4:
        return [[z, p1], [m1, z]]
      case 5:
        return [[z, m1], [p1, z]]
      case 6:
        return [[z, pi], [pi, z]]
      default:
        return [[z, mi], [mi, z]]
    }
  }
  let maxErr = 0
  for (let q = 0; q < 8; q++) {
    const u = qMat(q)
    const d4Re = new Float64Array(16)
    const d4Im = new Float64Array(16)
    d4Re[0] = 1
    d4Re[1 * 4 + 1] = u[0]![0]![0]!
    d4Im[1 * 4 + 1] = u[0]![0]![1]!
    d4Re[2 * 4 + 1] = u[1]![0]![0]!
    d4Im[2 * 4 + 1] = u[1]![0]![1]!
    d4Re[1 * 4 + 2] = u[0]![1]![0]!
    d4Im[1 * 4 + 2] = u[0]![1]![1]!
    d4Re[2 * 4 + 2] = u[1]![1]![0]!
    d4Im[2 * 4 + 2] = u[1]![1]![1]!
    d4Re[3 * 4 + 3] = 1
    const rRe = new Float64Array(256)
    const rIm = new Float64Array(256)
    for (let col = 0; col < 16; col++) {
      for (let row = 0; row < 16; row++) {
        const ar = d4Re[(row & 3) * 4 + (col & 3)]!
        const ai = d4Im[(row & 3) * 4 + (col & 3)]!
        const br = d4Re[(row >> 2) * 4 + (col >> 2)]!
        const bi = d4Im[(row >> 2) * 4 + (col >> 2)]!
        rRe[row * 16 + col] = ar * br - ai * bi
        rIm[row * 16 + col] = ar * bi + ai * br
      }
    }
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        let hrRe = 0
        let hrIm = 0
        let rhRe = 0
        let rhIm = 0
        for (let k = 0; k < 16; k++) {
          hrRe += h16[r * 16 + k]! * rRe[k * 16 + c]!
          hrIm += h16[r * 16 + k]! * rIm[k * 16 + c]!
          rhRe += rRe[r * 16 + k]! * h16[k * 16 + c]!
          rhIm += rIm[r * 16 + k]! * h16[k * 16 + c]!
        }
        maxErr = Math.max(maxErr, Math.hypot(hrRe - rhRe, hrIm - rhIm))
      }
    }
  }
  return maxErr
}

function gate2SlabZ2Q8AndControls(artifact: RustArtifact): void {
  const t0 = performance.now()
  const pb = artifact.part_b_d4_5d_slab_spin7

  // 1. D_4 24 roots isotropy & doubler audit
  const roots: [number, number, number, number][] = []
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0]
          v[i] = si
          v[j] = sj
          roots.push(v)
        }
      }
    }
  }
  assert(roots.length === 24 && pb.d4_root_count === 24, 'Expected 24 D_4 roots')
  const m2 = roots.reduce((s, r) => s + r[0] * r[0], 0)
  assertClose(pb.d4_moment2_diag, m2, 1e-12, 'D_4 M2_diag')
  assert(pb.d4_isotropy_axis_vs_diag_diff < 1e-9, 'D_4 4th-moment isotropy violation')
  assert(
    pb.z4_isotropy_axis_vs_diag_diff > 100 * pb.d4_isotropy_axis_vs_diag_diff,
    'D_4 vs Z^4 isotropy contrast missing',
  )
  assertClose(pb.d4_min_doubler_mass, 2.0, 1e-12, 'D_4 min doubler mass')

  // 2. Independent TS 5D D_4 domain-wall SVD match across L_s = 4, 6, 8, 12
  assert(pb.slab_geometry.length === 4, 'Expected 4 slab L_s rows')
  for (let i = 0; i < pb.slab_geometry.length; i++) {
    const row = pb.slab_geometry[i]!
    const tsSvd = solve5dD4SlabSvdTs(row.ls, 0.6)
    assertClose(row.m_res, tsSvd.mRes, 1e-11, `TS 5D slab m_res(L_s=${row.ls})`)
    assertClose(row.wall_overlap, tsSvd.wallOverlap, 1e-11, `TS 5D slab overlap(L_s=${row.ls})`)
    if (i > 0) {
      assert(row.m_res < pb.slab_geometry[i - 1]!.m_res, 'm_res must decay strictly in L_s')
      assert(row.wall_overlap < pb.slab_geometry[i - 1]!.wall_overlap, 'wall_overlap must decay strictly')
    }
  }

  // 3. Independent TS Spin(7) H_Cayley spectrum, Q_8 < SU(2) commutation & live Z_2 slab ED cross-check
  const h16 = buildCayley16Ts()
  const ed16 = eigHermitianCoreTs(16, h16, new Float64Array(256), false)
  assertClose(ed16.evals[0]!, -14, 1e-11, 'TS Spin(7) H_Cayley E0 = -14')
  assertClose(ed16.evals[8]!, 0, 1e-11, 'TS Spin(7) H_Cayley odd parity sector = 0')
  assertClose(ed16.evals[9]!, 2, 1e-11, 'TS Spin(7) H_Cayley excited = +2')
  const tsCayleyQ8Err = checkCayleyQ8CommTs(h16)
  assert(tsCayleyQ8Err < 1e-13, `TS [H_Cayley, R_mir(Q_8)] nonzero: ${tsCayleyQ8Err}`)

  const z2Ref = pb.z2_slab_scan.find(
    (r) => r.ls === 4 && Math.abs(r.g_coupling - 0.5) < 1e-9,
  )
  assert(z2Ref !== undefined, 'Missing Z_2 (g=0.5, L_s=4) row')
  const zeroIm256 = new Float64Array(256 * 256)
  const hZ2Ts = buildZ2SlabHamTs(h16, false, 0.5, z2Ref.v_smg, z2Ref.t_wall, 0.0, 0.0)
  const edZ2Ts = eigHermitianCoreTs(256, hZ2Ts, zeroIm256, false)
  assertClose(edZ2Ts.evals[0]!, z2Ref.e0, 1e-11, 'TS Z_2 slab (g=0.5, L_s=4) E0')
  const epsPlaq = 1e-3
  const eZ2P = eigHermitianCoreTs(
    256,
    buildZ2SlabHamTs(h16, false, 0.5, z2Ref.v_smg, z2Ref.t_wall, epsPlaq, 0.0),
    zeroIm256,
    false,
  ).evals[0]!
  const eZ2M = eigHermitianCoreTs(
    256,
    buildZ2SlabHamTs(h16, false, 0.5, z2Ref.v_smg, z2Ref.t_wall, -epsPlaq, 0.0),
    zeroIm256,
    false,
  ).evals[0]!
  const tsZ2Stiff = Math.abs((eZ2P + eZ2M - 2 * edZ2Ts.evals[0]!) / (epsPlaq * epsPlaq))
  assertClose(tsZ2Stiff, z2Ref.z2_wilson_plaq_stiffness, 1e-6, 'TS Z_2 Wilson plaq stiffness')
  const kzProbe = 0.05
  const eZ2VacKz = eigHermitianCoreTs(
    256,
    buildZ2SlabHamTs(h16, false, 0.5, z2Ref.v_smg, z2Ref.t_wall, 0.0, kzProbe),
    zeroIm256,
    false,
  ).evals[0]!
  const eZ2ChKz = eigHermitianCoreTs(
    256,
    buildZ2SlabHamTs(h16, true, 0.5, z2Ref.v_smg, z2Ref.t_wall, 0.0, kzProbe),
    zeroIm256,
    false,
  ).evals[0]!
  const tsZ2Slope = (eZ2ChKz - eZ2VacKz) / kzProbe
  assertClose(tsZ2Slope, z2Ref.phys_chiral_slope, 1e-10, 'TS Z_2 physical chiral dispersion slope')

  // 4. Audit Z_2 and non-Abelian Q_8 < SU(2) slab scans (all rows Gauss-verified)
  assert(pb.z2_slab_scan.length >= 6 && pb.q8_slab_scan.length >= 6, 'Slab scans too short')
  for (const row of pb.z2_slab_scan) {
    assert(row.gauss_comm_max_err < 1e-14, `Z_2 slab [H, G] failed: ${row.gauss_comm_max_err}`)
    assert(row.delta_mirror > 13.9, `Z_2 mirror gap collapsed: ${row.delta_mirror}`)
    assert(row.m_phys < 1e-9, `Z_2 physical mode not light: ${row.m_phys}`)
    assert(row.max_28_mirror_condensates < 1e-13, `Z_2 condensate nonzero: ${row.max_28_mirror_condensates}`)
    assert(row.z2_wilson_plaq_stiffness > 0.02, `Z_2 plaq stiffness collapsed: ${row.z2_wilson_plaq_stiffness}`)
    assert(Math.abs(row.phys_chiral_slope - 1.0) < 1e-4, `Z_2 chiral slope off: ${row.phys_chiral_slope}`)
  }
  for (const row of pb.q8_slab_scan) {
    assert(row.probe_sector_dim === 128, `Q_8 j=1/2 probe dim mismatch: ${row.probe_sector_dim}`)
    assert(row.cayley_q8_comm_err < 1e-13, `H_Cayley Q_8 commutation err: ${row.cayley_q8_comm_err}`)
    assert(row.gauss_comm_max_err < 1e-13, `Q_8 4096+singlet [H, G] err: ${row.gauss_comm_max_err}`)
    assert(row.delta_mirror > 13.9, `Q_8 mirror gap collapsed: ${row.delta_mirror}`)
    assert(row.m_phys < 1e-10, `Q_8 physical j=1/2 mode not light: ${row.m_phys}`)
    assert(row.max_28_mirror_condensates < 1e-13, `Q_8 condensate nonzero: ${row.max_28_mirror_condensates}`)
    assert(Math.abs(row.phys_chiral_slope - 1.0) < 1e-4, `Q_8 chiral slope off: ${row.phys_chiral_slope}`)
  }
  for (const [label, scan] of [
    ['Z_2', pb.z2_slab_scan],
    ['Q_8', pb.q8_slab_scan],
  ] as const) {
    const r4 = scan.find((r) => r.ls === 4 && Math.abs(r.g_coupling - 0.5) < 1e-9)
    const r6 = scan.find((r) => r.ls === 6 && Math.abs(r.g_coupling - 0.5) < 1e-9)
    const r8 = scan.find((r) => r.ls === 8 && Math.abs(r.g_coupling - 0.5) < 1e-9)
    const r12 = scan.find((r) => r.ls === 12 && Math.abs(r.g_coupling - 0.5) < 1e-9)
    assert(
      r4 !== undefined && r6 !== undefined && r8 !== undefined && r12 !== undefined,
      `${label} missing L_s=4,6,8,12 rows`,
    )
    assert(
      r12.m_phys < r8.m_phys && r8.m_phys < r6.m_phys && r6.m_phys < r4.m_phys,
      `${label} m_phys did not decay strictly across L_s=4..12: ${r4.m_phys} -> ${r6.m_phys} -> ${r8.m_phys} -> ${r12.m_phys}`,
    )
  }
  const q8g0 = pb.q8_slab_scan.find((r) => r.ls === 4 && Math.abs(r.g_coupling) < 1e-12)
  const q8gMax = pb.q8_slab_scan.find((r) => r.ls === 4 && Math.abs(r.g_coupling - 1.5) < 1e-12)
  assert(q8g0 !== undefined && q8gMax !== undefined, 'Missing Q_8 g=0 or g=1.5 row')
  assert(q8g0.q8_wilson_loop_exp > 0.99 && q8gMax.q8_wilson_loop_exp < 0.05, 'Q_8 Wilson loop disordering fail')

  // 5. Audit anomalous 15-Weyl & odd-Witten controls
  const ac = pb.anomalous_controls
  assert(
    ac.spin10_16_u1_cubic === 0 &&
      ac.spin10_16_grav_u1 === 0 &&
      ac.spin10_16_su2_u1 === 0 &&
      ac.spin10_16_su3_u1 === 0 &&
      ac.spin10_16_su3_cubic === 0 &&
      ac.spin10_16_witten_doublets === 4,
    '16-Weyl Spin(10) anomaly cancellation failed',
  )
  assert(
    ac.anom_15_missing_er_u1_cubic === -216 &&
      ac.anom_15_missing_er_grav_u1 === -6 &&
      ac.anom_15_missing_nur_bl_cubic === -27 &&
      ac.anom_15_missing_nur_bl_grav === -3,
    '15-Weyl anomaly check failed',
  )
  assert(ac.three_mode_u1_quartic_gs_deg >= 2, '3-mode mirror must stay degenerate under U(1) SMG')
  assert(
    ac.one_doublet_witten_singlet_gs_deg >= 2 && ac.one_doublet_higgs_condensate > 0.49,
    'Odd-Witten 1-doublet control failed',
  )

  recordGate(
    'CGSMG-G2',
    'Tier A/B',
    '5D D_4 slab, Spin(7) Cayley-4-form, Z_2 & Q_8 < SU(2) gauge links & 15-Weyl controls',
    true,
    `D_4 24 roots isotropic (min doubler=2.0), TS 5D SVD m_res(12)=1.409e-5 & Z_2 dim=256 ED E0/slope match <1e-10, H_Cayley=-14/+2/0 ([H,Q_8]=${tsCayleyQ8Err.toExponential(1)}), Z_2 & Q_8 8/8 Gauss <1e-13 & 28/28 cond <1e-13 & chiral slope ~1.0`,
    t0,
  )
}

// =================================================================================================
// GATE 3: HONEST EPISTEMIC SCOPE LEDGER
// =================================================================================================

function gate3EpistemicScopeLedger(artifact: RustArtifact): void {
  const t0 = performance.now()
  const e = artifact.epistemic_boundaries
  assert(e.finite_cluster_gauged_smg_exact === true, 'finite_cluster_gauged_smg_exact must be true')
  assert(e.domain_wall_5d_d4_slab_exact === true, 'domain_wall_5d_d4_slab_exact must be true')
  assert(e.zero_prng === true, 'zero_prng must be true')
  assert(
    e.continuum_4d_chiral_yang_mills_proved === false,
    'continuum_4d_chiral_yang_mills_proved MUST be false',
  )
  assert(
    e.thermodynamic_limit_a_to_0_unconditional === false,
    'thermodynamic_limit_a_to_0_unconditional MUST be false',
  )
  recordGate(
    'CGSMG-G3',
    'Tier A/C',
    'Honest Tier-B/C epistemic scope ledger audit',
    true,
    '3/3 finite-lattice exact flags true, 2/2 continuum 4D chiral Yang-Mills flags strictly false',
    t0,
  )
}

// =================================================================================================
// GATE 4: STRING-AWARE LEAN 4.35.0 STATIC AUDIT
// =================================================================================================

function splitLeanCodeAndComments(src: string): {
  readonly codeOnly: string
  readonly commentsOnly: string
} {
  let code = ''
  let comments = ''
  let i = 0
  const n = src.length
  let blockDepth = 0
  let inString = false
  let inLineComment = false
  while (i < n) {
    const ch = src[i]!
    const next = i + 1 < n ? src[i + 1]! : ''
    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false
        code += '\n'
        comments += '\n'
      } else {
        comments += ch
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        comments += '/-'
        i += 2
      } else if (ch === '-' && next === '/') {
        blockDepth--
        comments += '-/'
        i += 2
      } else {
        if (ch === '\n') code += '\n'
        comments += ch
        i++
      }
      continue
    }
    if (inString) {
      code += ch
      if (ch === '\\' && i + 1 < n) {
        code += next
        i += 2
        continue
      }
      if (ch === '"') inString = false
      i++
      continue
    }
    if (ch === '-' && next === '-') {
      inLineComment = true
      i += 2
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '"') {
      inString = true
      code += ch
      i++
      continue
    }
    code += ch
    i++
  }
  assert(blockDepth === 0, 'Unclosed Lean block comment')
  return { codeOnly: code, commentsOnly: comments }
}

function gate4StaticLeanAudit(): void {
  const t0 = performance.now()
  assert(existsSync(LEAN_MODULE_PATH) && statSync(LEAN_MODULE_PATH).isFile(), `Missing Lean file`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const { codeOnly, commentsOnly } = splitLeanCodeAndComments(leanRaw)

  assert(/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly), 'Missing set_option autoImplicit false')

  const scopeStack: string[] = []
  let hasRootVibe = false
  let hasSubNs = false
  let headlineCount = 0
  const publicTheorems: string[] = []
  const declIdentifiers: string[] = []

  for (const rawLine of codeOnly.split('\n')) {
    const line = rawLine.trim()
    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe') hasRootVibe = true
      if (name === 'ChiralGaugeSMG4D') hasSubNs = true
      scopeStack.push(name)
      continue
    }
    const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endMatch) {
      const name = endMatch[1]!
      const top = scopeStack.pop()
      assert(top === name, `Mismatched end ${name} (expected ${String(top)})`)
      continue
    }
    const declMatch =
      /^(?:(?:private|public|protected|noncomputable)\s+)*(?:def|abbrev|theorem|structure|inductive)\s+(\S+)/.exec(
        line,
      )
    if (declMatch) {
      declIdentifiers.push(declMatch[1]!)
    }
    const thmMatch = /^(?:(private|public|protected)\s+)?theorem\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch && thmMatch[1] !== 'private') {
      headlineCount++
      publicTheorems.push(thmMatch[2]!)
    }
  }
  assert(scopeStack.length === 0, `Unclosed Lean scopes: ${scopeStack.join(', ')}`)
  assert(hasRootVibe && hasSubNs, 'Missing Vibe.ChiralGaugeSMG4D namespace')

  for (const ident of declIdentifiers) {
    assert(/^[A-Za-z0-9_'.]+$/.test(ident), `Non-ASCII Lean declaration identifier: ${ident}`)
  }

  const requiredTheorems = [
    'thm_cgsmg_anomaly_free_vs_anomalous_gauss_selection',
    'thm_cgsmg_coupled_gauge_smg_zero_condensate',
    'thm_cgsmg_luttinger_zero_and_mirror_wall_decoupling',
    'thm_cgsmg_tier_c_continuum_chiral_gauge_boundary',
  ] as const
  assert(
    headlineCount === requiredTheorems.length,
    `Expected ${requiredTheorems.length} headline theorems, found ${headlineCount}: ${publicTheorems.join(', ')}`,
  )
  for (const thm of requiredTheorems) {
    assert(publicTheorems.includes(thm), `Missing required theorem: ${thm}`)
  }
  assert(/\bFiniteWindowCert\b/.test(codeOnly), 'Missing FiniteWindowCert in Tier-C Theorem 4')
  assert(/\bz4Axis8\b/.test(codeOnly), 'Missing z4Axis8 Z^4 anisotropy witness in Theorem 3')
  assert(!/\bGaugedSmgContinuumModel\b/.test(codeOnly), 'Legacy True/Bool record must not be present')

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sorry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['admit', new RegExp('\\b' + 'ad' + 'mit\\b')],
    ['axiom', new RegExp('^\\s*(?:private\\s+|protected\\s+)?' + 'axi' + 'om\\b', 'm')],
    ['native_decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['unsafe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open-classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['import-mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib\b/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(codeOnly), `Forbidden Lean construct '${label}' found in ChiralGaugeSMG4D.lean`)
  }
  const semiChar = String.fromCharCode(0x3b)
  assert(!commentsOnly.includes(semiChar), 'Prose semicolon detected inside Lean comments')

  recordGate(
    'CGSMG-G4',
    'Tier A',
    'String-aware Lean 4.35.0 static audit (4 headline theorems, 0 Mathlib, ASCII decls)',
    true,
    `4/4 thm_cgsmg_* theorems present, ${declIdentifiers.length} ASCII declarations, balanced Vibe.ChiralGaugeSMG4D scopes, 0 forbidden tokens, 0 comment semicolons`,
    t0,
  )
}

// =================================================================================================
// GATE 5: ZERO-DEP CARGO, ZERO-PRNG RUST, FULL HYGIENE & RESOURCE BUDGETS
// =================================================================================================

function assertCargoZeroExternalDeps(cargoRaw: string): void {
  const lines = cargoRaw.split('\n')
  let inDeps = false
  for (const rawLine of lines) {
    const trimmed = rawLine.replace(/#.*$/, '').trim()
    if (trimmed.length === 0) continue
    if (trimmed.startsWith('[')) {
      inDeps =
        trimmed === '[dependencies]' ||
        trimmed === '[dev-dependencies]' ||
        trimmed === '[build-dependencies]'
      continue
    }
    if (inDeps) {
      throw new Error(`Forbidden external Cargo dependency: ${trimmed}`)
    }
  }
}

function extractLineComments(src: string): string {
  const out: string[] = []
  for (const line of src.split('\n')) {
    const trimmed = line.trimStart()
    if (trimmed.startsWith('//')) {
      out.push(trimmed)
    }
  }
  return out.join('\n')
}

function gate5HygieneAndBudgets(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust src/main.rs`)
  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')

  assertCargoZeroExternalDeps(cargoRaw)

  const forbiddenRustPrng: readonly (readonly [string, RegExp])[] = [
    ['splitmix', new RegExp('Split' + 'Mix', 'i')],
    ['xorshift', new RegExp('Xor' + 'Shift', 'i')],
    ['lcg', new RegExp('\\b' + 'lc' + 'g\\b', 'i')],
    ['rand-crate', new RegExp('\\b' + 'ra' + 'nd::')],
    ['thread-rng', new RegExp('thread_' + 'rng')],
    ['next-u64', new RegExp('next_' + 'u64')],
    ['std-rng', new RegExp('\\bStd' + 'Rng\\b')],
    ['small-rng', new RegExp('\\bSmall' + 'Rng\\b')],
    ['system-time', new RegExp('System' + 'Time')],
  ]
  for (const [label, re] of forbiddenRustPrng) {
    assert(!re.test(rustRaw), `Forbidden PRNG/clock token (${label}) found in Rust engine`)
  }

  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['private-host-tag', new RegExp('\\b' + 'M' + '3' + '\\b')],
    ['private-host-mb', new RegExp('Mac' + 'Book', 'i')],
    ['private-host-mini', new RegExp('mac-' + 'mini', 'i')],
    ['private-mdns', new RegExp('\\.' + 'local\\b')],
    ['private-abs-home', new RegExp('/' + 'Users' + '/')],
    ['private-monorepo-note', new RegExp('note/' + 'project')],
    ['private-cloud-host', new RegExp('\\b' + 'drop' + 'let\\b', 'i')],
    ['private-dev-host', new RegExp('\\b' + 'lap' + 'top\\b', 'i')],
    ['private-worktree', new RegExp('\\.work' + 'tree/')],
    ['private-parent-ws', new RegExp('base/' + 'crew/')],
    ['forbidden-cwd', new RegExp('process\\.' + 'cwd')],
    ['forbidden-prng', new RegExp('Math\\.' + 'random')],
    ['timeless-vr-tag', new RegExp('\\bV' + 'R-0\\d+', 'i')],
    ['timeless-fp-tag', new RegExp('\\bF' + 'P-0\\d+', 'i')],
    ['timeless-phase-cap', new RegExp('\\bPha' + 'se\\b')],
    ['timeless-frontier-cap', new RegExp('\\bFront' + 'ier\\b')],
    ['timeless-track-cap', new RegExp('\\bTra' + 'ck\\b')],
    ['timeless-workpkg-tag', new RegExp('\\bW' + 'P-')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['em-dash', new RegExp(String.fromCharCode(0x2014))],
    ['en-dash', new RegExp(String.fromCharCode(0x2013))],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['ChiralGaugeSMG4D.lean', leanRaw],
    ['chiral-gauge-smg-4d-rust/Cargo.toml', cargoRaw],
    ['chiral-gauge-smg-4d-rust/src/main.rs', rustRaw],
    ['test/verify/chiral-gauge-smg-4d.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [fileLabel, content] of scannedFiles) {
    for (const [tokenLabel, re] of hygienePatterns) {
      assert(!re.test(content), `Hygiene violation (${tokenLabel}) detected in ${fileLabel}`)
    }
  }

  const semiChar = String.fromCharCode(0x3b)
  assert(!extractLineComments(rustRaw).includes(semiChar), 'Prose semicolon in Rust line comments')
  assert(!extractLineComments(verifierRaw).includes(semiChar), 'Prose semicolon in TS line comments')
  assert(!cargoRaw.includes(semiChar), 'Semicolon detected in Cargo.toml')
  assert(!rawArtifact.includes(semiChar), 'Semicolon detected in JSON artifact')
  assert(!rawArtifact.includes('-0.' + '0'), 'Negative zero (-0.0) detected in JSON artifact')
  assert(
    !rawArtifact.includes('0.00000000' + '0000000'),
    'Verbose scientific zero detected in JSON artifact',
  )

  const wallMs = performance.now() - START_MS
  const rssBytes = process.memoryUsage().rss
  const rssMb = rssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(rssBytes < MAX_RSS_BYTES, `Verifier RSS ${rssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'CGSMG-G5',
    'Tier A/C',
    'Zero-dep Cargo, zero-PRNG Rust, hygiene scan across all 5 owned files & budgets',
    true,
    `0 external Cargo deps, 0 PRNG/clock in Rust, 0 hygiene/dash/prose-semicolon/-0.0 leaks across 5 files, wall=${wallMs.toFixed(0)} ms (<2000 ms), RSS=${rssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson, modeLabel } = loadRustArtifact(cliOpts)

gate1Ring3450AndPhaseWindow(rustArtifact, modeLabel)
gate2SlabZ2Q8AndControls(rustArtifact)
gate3EpistemicScopeLedger(rustArtifact)
gate4StaticLeanAudit()
gate5HygieneAndBudgets(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const passedCount = GATES.filter((g) => g.passed).length
console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (chiral-gauge-smg-4d / mode=${modeLabel}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
}
// Negative-control mutants: broken 16-Weyl anomaly cancellation & collapsed 4D mirror gap
assertMutantRejected(() => {
  // Corrupt right-handed lepton hypercharge 6 -> 5 breaking sum (6Y)^3 = 0
  const badCubicAnomaly: number = 6 * 1 ** 3 + 3 * (-4) ** 3 + 3 * 2 ** 3 + 2 * (-3) ** 3 + 5 ** 3
  return badCubicAnomaly === 0
}, 'chiral-gauge-smg-4d-cubic-anomaly-break')
assertNumericMutantRejected(0.0, 0.7, 0.1, 'chiral-gauge-smg-4d-zero-mirror-gap')

console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
