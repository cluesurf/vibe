// =================================================================================================
// UNIFIED LINK-BEARING QCA BEAT & ANCHORED FLUX-TUBE UNCONDITIONED BELL TRANSPORT VERIFICATION SUITE
// =================================================================================================
//
// Standalone (Node built-ins only, zero external package imports), strictly deterministic
// (zero PRNG calls), strict TypeScript (--strict --noUncheckedIndexedAccess --noUnusedLocals
// --noUnusedParameters), zero working-directory dependence (resolves paths via import.meta.url),
// fast (< 5 s, < 256 MB RSS), fail-closed (hard assert() on every gate).
//
// CLI flags:
//   --json <path>       Override default results-full.json artifact path (alias: --rust-json)
//   --rust-json <path>  Alias for --json
//   --allow-smoke       Allow smoke-mode Rust artifact during fast local verification
//
// Gates:
//   - ULB-G1: Independent TS 12x12 covariant link-beat matrix check ([U_link, G_0] = [U_link, G_1] = 0
//             vs bare-hop violation, non-singlet hopping, theta=0 frozen control) + independent
//             BigInt Z[zeta_9][1/6] exact reversibility & norm preservation check across 12 beats.
//   - ULB-G2: Independent TS 3x3 branching-junction diagonalization (SU(2) C_2=3/4 & SU(3) C_2=4/3)
//             matching Rust < 1e-10 and verifying Schur bound |a_side|^2 <= J^2/(dE^2+J^2), plus
//             independent TS Q_8 (64 pairs, 512 plaquettes, probes) and Delta(27) (all 729/729 pairs,
//             Weyl-Heisenberg relation, plaquettes, probes) checks.
//   - ULB-G3: Independent TS exact diagonalization of:
//             (a) 63-dim anchored 7-vertex 2-plaquette lattice (pinned q_bg=[1,0,1,0,0,0,0], uniform
//                 hopping J=1, V(x)=0, min_E2=[2,2,2,3,3,3,3]),
//             (b) 63-dim source-only receiver-free negative control (q_bg=[2,0,0,0,0,0,0], vacuum
//                 initial links, min_E2=[0,1,2,1,2,2,3], proving receiver-anchor necessity),
//             (c) 72-dim L=4 anchored 8-vertex 2-plaquette lattice (min_E2=[3,3,3,3,4,4,4,4]), and
//             (d) full-space 2D non-singlet microscopic Gauss commutation audit.
//   - ULB-G4: Independent TS verification of BOTH 9x9 unconditioned arrival-loss Bell density
//             matrices (ulbBellRho & ulbEberhardRho), 3x3 click projectors (symmetry, idempotence,
//             zero on no-click port, P(sqrt(r),sqrt(r))=0), Garg-Mermin CHSH, 16/16 LHV CH <= 0,
//             universal Eberhard 2/3 threshold, 0.67 < eta < 0.82 window, and bare-U eta=1/16 control.
//   - ULB-G5: Epistemic 3-tier boundary check (0-link bare U vs anchored finite-link QCA vs
//             source-only trapping vs continuum L^2(SU(3)) 4D Yang-Mills) + wall-time & macOS RSS.
//   - ULB-G6: Static Lean 4 audit (exact 6 pure-ASCII headline theorems thm_ulb_*, required Vibe
//             imports, 0 forbidden constructs, 0 if_pos/if_neg), zero-dep Cargo.toml, zero-PRNG Rust,
//             and full open-source/timeless hygiene scan across all module files.
// =================================================================================================

import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assertCuratedRustCargoToml } from '../../code/verify/rust-deps'

const VERIFIER_SOURCE_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(VERIFIER_SOURCE_PATH), '../..')
const DEFAULT_RUST_FULL_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/unified-link-bell-qca-rust/results-full.json',
)
const LEAN_MODULE_PATH = resolve(REPO_ROOT, 'code/proof/Vibe/UnifiedLinkBeatAndBellTransport.lean')
const RUST_SOURCE_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/unified-link-bell-qca-rust/src/main.rs',
)
const CARGO_TOML_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/unified-link-bell-qca-rust/Cargo.toml',
)

const START_MS = performance.now()
const MAX_WALL_MS = 5000
const MAX_RSS_BYTES = 256 * 1024 * 1024
const METRICS_PREFIX = '__VIBE_METRICS__='

type CliOptions = {
  readonly rustJsonPath: string
  readonly allowSmoke: boolean
}

type GateRecord = {
  readonly id: string
  readonly tier: string
  readonly title: string
  readonly passed: boolean
  readonly summary: string
  readonly ms: number
}

const GATES: GateRecord[] = []

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`)
  }
}

function recordGate(
  id: string,
  tier: string,
  title: string,
  passed: boolean,
  summary: string,
  t0: number,
): void {
  const ms = performance.now() - t0
  GATES.push({ id, tier, title, passed, summary, ms })
  const tag = passed ? 'PASS' : 'FAIL'
  console.log(`  [${tag}] ${id} (${tier}) ${title} [${ms.toFixed(1)} ms]`)
  console.log(`         ${summary}`)
}

function parseCli(): CliOptions {
  const args = process.argv.slice(2)
  let rustJsonPath = DEFAULT_RUST_FULL_PATH
  let allowSmoke = false
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '--json' || arg === '--rust-json') {
      const next = args[i + 1]
      if (!next) {
        throw new Error(`${arg} requires a path argument`)
      }
      rustJsonPath = resolve(next)
      i++
    } else if (arg === '--allow-smoke') {
      allowSmoke = true
    } else {
      throw new Error(`Unsupported CLI flag: ${arg}`)
    }
  }
  return { rustJsonPath, allowSmoke }
}

// =================================================================================================
// COMPLEX MATRIX & EXACT HERMITIAN JACOBI UTILITIES (PURE STANDALONE TS)
// =================================================================================================

type Cpx = { readonly re: number; readonly im: number }

const C0: Cpx = { re: 0, im: 0 }
const C1: Cpx = { re: 1, im: 0 }

function cpx(re: number, im = 0): Cpx {
  return { re, im }
}
function cExpI(theta: number): Cpx {
  return { re: Math.cos(theta), im: Math.sin(theta) }
}
function cAdd(a: Cpx, b: Cpx): Cpx {
  return { re: a.re + b.re, im: a.im + b.im }
}
function cSub(a: Cpx, b: Cpx): Cpx {
  return { re: a.re - b.re, im: a.im - b.im }
}
function cMul(a: Cpx, b: Cpx): Cpx {
  return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }
}
function cScale(a: Cpx, s: number): Cpx {
  return { re: a.re * s, im: a.im * s }
}
function cConj(a: Cpx): Cpx {
  return { re: a.re, im: -a.im }
}
function cNormSq(a: Cpx): number {
  return a.re * a.re + a.im * a.im
}
function cAbs(a: Cpx): number {
  return Math.hypot(a.re, a.im)
}

type CMat = Cpx[][]

function zerosC(n: number): CMat {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => C0))
}

function eyeC(n: number): CMat {
  const m = zerosC(n)
  for (let i = 0; i < n; i++) {
    m[i]![i] = C1
  }
  return m
}

function dagC(a: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cConj(a[j]![i]!)
    }
  }
  return out
}

function mulC(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C0
      for (let k = 0; k < n; k++) {
        acc = cAdd(acc, cMul(a[i]![k]!, b[k]![j]!))
      }
      out[i]![j] = acc
    }
  }
  return out
}

function subC(a: CMat, b: CMat): CMat {
  const n = a.length
  const out = zerosC(n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = cSub(a[i]![j]!, b[i]![j]!)
    }
  }
  return out
}

function maxDiffC(a: CMat, b: CMat): number {
  const n = a.length
  let m = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const d = cAbs(cSub(a[i]![j]!, b[i]![j]!))
      if (d > m) m = d
    }
  }
  return m
}

function frobSqC(a: CMat): number {
  let acc = 0
  for (const row of a) {
    for (const z of row) {
      acc += cNormSq(z)
    }
  }
  return acc
}

function traceC(a: CMat): Cpx {
  let acc = C0
  for (let i = 0; i < a.length; i++) {
    acc = cAdd(acc, a[i]![i]!)
  }
  return acc
}

function kronC(a: CMat, b: CMat): CMat {
  const na = a.length
  const nb = b.length
  const out = zerosC(na * nb)
  for (let ia = 0; ia < na; ia++) {
    for (let ja = 0; ja < na; ja++) {
      for (let ib = 0; ib < nb; ib++) {
        for (let jb = 0; jb < nb; jb++) {
          out[ia * nb + ib]![ja * nb + jb] = cMul(a[ia]![ja]!, b[ib]![jb]!)
        }
      }
    }
  }
  return out
}

function hermJacobiEigh(mat: CMat): {
  readonly evals: readonly number[]
  readonly evecs: CMat
  readonly maxResid: number
} {
  const n = mat.length
  const aRe = new Float64Array(n * n)
  const aIm = new Float64Array(n * n)
  const vRe = new Float64Array(n * n)
  const vIm = new Float64Array(n * n)
  for (let i = 0; i < n; i++) {
    vRe[i * n + i] = 1
    for (let j = 0; j < n; j++) {
      aRe[i * n + j] = mat[i]![j]!.re
      aIm[i * n + j] = i === j ? 0 : mat[i]![j]!.im
    }
  }
  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const pq = p * n + q
        const hRe = aRe[pq]!
        const hIm = aIm[pq]!
        const r = Math.hypot(hRe, hIm)
        if (r > maxOff) maxOff = r
        if (r < 1e-15) continue
        const uRe = hRe / r
        const uIm = hIm / r
        const app = aRe[p * n + p]!
        const aqq = aRe[q * n + q]!
        const tau = (aqq - app) / (2 * r)
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = t * c
        const suRe = s * uRe
        const suIm = s * uIm

        aRe[p * n + p] = app - t * r
        aIm[p * n + p] = 0
        aRe[q * n + q] = aqq + t * r
        aIm[q * n + q] = 0
        aRe[pq] = 0
        aIm[pq] = 0
        aRe[q * n + p] = 0
        aIm[q * n + p] = 0

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue
          const kp = k * n + p
          const kq = k * n + q
          const akpRe = aRe[kp]!
          const akpIm = aIm[kp]!
          const akqRe = aRe[kq]!
          const akqIm = aIm[kq]!
          // nkp = c * akp - (suConj) * akq, suConj = (suRe, -suIm)
          const nkpRe = c * akpRe - (suRe * akqRe + suIm * akqIm)
          const nkpIm = c * akpIm - (suRe * akqIm - suIm * akqRe)
          // nkq = su * akp + c * akq
          const nkqRe = suRe * akpRe - suIm * akpIm + c * akqRe
          const nkqIm = suRe * akpIm + suIm * akpRe + c * akqIm
          aRe[kp] = nkpRe
          aIm[kp] = nkpIm
          aRe[p * n + k] = nkpRe
          aIm[p * n + k] = -nkpIm
          aRe[kq] = nkqRe
          aIm[kq] = nkqIm
          aRe[q * n + k] = nkqRe
          aIm[q * n + k] = -nkqIm
        }
        for (let k = 0; k < n; k++) {
          const kp = k * n + p
          const kq = k * n + q
          const vkpRe = vRe[kp]!
          const vkpIm = vIm[kp]!
          const vkqRe = vRe[kq]!
          const vkqIm = vIm[kq]!
          vRe[kp] = c * vkpRe - (suRe * vkqRe + suIm * vkqIm)
          vIm[kp] = c * vkpIm - (suRe * vkqIm - suIm * vkqRe)
          vRe[kq] = suRe * vkpRe - suIm * vkpIm + c * vkqRe
          vIm[kq] = suRe * vkpIm + suIm * vkpRe + c * vkqIm
        }
      }
    }
    if (maxOff < 1e-14) break
  }

  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => aRe[i * n + i]! - aRe[j * n + j]!)
  const evals = order.map((idx) => aRe[idx * n + idx]!)
  const evecs: CMat = Array.from({ length: n }, (_, r) =>
    order.map((idx) => cpx(vRe[r * n + idx]!, vIm[r * n + idx]!)),
  )

  let maxResid = 0
  for (let col = 0; col < n; col++) {
    const lam = evals[col]!
    for (let r = 0; r < n; r++) {
      let accRe = 0
      let accIm = 0
      for (let k = 0; k < n; k++) {
        const m = mat[r]![k]!
        const e = evecs[k]![col]!
        accRe += m.re * e.re - m.im * e.im
        accIm += m.re * e.im + m.im * e.re
      }
      const ev = evecs[r]![col]!
      const d = Math.hypot(accRe - lam * ev.re, accIm - lam * ev.im)
      if (d > maxResid) maxResid = d
    }
  }
  return { evals, evecs, maxResid }
}

function evolveExactTs(
  eig: { readonly evals: readonly number[]; readonly evecs: CMat },
  psi0: readonly Cpx[],
  t: number,
): Cpx[] {
  const n = psi0.length
  const coeffs: Cpx[] = Array.from({ length: n }, () => C0)
  for (let col = 0; col < n; col++) {
    let dot = C0
    for (let r = 0; r < n; r++) {
      dot = cAdd(dot, cMul(cConj(eig.evecs[r]![col]!), psi0[r]!))
    }
    coeffs[col] = cMul(dot, cExpI(-t * eig.evals[col]!))
  }
  const out: Cpx[] = Array.from({ length: n }, () => C0)
  for (let r = 0; r < n; r++) {
    let acc = C0
    for (let col = 0; col < n; col++) {
      acc = cAdd(acc, cMul(eig.evecs[r]![col]!, coeffs[col]!))
    }
    out[r] = acc
  }
  return out
}

// =================================================================================================
// RUST ARTIFACT SCHEMA & FAIL-CLOSED LOADER
// =================================================================================================

type ChannelSweepRow = {
  readonly g_sq: number
  readonly eta_single_arm: number
  readonly eta_joint_pair: number
  readonly transverse_leak_prob: number
  readonly visibility_dyn: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
  readonly j_eberhard_r005: number
  readonly rho_trace_err: number
  readonly rho_herm_err: number
  readonly rho_min_eig: number
  readonly no_signaling_err: number
  readonly jacobi_resid: number
  readonly eig_unitarity_err: number
}

type L4CheckRow = {
  readonly g_sq: number
  readonly eta_single_arm: number
  readonly transverse_leak_prob: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
}

type SourceOnlyControlRow = {
  readonly g_sq: number
  readonly prob_src: number
  readonly eta_dst: number
  readonly transverse_leak_prob: number
  readonly s_uncond_chsh: number
  readonly j_eberhard_r025: number
}

type JunctionRow = {
  readonly g_sq: number
  readonly delta_e_su2: number
  readonly a_side_sq_su2: number
  readonly schur_bound_su2: number
  readonly delta_e_su3: number
  readonly a_side_sq_su3: number
  readonly schur_bound_su3: number
  readonly rabi_side_peak_su2: number
  readonly rabi_side_peak_su3: number
}

type RustArtifact = {
  readonly mode: string
  readonly wall_ms: number
  readonly part1_exact_cyclotomic_link_beat: {
    readonly beats_tested: number
    readonly omega_equals_zeta9_cubed: boolean
    readonly exact_norm_preserved_all_beats: boolean
    readonly exact_reversal_zero_drift: boolean
    readonly max_float_norm_err: number
    readonly max_float_reversal_err: number
    readonly nonsinglet_probe_g1_norm: number
    readonly nonsinglet_probe_g2_norm: number
    readonly nonsinglet_gauss_comm_exact_zero: boolean
    readonly nonsinglet_gauss_comm_float_err: number
    readonly covariant_hop_prob_t1: number
    readonly zero_link_frozen_hop_prob: number
    readonly delta27_xz_equals_omega_zx_exact: boolean
    readonly mat12_unitarity_err: number
    readonly mat12_gauss0_comm_err: number
    readonly mat12_gauss1_comm_err: number
    readonly mat12_bare_control_gauss0_violation: number
    readonly mat12_nonsinglet_hop_prob: number
  }
  readonly part2_dynamical_flux_channeling_bell: {
    readonly arm_verts: number
    readonly arm_edges: number
    readonly arm_plaquettes: number
    readonly arm_gauss_dim: number
    readonly anchored_q_bg: readonly number[]
    readonly anchored_min_e2_per_vertex: readonly number[]
    readonly t_arrival_ballistic: number
    readonly beta_magnetic: number
    readonly chiral_phase_rad: number
    readonly nonsinglet_min_probe_norm: number
    readonly nonsinglet_cov_gauss_comm_err: number
    readonly nonsinglet_bare_gauss_violation: number
    readonly garg_mermin_threshold: number
    readonly eberhard_threshold: number
    readonly bare_u_control_eta: number
    readonly bare_u_control_s_uncond: number
    readonly bare_u_control_j_eberhard_r025: number
    readonly sweep: readonly ChannelSweepRow[]
    readonly source_only_q_bg: readonly number[]
    readonly source_only_gauss_dim: number
    readonly source_only_min_e2_per_vertex: readonly number[]
    readonly source_only_sweep: readonly SourceOnlyControlRow[]
    readonly l4_arm_gauss_dim: number
    readonly l4_t_arrival: number
    readonly l4_min_e2_per_vertex: readonly number[]
    readonly l4_sweep: readonly L4CheckRow[]
  }
  readonly part3_nonabelian_q8_delta27_upgrade: {
    readonly q8_group_order: number
    readonly q8_comm_ij_frob_sq: number
    readonly q8_nonsinglet_min_probe_norm: number
    readonly q8_max_cov_intertwine_err: number
    readonly q8_max_plaq_trace_inv_err: number
    readonly delta27_group_order: number
    readonly delta27_comm_xz_frob_sq: number
    readonly delta27_xz_minus_omega_zx_err: number
    readonly delta27_nonsinglet_min_probe_norm: number
    readonly delta27_max_cov_intertwine_err: number
    readonly delta27_max_plaq_trace_inv_err: number
    readonly c2_su2_fund: number
    readonly c2_su3_fund: number
    readonly unconfined_side_eig_weight: number
    readonly junction_sweep: readonly JunctionRow[]
  }
  readonly epistemic_scope: {
    readonly tier_a_lean_module: string
    readonly tier_b_rust_engine: string
    readonly tier_c_open_boundary: string
  }
}

function loadRustArtifactFailClosed(opts: CliOptions): {
  readonly data: RustArtifact
  readonly raw: string
} {
  assert(existsSync(opts.rustJsonPath), `Missing Rust artifact: ${opts.rustJsonPath}`)
  assert(statSync(opts.rustJsonPath).size > 200, `Artifact suspiciously small: ${opts.rustJsonPath}`)
  const raw = readFileSync(opts.rustJsonPath, 'utf8')
  const data = JSON.parse(raw) as RustArtifact
  if (!opts.allowSmoke) {
    assert(data.mode === 'full', `Expected mode='full' artifact (got '${data.mode}'); pass --allow-smoke to permit smoke`)
  } else {
    assert(data.mode === 'full' || data.mode === 'smoke', `Invalid artifact mode: ${data.mode}`)
  }
  assert(Number.isFinite(data.wall_ms) && data.wall_ms > 0, `Invalid wall_ms: ${data.wall_ms}`)
  return { data, raw }
}

// =================================================================================================
// GATE ULB-G1: Independent TS 12x12 Covariant Link Beat & Exact BigInt Z[zeta_9][1/6] Verification
// =================================================================================================

type NinthBig = readonly [bigint, bigint, bigint, bigint, bigint, bigint]
type NinthLocBig = { readonly num: NinthBig; readonly exp: number }

const NB_ZERO: NinthBig = [0n, 0n, 0n, 0n, 0n, 0n]
const NB_ONE: NinthBig = [1n, 0n, 0n, 0n, 0n, 0n]
const NB_ZETA9: NinthBig = [0n, 1n, 0n, 0n, 0n, 0n]
const NB_OMEGA: NinthBig = [0n, 0n, 0n, 1n, 0n, 0n]

function nbAdd(a: NinthBig, b: NinthBig): NinthBig {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3], a[4] + b[4], a[5] + b[5]]
}
function nbScale(a: NinthBig, k: bigint): NinthBig {
  return [a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4] * k, a[5] * k]
}
function nbMul(x: NinthBig, y: NinthBig): NinthBig {
  const p0 = x[0] * y[0]
  const p1 = x[0] * y[1] + x[1] * y[0]
  const p2 = x[0] * y[2] + x[1] * y[1] + x[2] * y[0]
  const p3 = x[0] * y[3] + x[1] * y[2] + x[2] * y[1] + x[3] * y[0]
  const p4 = x[0] * y[4] + x[1] * y[3] + x[2] * y[2] + x[3] * y[1] + x[4] * y[0]
  const p5 = x[0] * y[5] + x[1] * y[4] + x[2] * y[3] + x[3] * y[2] + x[4] * y[1] + x[5] * y[0]
  const p6 = x[1] * y[5] + x[2] * y[4] + x[3] * y[3] + x[4] * y[2] + x[5] * y[1]
  const p7 = x[2] * y[5] + x[3] * y[4] + x[4] * y[3] + x[5] * y[2]
  const p8 = x[3] * y[5] + x[4] * y[4] + x[5] * y[3]
  const p9 = x[4] * y[5] + x[5] * y[4]
  const p10 = x[5] * y[5]
  return [p0 - p6 + p9, p1 - p7 + p10, p2 - p8, p3 - p6, p4 - p7, p5 - p8]
}
function nbConj(x: NinthBig): NinthBig {
  return [x[0] - x[3], -x[2], -x[1], -x[3], x[5] - x[2], x[4] - x[1]]
}
function nbEq(a: NinthBig, b: NinthBig): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4] && a[5] === b[5]
}
function nbNorm(x: NinthLocBig): NinthLocBig {
  let num: [bigint, bigint, bigint, bigint, bigint, bigint] = [...x.num]
  let exp = x.exp
  if (nbEq(num, NB_ZERO)) return { num: NB_ZERO, exp: 0 }
  while (exp > 0 && num.every((v) => v % 2n === 0n)) {
    num = [num[0] / 2n, num[1] / 2n, num[2] / 2n, num[3] / 2n, num[4] / 2n, num[5] / 2n]
    exp--
  }
  return { num, exp }
}
function nlAdd(a: NinthLocBig, b: NinthLocBig): NinthLocBig {
  if (a.exp === b.exp) return nbNorm({ num: nbAdd(a.num, b.num), exp: a.exp })
  if (a.exp > b.exp) {
    const s = 1n << BigInt(a.exp - b.exp)
    return nbNorm({ num: nbAdd(a.num, nbScale(b.num, s)), exp: a.exp })
  }
  const s = 1n << BigInt(b.exp - a.exp)
  return nbNorm({ num: nbAdd(nbScale(a.num, s), b.num), exp: b.exp })
}
function nlMul(a: NinthLocBig, b: NinthLocBig): NinthLocBig {
  return nbNorm({ num: nbMul(a.num, b.num), exp: a.exp + b.exp })
}
function nlConj(a: NinthLocBig): NinthLocBig {
  return { num: nbConj(a.num), exp: a.exp }
}
function nlEq(a: NinthLocBig, b: NinthLocBig): boolean {
  const na = nbNorm(a)
  const nb = nbNorm(b)
  return na.exp === nb.exp && nbEq(na.num, nb.num)
}

function gate1LinkBeatAndCyclotomic(art: RustArtifact): void {
  const t0 = performance.now()
  const p1 = art.part1_exact_cyclotomic_link_beat

  // 1. Independent TS 12x12 covariant link beat U_link(theta, phi) vs bare control U_bare(theta)
  const theta = 0.7
  const phi = 1.3
  const uHop = eyeC(12)
  const uBare = eyeC(12)
  const cVal = cpx(Math.cos(theta), 0)
  const negIs = cpx(0, -Math.sin(theta))
  for (const [a, b] of [
    [3, 7],
    [4, 8],
    [5, 6],
  ] as const) {
    uHop[a]![a] = cVal
    uHop[b]![b] = cVal
    uHop[a]![b] = negIs
    uHop[b]![a] = negIs
  }
  for (const [a, b] of [
    [3, 6],
    [4, 7],
    [5, 8],
  ] as const) {
    uBare[a]![a] = cVal
    uBare[b]![b] = cVal
    uBare[a]![b] = negIs
    uBare[b]![a] = negIs
  }
  const uElec = zerosC(12)
  const g0 = zerosC(12)
  const g1 = zerosC(12)
  for (let idx = 0; idx < 12; idx++) {
    const f = Math.floor(idx / 3)
    const e = idx % 3
    const n0 = Math.floor(f / 2)
    const n1 = f % 2
    uElec[idx]![idx] = cExpI(-phi * (e === 0 ? 0 : 1))
    g0[idx]![idx] = cpx((e + 3 - n0) % 3, 0)
    g1[idx]![idx] = cpx((3 - e + 3 - n1) % 3, 0)
  }
  const uLink = mulC(uHop, uElec)
  const uLinkFrozen = mulC(eyeC(12), uElec)
  const id12 = eyeC(12)
  const tsUnitErr = Math.max(
    maxDiffC(mulC(dagC(uLink), uLink), id12),
    maxDiffC(mulC(uLink, dagC(uLink)), id12),
  )
  const tsG0Err = maxDiffC(mulC(uLink, g0), mulC(g0, uLink))
  const tsG1Err = maxDiffC(mulC(uLink, g1), mulC(g1, uLink))
  const tsBareViol = maxDiffC(mulC(uBare, g0), mulC(g0, uBare))
  const tsNonSingletHop = cNormSq(uLink[8]![4]!)
  const tsFrozenHop = cNormSq(uLinkFrozen[8]![4]!)

  assert(tsUnitErr < 1e-14 && p1.mat12_unitarity_err < 1e-14, `12x12 unitarity err ${tsUnitErr}`)
  assert(tsG0Err < 1e-14 && p1.mat12_gauss0_comm_err < 1e-14, `12x12 G0 comm err ${tsG0Err}`)
  assert(tsG1Err < 1e-14 && p1.mat12_gauss1_comm_err < 1e-14, `12x12 G1 comm err ${tsG1Err}`)
  assert(
    Math.abs(tsBareViol - p1.mat12_bare_control_gauss0_violation) < 1e-10 && tsBareViol > 0.5,
    `Bare-hop Gauss violation mismatch: ts=${tsBareViol} rust=${p1.mat12_bare_control_gauss0_violation}`,
  )
  assert(
    Math.abs(tsNonSingletHop - p1.mat12_nonsinglet_hop_prob) < 1e-10 &&
      Math.abs(tsNonSingletHop - Math.sin(theta) ** 2) < 1e-12 &&
      tsFrozenHop === 0,
    `Non-singlet hop prob mismatch`,
  )

  // 2. Independent TS BigInt Z[zeta_9][1/6] exact cyclotomic reversibility & norm preservation
  const z9Cubed = nbMul(nbMul(NB_ZETA9, NB_ZETA9), NB_ZETA9)
  assert(nbEq(z9Cubed, NB_OMEGA), 'zeta_9^3 must equal omega in Z[zeta_9]')
  const omegaPow = (k: number): NinthLocBig => {
    const m = ((k % 3) + 3) % 3
    return { num: m === 0 ? NB_ONE : m === 1 ? NB_OMEGA : nbConj(NB_OMEGA), exp: 0 }
  }
  const cd: NinthLocBig = { num: [2n, 0n, 0n, 1n, 0n, 0n], exp: 1 }
  const co: NinthLocBig = { num: [0n, 0n, 0n, -1n, 0n, 0n], exp: 1 }
  const stepCyc = (psi: readonly NinthLocBig[], p: number): NinthLocBig[] => {
    const ph = psi.map((z, idx) => nlMul(omegaPow(p * (idx % 3 === 0 ? 0 : 1)), z))
    const out: NinthLocBig[] = Array.from({ length: 6 }, () => ({ num: NB_ZERO, exp: 0 }))
    for (let e = 0; e < 3; e++) {
      const ep1 = (e + 1) % 3
      const em1 = (e + 2) % 3
      out[e] = nlAdd(nlMul(cd, ph[e]!), nlMul(co, ph[3 + ep1]!))
      out[3 + e] = nlAdd(nlMul(co, ph[em1]!), nlMul(cd, ph[3 + e]!))
    }
    return out
  }
  const stepCycInv = (psi: readonly NinthLocBig[], p: number): NinthLocBig[] => {
    const cdC = nlConj(cd)
    const coC = nlConj(co)
    const mid: NinthLocBig[] = Array.from({ length: 6 }, () => ({ num: NB_ZERO, exp: 0 }))
    for (let e = 0; e < 3; e++) {
      const ep1 = (e + 1) % 3
      const em1 = (e + 2) % 3
      mid[e] = nlAdd(nlMul(cdC, psi[e]!), nlMul(coC, psi[3 + ep1]!))
      mid[3 + e] = nlAdd(nlMul(coC, psi[em1]!), nlMul(cdC, psi[3 + e]!))
    }
    const invP = (3 - (p % 3)) % 3
    return mid.map((z, idx) => nlMul(omegaPow(invP * (idx % 3 === 0 ? 0 : 1)), z))
  }
  const normSqCyc = (psi: readonly NinthLocBig[]): NinthLocBig =>
    psi.reduce((acc, z) => nlAdd(acc, nlMul(nlConj(z), z)), { num: NB_ZERO, exp: 0 })

  const psiInit: NinthLocBig[] = Array.from({ length: 6 }, (_, idx) => ({
    num: idx === 1 ? NB_ONE : NB_ZERO,
    exp: 0,
  }))
  let cur = psiInit
  for (let b = 0; b < 12; b++) {
    cur = stepCyc(cur, 1)
    assert(nlEq(normSqCyc(cur), { num: NB_ONE, exp: 0 }), `Exact BigInt norm drift at beat ${b + 1}`)
  }
  for (let b = 0; b < 12; b++) {
    cur = stepCycInv(cur, 1)
  }
  for (let i = 0; i < 6; i++) {
    assert(nlEq(cur[i]!, psiInit[i]!), `Exact BigInt reversal drift at index ${i}`)
  }

  assert(
    p1.omega_equals_zeta9_cubed &&
      p1.exact_norm_preserved_all_beats &&
      p1.exact_reversal_zero_drift &&
      p1.nonsinglet_gauss_comm_exact_zero &&
      p1.delta27_xz_equals_omega_zx_exact,
    'Rust Part 1 exact cyclotomic flags failed',
  )
  assert(
    p1.nonsinglet_probe_g1_norm > 0.5 && p1.nonsinglet_probe_g2_norm > 0.5,
    'Part 1 non-singlet probes must be nontrivial (>0.5)',
  )
  assert(
    Math.abs(p1.covariant_hop_prob_t1 - 0.25) < 1e-12 && p1.zero_link_frozen_hop_prob === 0,
    'Part 1 parity-freeze break mismatch',
  )

  recordGate(
    'ULB-G1',
    'Tier A/B',
    '12x12 Covariant Link Beat, Non-Singlet Local Gauss & Exact Z[zeta_9][1/6] Reversibility',
    true,
    `TS=Rust 12x12 unitarity=${tsUnitErr.toExponential(1)}, [U_link,G0]=${tsG0Err.toExponential(1)}, bare viol=${tsBareViol.toFixed(4)}, non-singlet hop=${tsNonSingletHop.toFixed(4)}; BigInt Z[zeta_9][1/6] 12-beat norm_err=0 rev_err=0`,
    t0,
  )
}

// =================================================================================================
// GATE ULB-G2: Independent TS 3x3 Branching Junction & Non-Abelian Q_8 / Delta(27) Upgrades
// =================================================================================================

function q8MatTs(g: number): CMat {
  const m1 = cpx(-1, 0)
  const ci = cpx(0, 1)
  const cni = cpx(0, -1)
  switch (g % 8) {
    case 0:
      return [[C1, C0], [C0, C1]]
    case 1:
      return [[m1, C0], [C0, m1]]
    case 2:
      return [[ci, C0], [C0, cni]]
    case 3:
      return [[cni, C0], [C0, ci]]
    case 4:
      return [[C0, C1], [m1, C0]]
    case 5:
      return [[C0, m1], [C1, C0]]
    case 6:
      return [[C0, ci], [ci, C0]]
    default:
      return [[C0, cni], [cni, C0]]
  }
}

function delta27MatTs(g: number): CMat {
  const a = Math.floor(g / 9) % 3
  const b = Math.floor(g / 3) % 3
  const c = g % 3
  const out = zerosC(3)
  for (let i = 0; i < 3; i++) {
    const j = (i + a) % 3
    out[i]![j] = cExpI((2 * Math.PI * ((c + b * j) % 3)) / 3)
  }
  return out
}

function blockCovBeatTs(theta: number, u: CMat): CMat {
  const n = u.length
  const out = zerosC(2 * n)
  const cVal = cpx(Math.cos(theta), 0)
  const negIs = cpx(0, -Math.sin(theta))
  const uDag = dagC(u)
  for (let i = 0; i < n; i++) {
    out[i]![i] = cVal
    out[n + i]![n + i] = cVal
    for (let j = 0; j < n; j++) {
      out[i]![n + j] = cMul(negIs, u[i]![j]!)
      out[n + i]![j] = cMul(negIs, uDag[i]![j]!)
    }
  }
  return out
}

function blockGaugeTs(gu: CMat, gv: CMat): CMat {
  const n = gu.length
  const out = zerosC(2 * n)
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      out[i]![j] = gu[i]![j]!
      out[n + i]![n + j] = gv[i]![j]!
    }
  }
  return out
}

function gate2JunctionAndNonAbelian(art: RustArtifact): void {
  const t0 = performance.now()
  const p3 = art.part3_nonabelian_q8_delta27_upgrade

  // 1. Independent TS 3x3 branching junction diagonalization matching Rust < 1e-10
  let maxJuncDiff = 0
  for (const row of p3.junction_sweep) {
    for (const [de, rustSide, rustBound, rustRabi] of [
      [row.delta_e_su2, row.a_side_sq_su2, row.schur_bound_su2, row.rabi_side_peak_su2],
      [row.delta_e_su3, row.a_side_sq_su3, row.schur_bound_su3, row.rabi_side_peak_su3],
    ] as const) {
      const hJunc: CMat = [
        [C0, C1, C1],
        [C1, cpx(de, 0), C0],
        [C1, C0, cpx(de, 0)],
      ]
      const eig = hermJacobiEigh(hJunc)
      assert(eig.maxResid < 1e-13, `TS junction Jacobi resid ${eig.maxResid}`)
      const tsSide = cNormSq(eig.evecs[1]![0]!)
      const tsBound = 1 / (de * de + 1)
      const omega = Math.sqrt(de * de + 8)
      const psiPeak = evolveExactTs(eig, [C1, C0, C0], Math.PI / omega)
      const tsRabi = cNormSq(psiPeak[1]!)
      maxJuncDiff = Math.max(
        maxJuncDiff,
        Math.abs(tsSide - rustSide),
        Math.abs(tsBound - rustBound),
        Math.abs(tsRabi - rustRabi),
      )
      assert(tsSide <= tsBound + 1e-12, `Schur bound violated at dE=${de}`)
    }
    if (row.g_sq > 0) {
      assert(row.a_side_sq_su3 < row.a_side_sq_su2, `SU(3) must confine stronger than SU(2)`)
    }
  }
  assert(maxJuncDiff < 1e-10, `TS vs Rust branching junction mismatch: ${maxJuncDiff}`)

  // 2. Independent TS Q_8 (64 pairs, 512 plaquettes, probes) & Delta(27) (all 729/729 pairs, plaquettes, probes)
  const qi = q8MatTs(2)
  const qj = q8MatTs(4)
  const tsQ8Frob = frobSqC(subC(mulC(qi, qj), mulC(qj, qi)))
  assert(Math.abs(tsQ8Frob - 8) < 1e-12 && Math.abs(p3.q8_comm_ij_frob_sq - 8) < 1e-12, 'Q_8 ||[i,j]||_F^2 != 8')

  const dx = delta27MatTs(9)
  const dz = delta27MatTs(3)
  const dXz = mulC(dx, dz)
  const dZx = mulC(dz, dx)
  const omegaC = cExpI((2 * Math.PI) / 3)
  const tsD27Frob = frobSqC(subC(dXz, dZx))
  let tsD27WeylErr = 0
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      tsD27WeylErr = Math.max(tsD27WeylErr, cAbs(cSub(dXz[i]![j]!, cMul(omegaC, dZx[i]![j]!))))
    }
  }
  assert(
    Math.abs(tsD27Frob - 9) < 1e-12 &&
      Math.abs(p3.delta27_comm_xz_frob_sq - 9) < 1e-12 &&
      tsD27WeylErr < 1e-14 &&
      p3.delta27_xz_minus_omega_zx_err < 1e-14,
    'Delta(27) Weyl-Heisenberg / commutator check failed',
  )

  const theta = 0.65
  const u1Q8 = q8MatTs(2)
  const u2Q8 = q8MatTs(4)
  const u3Q8 = q8MatTs(6)
  const origTrQ8 = traceC(mulC(mulC(u1Q8, u2Q8), u3Q8))
  const beatOrigQ8 = blockCovBeatTs(theta, u1Q8)
  const id4 = eyeC(4)
  let tsQ8CovErr = 0
  let tsQ8PlaqErr = 0
  let tsQ8MinProbe = Number.POSITIVE_INFINITY
  for (let gu = 0; gu < 8; gu++) {
    const mGu = q8MatTs(gu)
    const mGuDag = dagC(mGu)
    for (let gv = 0; gv < 8; gv++) {
      const mGv = q8MatTs(gv)
      const mGvDag = dagC(mGv)
      const uTr = mulC(mulC(mGu, u1Q8), mGvDag)
      const gBlk = blockGaugeTs(mGu, mGv)
      const lhs = mulC(gBlk, beatOrigQ8)
      const rhs = mulC(blockCovBeatTs(theta, uTr), gBlk)
      tsQ8CovErr = Math.max(tsQ8CovErr, maxDiffC(lhs, rhs))
      if (gu !== 0) {
        let diffSq = 0
        for (let r = 0; r < 4; r++) {
          diffSq += cNormSq(cSub(gBlk[r]![0]!, id4[r]![0]!))
        }
        tsQ8MinProbe = Math.min(tsQ8MinProbe, Math.sqrt(diffSq))
      }
      for (let gk = 0; gk < 8; gk++) {
        const mGk = q8MatTs(gk)
        const mGkDag = dagC(mGk)
        const w1 = mulC(mulC(mGu, u1Q8), mGvDag)
        const w2 = mulC(mulC(mGv, u2Q8), mGkDag)
        const w3 = mulC(mulC(mGk, u3Q8), mGuDag)
        const tr = traceC(mulC(mulC(w1, w2), w3))
        tsQ8PlaqErr = Math.max(tsQ8PlaqErr, cAbs(cSub(tr, origTrQ8)))
      }
    }
  }
  assert(
    tsQ8CovErr < 1e-14 &&
      p3.q8_max_cov_intertwine_err < 1e-14 &&
      tsQ8PlaqErr < 1e-14 &&
      p3.q8_max_plaq_trace_inv_err < 1e-14 &&
      tsQ8MinProbe > 0.5 &&
      Math.abs(tsQ8MinProbe - p3.q8_nonsinglet_min_probe_norm) < 1e-11,
    `Q_8 independent covariance/plaquette/probe check failed (cov=${tsQ8CovErr}, plaq=${tsQ8PlaqErr}, probe=${tsQ8MinProbe})`,
  )

  const u1D27 = delta27MatTs(9)
  const u2D27 = delta27MatTs(3)
  const u3D27 = delta27MatTs(14)
  const origTrD27 = traceC(mulC(mulC(u1D27, u2D27), u3D27))
  const beatOrigD27 = blockCovBeatTs(theta, u1D27)
  const d27Mats = Array.from({ length: 27 }, (_, g) => delta27MatTs(g))
  const d27Dags = d27Mats.map((m) => dagC(m))
  const id6 = eyeC(6)
  const invS5 = 1 / Math.sqrt(5)
  const probeW = [1 * invS5, 2 * invS5, 0] as const
  let tsD27CovErr = 0
  let tsD27PlaqErr = 0
  let tsD27MinProbe = Number.POSITIVE_INFINITY
  for (let gu = 0; gu < 27; gu++) {
    const mGu = d27Mats[gu]!
    const mGuDag = d27Dags[gu]!
    for (let gv = 0; gv < 27; gv++) {
      const mGv = d27Mats[gv]!
      const mGvDag = d27Dags[gv]!
      const uTr = mulC(mulC(mGu, u1D27), mGvDag)
      const gBlk = blockGaugeTs(mGu, mGv)
      const lhs = mulC(gBlk, beatOrigD27)
      const rhs = mulC(blockCovBeatTs(theta, uTr), gBlk)
      tsD27CovErr = Math.max(tsD27CovErr, maxDiffC(lhs, rhs))
      if (gu !== 0) {
        let diffSq = 0
        for (let r = 0; r < 6; r++) {
          let acc = C0
          for (let c = 0; c < 3; c++) {
            acc = cAdd(acc, cScale(cSub(gBlk[r]![c]!, id6[r]![c]!), probeW[c]!))
          }
          diffSq += cNormSq(acc)
        }
        tsD27MinProbe = Math.min(tsD27MinProbe, Math.sqrt(diffSq))
      }
      const gkIdx = (gu * 11 + gv * 7 + 9) % 27
      const mGk = d27Mats[gkIdx]!
      const mGkDag = d27Dags[gkIdx]!
      const w1 = mulC(mulC(mGu, u1D27), mGvDag)
      const w2 = mulC(mulC(mGv, u2D27), mGkDag)
      const w3 = mulC(mulC(mGk, u3D27), mGuDag)
      const tr = traceC(mulC(mulC(w1, w2), w3))
      tsD27PlaqErr = Math.max(tsD27PlaqErr, cAbs(cSub(tr, origTrD27)))
    }
  }
  assert(
    tsD27CovErr < 1e-14 &&
      p3.delta27_max_cov_intertwine_err < 1e-14 &&
      tsD27PlaqErr < 1e-14 &&
      p3.delta27_max_plaq_trace_inv_err < 1e-14 &&
      tsD27MinProbe > 0.5 &&
      Math.abs(tsD27MinProbe - p3.delta27_nonsinglet_min_probe_norm) < 1e-11,
    `Delta(27) 729/729 independent check failed (cov=${tsD27CovErr}, plaq=${tsD27PlaqErr}, probe=${tsD27MinProbe})`,
  )

  recordGate(
    'ULB-G2',
    'Tier A/B',
    '3x3 Branching Junction Schur Bound & Non-Abelian Q_8 (64/512) / Delta(27) (729/729) Upgrades',
    true,
    `TS=Rust junction diff=${maxJuncDiff.toExponential(1)}, Q_8 ||[i,j]||_F^2=8 cov=${tsQ8CovErr.toExponential(1)} plaq=${tsQ8PlaqErr.toExponential(1)} probe=${tsQ8MinProbe.toFixed(4)}, Delta(27) 729/729 cov=${tsD27CovErr.toExponential(1)} plaq=${tsD27PlaqErr.toExponential(1)} probe=${tsD27MinProbe.toFixed(4)}`,
    t0,
  )
}

// =================================================================================================
// GATE ULB-G3: Independent TS 2D Multi-Plaquette Anchored + Source-Only + L=4 + Non-Singlet Gauss
// =================================================================================================

type Lattice2DSpecTs = {
  readonly nVerts: number
  readonly edges: readonly (readonly [number, number])[]
  readonly plaqs: readonly (readonly (readonly [number, number])[])[]
  readonly qBg: readonly number[]
  readonly srcVert: number
  readonly dstVert: number
  readonly spineCount: number
  readonly initLinks: readonly number[]
}

const LAT_7V_ANCHORED_TS: Lattice2DSpecTs = {
  nVerts: 7,
  edges: [
    [0, 1],
    [1, 2],
    [0, 3],
    [3, 4],
    [4, 1],
    [1, 5],
    [5, 6],
    [6, 2],
  ],
  plaqs: [
    [[2, 1], [3, 1], [4, 1], [0, -1]],
    [[5, 1], [6, 1], [7, 1], [1, -1]],
  ],
  qBg: [1, 0, 1, 0, 0, 0, 0],
  srcVert: 0,
  dstVert: 2,
  spineCount: 3,
  initLinks: [2, 2, 0, 0, 0, 0, 0, 0],
}

const LAT_7V_SOURCE_ONLY_TS: Lattice2DSpecTs = {
  ...LAT_7V_ANCHORED_TS,
  qBg: [2, 0, 0, 0, 0, 0, 0],
  initLinks: [0, 0, 0, 0, 0, 0, 0, 0],
}

const LAT_8V_L4_ANCHORED_TS: Lattice2DSpecTs = {
  nVerts: 8,
  edges: [
    [0, 1],
    [1, 2],
    [2, 3],
    [1, 4],
    [4, 5],
    [5, 2],
    [1, 6],
    [6, 7],
    [7, 2],
  ],
  plaqs: [
    [[3, 1], [4, 1], [5, 1], [1, -1]],
    [[6, 1], [7, 1], [8, 1], [1, -1]],
  ],
  qBg: [1, 0, 0, 1, 0, 0, 0, 0],
  srcVert: 0,
  dstVert: 3,
  spineCount: 4,
  initLinks: [2, 2, 2, 0, 0, 0, 0, 0, 0],
}

function gaussResidualMod3Ts(
  spec: Lattice2DSpecTs,
  x: number,
  links: readonly number[],
  v: number,
): number {
  let div = 0
  for (let e = 0; e < spec.edges.length; e++) {
    const [u, w] = spec.edges[e]!
    if (u === v) div += links[e]!
    if (w === v) div -= links[e]!
  }
  const q = spec.qBg[v]! + (x === v ? 1 : 0)
  return (((div - q) % 3) + 3) % 3
}

function auditNonSingletMicroGaussTs(
  spec: Lattice2DSpecTs,
  gSq: number,
  beta: number,
  chiralPhase: number,
): {
  readonly minProbeNorm: number
  readonly covCommErr: number
  readonly bareCommViolation: number
} {
  const nEdges = spec.edges.length
  const omega = (k: number): Cpx => cExpI((2 * Math.PI * (((k % 3) + 3) % 3)) / 3)
  const applyH = (
    x: number,
    links: readonly number[],
    covariant: boolean,
  ): Array<readonly [number, readonly number[], Cpx]> => {
    const terms: Array<readonly [number, readonly number[], Cpx]> = []
    let eSq = 0
    for (let e = 0; e < nEdges; e++) {
      if (links[e]! !== 0) eSq += 1
    }
    terms.push([x, [...links], cpx(0.5 * gSq * eSq)])
    for (let e = 0; e < nEdges; e++) {
      const [u, w] = spec.edges[e]!
      if (x === u) {
        const nl = [...links]
        if (covariant) nl[e] = (nl[e]! + 2) % 3
        terms.push([w, nl, cpx(-1)])
      } else if (x === w) {
        const nl = [...links]
        if (covariant) nl[e] = (nl[e]! + 1) % 3
        terms.push([u, nl, cpx(-1)])
      }
    }
    if (covariant) {
      const wpC = cScale(cExpI(chiralPhase), -beta)
      const wpDagC = cScale(cExpI(-chiralPhase), -beta)
      for (const plaq of spec.plaqs) {
        const nlP = [...links]
        const nlM = [...links]
        for (const [e, sgn] of plaq) {
          if (sgn > 0) {
            nlP[e] = (nlP[e]! + 1) % 3
            nlM[e] = (nlM[e]! + 2) % 3
          } else {
            nlP[e] = (nlP[e]! + 2) % 3
            nlM[e] = (nlM[e]! + 1) % 3
          }
        }
        terms.push([x, nlP, wpC])
        terms.push([x, nlM, wpDagC])
      }
    }
    return terms
  }

  let minProbeNorm = Number.POSITIVE_INFINITY
  let covCommErr = 0
  let bareCommViolation = 0
  for (let vProbe = 0; vProbe < spec.nVerts; vProbe++) {
    const x = vProbe
    const links = new Array<number>(nEdges).fill(0)
    links[vProbe % nEdges] = 1
    if (gaussResidualMod3Ts(spec, x, links, vProbe) === 0) {
      links[vProbe % nEdges] = 2
    }
    const gv = gaussResidualMod3Ts(spec, x, links, vProbe)
    minProbeNorm = Math.min(minProbeNorm, cAbs(cSub(omega(gv), C1)))
    for (const cov of [true, false] as const) {
      const terms = applyH(x, links, cov)
      let normSq = 0
      for (const [nx, nl, coeff] of terms) {
        const gvAfter = gaussResidualMod3Ts(spec, nx, nl, vProbe)
        normSq += cNormSq(cMul(coeff, cSub(omega(gv), omega(gvAfter))))
      }
      const err = Math.sqrt(normSq)
      if (cov) covCommErr = Math.max(covCommErr, err)
      else bareCommViolation = Math.max(bareCommViolation, err)
    }
  }
  return { minProbeNorm, covCommErr, bareCommViolation }
}

type BuiltGaussBasisTs = {
  readonly spec: Lattice2DSpecTs
  readonly states: readonly (readonly [number, number])[]
  readonly indexMap: Int32Array
  readonly nLinkConfigs: number
  readonly minE2PerVertex: readonly number[]
}

function buildGaussBasisTs(spec: Lattice2DSpecTs): BuiltGaussBasisTs {
  const nEdges = spec.edges.length
  const nLinkConfigs = 3 ** nEdges
  const decode = (code: number): number[] => {
    const out = new Array<number>(nEdges)
    let c = code
    for (let e = 0; e < nEdges; e++) {
      out[e] = c % 3
      c = Math.floor(c / 3)
    }
    return out
  }
  const states: Array<readonly [number, number]> = []
  const indexMap = new Int32Array(spec.nVerts * nLinkConfigs).fill(-1)
  const minE2 = new Array<number>(spec.nVerts).fill(Number.POSITIVE_INFINITY)
  for (let x = 0; x < spec.nVerts; x++) {
    for (let lc = 0; lc < nLinkConfigs; lc++) {
      const links = decode(lc)
      let ok = true
      for (let v = 0; v < spec.nVerts; v++) {
        if (gaussResidualMod3Ts(spec, x, links, v) !== 0) {
          ok = false
          break
        }
      }
      if (ok) {
        indexMap[x * nLinkConfigs + lc] = states.length
        states.push([x, lc])
        let e2 = 0
        for (let e = 0; e < nEdges; e++) {
          if (links[e]! !== 0) e2 += 1
        }
        if (e2 < minE2[x]!) minE2[x] = e2
      }
    }
  }
  return { spec, states, indexMap, nLinkConfigs, minE2PerVertex: minE2 }
}

function solveLattice2DIndependentTs(
  basis: BuiltGaussBasisTs,
  gSq: number,
  beta: number,
  chiralPhase: number,
  tArrival: number,
): {
  readonly dim: number
  readonly probSrc: number
  readonly etaSingle: number
  readonly transLeak: number
  readonly visDyn: number
  readonly sUncond: number
  readonly jEberhardR025: number
} {
  const { spec, states, indexMap, nLinkConfigs } = basis
  const nEdges = spec.edges.length
  const dim = states.length

  const encode = (links: readonly number[]): number => {
    let code = 0
    let p = 1
    for (let e = 0; e < nEdges; e++) {
      code += links[e]! * p
      p *= 3
    }
    return code
  }
  const decode = (code: number): number[] => {
    const out = new Array<number>(nEdges)
    let c = code
    for (let e = 0; e < nEdges; e++) {
      out[e] = c % 3
      c = Math.floor(c / 3)
    }
    return out
  }

  const buildH = (phase: number): CMat => {
    const h = zerosC(dim)
    const wpC = cScale(cExpI(phase), -beta)
    const wpDagC = cScale(cExpI(-phase), -beta)
    for (let idx = 0; idx < dim; idx++) {
      const [x, lc] = states[idx]!
      const links = decode(lc)
      let eSq = 0
      for (let e = 0; e < nEdges; e++) {
        if (links[e]! !== 0) eSq += 1
      }
      h[idx]![idx] = cAdd(h[idx]![idx]!, cpx(0.5 * gSq * eSq, 0))
      for (let e = 0; e < nEdges; e++) {
        const [u, w] = spec.edges[e]!
        if (x === u) {
          const nl = [...links]
          nl[e] = (nl[e]! + 2) % 3
          const jdx = indexMap[w * nLinkConfigs + encode(nl)]!
          if (jdx >= 0) h[jdx]![idx] = cAdd(h[jdx]![idx]!, cpx(-1, 0))
        } else if (x === w) {
          const nl = [...links]
          nl[e] = (nl[e]! + 1) % 3
          const jdx = indexMap[u * nLinkConfigs + encode(nl)]!
          if (jdx >= 0) h[jdx]![idx] = cAdd(h[jdx]![idx]!, cpx(-1, 0))
        }
      }
      for (const plaq of spec.plaqs) {
        const nlP = [...links]
        const nlM = [...links]
        for (const [e, sgn] of plaq) {
          if (sgn > 0) {
            nlP[e] = (nlP[e]! + 1) % 3
            nlM[e] = (nlM[e]! + 2) % 3
          } else {
            nlP[e] = (nlP[e]! + 2) % 3
            nlM[e] = (nlM[e]! + 1) % 3
          }
        }
        const jP = indexMap[x * nLinkConfigs + encode(nlP)]!
        if (jP >= 0) h[jP]![idx] = cAdd(h[jP]![idx]!, wpC)
        const jM = indexMap[x * nLinkConfigs + encode(nlM)]!
        if (jM >= 0) h[jM]![idx] = cAdd(h[jM]![idx]!, wpDagC)
      }
    }
    return h
  }

  const initIdx = indexMap[spec.srcVert * nLinkConfigs + encode(spec.initLinks)]!
  assert(initIdx >= 0, 'TS initial state not in Gauss sector')
  const psi0: Cpx[] = Array.from({ length: dim }, (_, i) => (i === initIdx ? C1 : C0))

  const eigUp = hermJacobiEigh(buildH(chiralPhase))
  const eigDn = hermJacobiEigh(buildH(-chiralPhase))
  const phiUp = evolveExactTs(eigUp, psi0, tArrival)
  const phiDn = evolveExactTs(eigDn, psi0, tArrival)

  let probSrc = 0
  let etaUp = 0
  let etaDn = 0
  let coh = C0
  let transLeak = 0
  for (let idx = 0; idx < dim; idx++) {
    const [v] = states[idx]!
    const au = phiUp[idx]!
    const ad = phiDn[idx]!
    if (v === spec.srcVert) {
      probSrc += 0.5 * (cNormSq(au) + cNormSq(ad))
    }
    if (v === spec.dstVert) {
      etaUp += cNormSq(au)
      etaDn += cNormSq(ad)
      coh = cAdd(coh, cMul(au, cConj(ad)))
    } else if (v >= spec.spineCount) {
      transLeak += 0.5 * (cNormSq(au) + cNormSq(ad))
    }
  }
  const etaSingle = 0.5 * (etaUp + etaDn)
  const lossUp = 1 - etaUp
  const lossDn = 1 - etaDn
  const visDyn = etaUp * etaDn > 1e-15 ? cNormSq(coh) / (etaUp * etaDn) : 0

  const buildRhoAb = (rEnt: number): CMat => {
    const n2 = 1 + rEnt * rEnt
    const wUd = 1 / n2
    const wDu = (rEnt * rEnt) / n2
    const wCross = -rEnt / n2
    const r = zerosC(9)
    r[5]![5] = cpx(wUd * etaUp * etaDn)
    r[7]![7] = cpx(wDu * etaDn * etaUp)
    const off = cScale(cMul(coh, cConj(coh)), wCross)
    r[5]![7] = off
    r[7]![5] = cConj(off)
    r[3]![3] = cpx(wUd * etaUp * lossDn)
    r[6]![6] = cpx(wDu * etaDn * lossUp)
    r[2]![2] = cpx(wUd * lossUp * etaDn)
    r[1]![1] = cpx(wDu * lossDn * etaUp)
    r[0]![0] = cpx(wUd * lossUp * lossDn + wDu * lossDn * lossUp)
    return r
  }

  const obs3 = (theta: number): CMat => [
    [C1, C0, C0],
    [C0, cpx(Math.cos(theta)), cpx(Math.sin(theta))],
    [C0, cpx(Math.sin(theta)), cpx(-Math.cos(theta))],
  ]
  const id3 = eyeC(3)
  const rhoSing = buildRhoAb(1.0)
  const a0 = obs3(0)
  const a1 = obs3(Math.PI / 2)
  const b0 = obs3((5 * Math.PI) / 4)
  const b1 = obs3((3 * Math.PI) / 4)
  const sUncond =
    traceC(mulC(kronC(a0, b0), rhoSing)).re +
    traceC(mulC(kronC(a0, b1), rhoSing)).re +
    traceC(mulC(kronC(a1, b0), rhoSing)).re -
    traceC(mulC(kronC(a1, b1), rhoSing)).re

  const rVal = 0.25
  const u = Math.sqrt(rVal)
  const projA = (x: number): CMat => {
    const inv = 1 / (1 + x * x)
    return [
      [C0, C0, C0],
      [C0, cpx(x * x * inv), cpx(x * inv)],
      [C0, cpx(x * inv), cpx(inv)],
    ]
  }
  const projB = (y: number): CMat => {
    const inv = 1 / (1 + y * y)
    return [
      [C0, C0, C0],
      [C0, cpx(inv), cpx(y * inv)],
      [C0, cpx(y * inv), cpx(y * y * inv)],
    ]
  }
  const rhoEb = buildRhoAb(rVal)
  const ma1 = projA(0)
  const ma2 = projA(u)
  const mb1 = projB(0)
  const mb2 = projB(u)
  const jEberhardR025 =
    traceC(mulC(kronC(ma1, mb1), rhoEb)).re +
    traceC(mulC(kronC(ma1, mb2), rhoEb)).re +
    traceC(mulC(kronC(ma2, mb1), rhoEb)).re -
    traceC(mulC(kronC(ma2, mb2), rhoEb)).re -
    traceC(mulC(kronC(ma1, id3), rhoEb)).re -
    traceC(mulC(kronC(id3, mb1), rhoEb)).re

  return { dim, probSrc, etaSingle, transLeak, visDyn, sUncond, jEberhardR025 }
}

function arrayEqNum(a: readonly number[], b: readonly number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function gate3DynamicalFluxChanneling(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_dynamical_flux_channeling_bell

  assert(
    p2.arm_verts === 7 && p2.arm_edges === 8 && p2.arm_plaquettes === 2 && p2.arm_gauss_dim === 63,
    'Arm topology mismatch',
  )

  // 1. Independent TS full-space 2D non-singlet microscopic Gauss commutation audit
  const tsGaussAudit = auditNonSingletMicroGaussTs(
    LAT_7V_ANCHORED_TS,
    8.0,
    p2.beta_magnetic,
    p2.chiral_phase_rad,
  )
  assert(
    tsGaussAudit.minProbeNorm > 0.5 &&
      Math.abs(tsGaussAudit.minProbeNorm - p2.nonsinglet_min_probe_norm) < 1e-11 &&
      tsGaussAudit.covCommErr < 1e-14 &&
      p2.nonsinglet_cov_gauss_comm_err < 1e-14 &&
      tsGaussAudit.bareCommViolation > 1.0 &&
      Math.abs(tsGaussAudit.bareCommViolation - p2.nonsinglet_bare_gauss_violation) < 1e-11,
    `Independent 2D non-singlet Gauss audit mismatch`,
  )

  // 2. Build all three Gauss bases independently in TS and check exact min_E2(x) floors
  const basisAnchored = buildGaussBasisTs(LAT_7V_ANCHORED_TS)
  const basisSourceOnly = buildGaussBasisTs(LAT_7V_SOURCE_ONLY_TS)
  const basisL4 = buildGaussBasisTs(LAT_8V_L4_ANCHORED_TS)

  assert(
    basisAnchored.states.length === 63 &&
      arrayEqNum(basisAnchored.minE2PerVertex, [2, 2, 2, 3, 3, 3, 3]) &&
      arrayEqNum(p2.anchored_min_e2_per_vertex, [2, 2, 2, 3, 3, 3, 3]) &&
      arrayEqNum(p2.anchored_q_bg, [1, 0, 1, 0, 0, 0, 0]),
    'Anchored 7v min_E2(x) or q_bg mismatch',
  )
  assert(
    basisSourceOnly.states.length === 63 &&
      p2.source_only_gauss_dim === 63 &&
      arrayEqNum(basisSourceOnly.minE2PerVertex, [0, 1, 2, 1, 2, 2, 3]) &&
      arrayEqNum(p2.source_only_min_e2_per_vertex, [0, 1, 2, 1, 2, 2, 3]) &&
      arrayEqNum(p2.source_only_q_bg, [2, 0, 0, 0, 0, 0, 0]),
    'Source-only 7v min_E2(x) or q_bg mismatch',
  )
  assert(
    basisL4.states.length === 72 &&
      p2.l4_arm_gauss_dim === 72 &&
      arrayEqNum(basisL4.minE2PerVertex, [3, 3, 3, 3, 4, 4, 4, 4]) &&
      arrayEqNum(p2.l4_min_e2_per_vertex, [3, 3, 3, 3, 4, 4, 4, 4]),
    'Anchored L=4 8v min_E2(x) mismatch',
  )

  // 3. Independent TS 63-dim anchored diagonalization at g^2 = 0.0, 8.0, 50.0 (zero JSON reuse)
  let maxTsRustDiff = 0
  for (const targetG of [0.0, 8.0, 50.0]) {
    const rustRow = p2.sweep.find((r) => Math.abs(r.g_sq - targetG) < 1e-9)
    if (!rustRow) continue
    const tsRes = solveLattice2DIndependentTs(
      basisAnchored,
      targetG,
      p2.beta_magnetic,
      p2.chiral_phase_rad,
      p2.t_arrival_ballistic,
    )
    maxTsRustDiff = Math.max(
      maxTsRustDiff,
      Math.abs(tsRes.etaSingle - rustRow.eta_single_arm),
      Math.abs(tsRes.transLeak - rustRow.transverse_leak_prob),
      Math.abs(tsRes.visDyn - rustRow.visibility_dyn),
      Math.abs(tsRes.sUncond - rustRow.s_uncond_chsh),
      Math.abs(tsRes.jEberhardR025 - rustRow.j_eberhard_r025),
    )
  }
  assert(maxTsRustDiff < 1e-8, `Independent TS vs Rust 63-dim anchored mismatch: ${maxTsRustDiff}`)

  // 4. Independent TS 63-dim source-only receiver-free negative control across every sweep row
  let maxSrcDiff = 0
  assert(p2.source_only_sweep.length >= 2, 'Source-only sweep must have at least 2 rows')
  for (const srcRow of p2.source_only_sweep) {
    const tsSrc = solveLattice2DIndependentTs(
      basisSourceOnly,
      srcRow.g_sq,
      p2.beta_magnetic,
      p2.chiral_phase_rad,
      p2.t_arrival_ballistic,
    )
    maxSrcDiff = Math.max(
      maxSrcDiff,
      Math.abs(tsSrc.probSrc - srcRow.prob_src),
      Math.abs(tsSrc.etaSingle - srcRow.eta_dst),
      Math.abs(tsSrc.transLeak - srcRow.transverse_leak_prob),
      Math.abs(tsSrc.sUncond - srcRow.s_uncond_chsh),
      Math.abs(tsSrc.jEberhardR025 - srcRow.j_eberhard_r025),
    )
    assert(
      srcRow.s_uncond_chsh < 2.0 && srcRow.j_eberhard_r025 < 0.0,
      `Source-only control must fail Bell and Eberhard at g^2=${srcRow.g_sq}`,
    )
  }
  const srcMax = p2.source_only_sweep[p2.source_only_sweep.length - 1]!
  assert(
    maxSrcDiff < 1e-8 && srcMax.prob_src > 0.99 && srcMax.eta_dst < 1e-5,
    `Source-only receiver-free trapping check failed (diff=${maxSrcDiff}, prob_src=${srcMax.prob_src}, eta_dst=${srcMax.eta_dst})`,
  )

  // 5. Independent TS 72-dim L = 4 anchored cross-check at g^2 = 0.0 and 50.0
  let maxL4Diff = 0
  for (const targetG of [0.0, 50.0]) {
    const l4Row = p2.l4_sweep.find((r) => Math.abs(r.g_sq - targetG) < 1e-9)
    if (!l4Row) continue
    const tsL4 = solveLattice2DIndependentTs(basisL4, targetG, 0.25, 0.25, p2.l4_t_arrival)
    maxL4Diff = Math.max(
      maxL4Diff,
      Math.abs(tsL4.etaSingle - l4Row.eta_single_arm),
      Math.abs(tsL4.transLeak - l4Row.transverse_leak_prob),
      Math.abs(tsL4.sUncond - l4Row.s_uncond_chsh),
      Math.abs(tsL4.jEberhardR025 - l4Row.j_eberhard_r025),
    )
  }
  assert(maxL4Diff < 1e-8, `Independent TS vs Rust 72-dim L=4 mismatch: ${maxL4Diff}`)

  // 6. Verify physics sweep: unconfined g^2=0 fails Bell, strong g^2 clears Garg-Mermin & Eberhard
  const g0 = p2.sweep[0]!
  const gMax = p2.sweep[p2.sweep.length - 1]!
  assert(g0.g_sq === 0, 'First sweep row must be g^2 = 0')
  assert(
    g0.eta_single_arm < 2 / 3 && g0.s_uncond_chsh < 2.0 && g0.j_eberhard_r025 < 0,
    'g^2=0 unconfined control must fail Bell and Eberhard',
  )
  assert(
    gMax.eta_single_arm > 0.90 && gMax.s_uncond_chsh > 2.4 && gMax.j_eberhard_r025 > 0.02,
    'Strong dynamical g^2 must violate CHSH (>2.4) and Eberhard (>0)',
  )

  // Verify density matrix validity and no-signaling on every sweep row
  for (const row of p2.sweep) {
    assert(row.rho_trace_err < 1e-12, `rho trace err ${row.rho_trace_err} at g^2=${row.g_sq}`)
    assert(row.rho_herm_err < 1e-14, `rho herm err ${row.rho_herm_err} at g^2=${row.g_sq}`)
    assert(row.rho_min_eig > -1e-13, `rho not PSD: min_eig=${row.rho_min_eig} at g^2=${row.g_sq}`)
    assert(row.no_signaling_err < 1e-14, `no-signaling err ${row.no_signaling_err} at g^2=${row.g_sq}`)
    assert(row.jacobi_resid < 1e-11, `jacobi resid ${row.jacobi_resid} at g^2=${row.g_sq}`)
    assert(row.eig_unitarity_err < 1e-12, `eig unitarity err ${row.eig_unitarity_err} at g^2=${row.g_sq}`)
  }

  // Eberhard window check when full sweep includes g^2 = 8.0
  const g8 = p2.sweep.find((r) => Math.abs(r.g_sq - 8.0) < 1e-9)
  if (g8) {
    assert(
      g8.eta_single_arm > 2 / 3 &&
        g8.eta_single_arm < p2.garg_mermin_threshold &&
        g8.s_uncond_chsh < 2.0 &&
        g8.j_eberhard_r025 > 0,
      'g^2 = 8.0 must lie inside Eberhard-vs-Garg-Mermin window (J > 0 while S < 2)',
    )
  }

  // Secondary L = 4 anchored cross-check bounds
  const l4g0 = p2.l4_sweep[0]!
  const l4gMax = p2.l4_sweep[p2.l4_sweep.length - 1]!
  assert(l4g0.s_uncond_chsh < 2.0 && l4g0.j_eberhard_r025 < 0, 'L=4 g^2=0 control must fail Bell')
  assert(
    l4gMax.eta_single_arm > 0.89 && l4gMax.s_uncond_chsh > 2.25 && l4gMax.j_eberhard_r025 > 0.01,
    'L=4 g^2=50 must violate CHSH & Eberhard',
  )

  recordGate(
    'ULB-G3',
    'Tier B',
    '2D Multi-Plaquette Anchored Flux-Tube Channeling, Source-Only Control, L=4 & Non-Singlet Gauss',
    true,
    `TS=Rust diffs (63v=${maxTsRustDiff.toExponential(1)}, srcOnly=${maxSrcDiff.toExponential(1)}, 72vL4=${maxL4Diff.toExponential(1)}), anchored g^2=50 (eta=${gMax.eta_single_arm.toFixed(4)}, S=${gMax.s_uncond_chsh.toFixed(4)}) vs src-only trapping (prob_src=${srcMax.prob_src.toFixed(4)}, eta_dst=${srcMax.eta_dst.toExponential(2)}, S=${srcMax.s_uncond_chsh.toFixed(4)}<2), L=4 S=${l4gMax.s_uncond_chsh.toFixed(3)}`,
    t0,
  )
}

// =================================================================================================
// GATE ULB-G4: Independent TS Garg-Mermin CHSH, Universal Eberhard 2/3, No-Signaling & Bare-U
// =================================================================================================

function gate4UnconditionedBellBounds(art: RustArtifact): void {
  const t0 = performance.now()
  const p2 = art.part2_dynamical_flux_channeling_bell

  // 1. Exhaustive 16-assignment LHV check for Clauser-Horne / Eberhard inequality
  for (let mask = 0; mask < 16; mask++) {
    const a1 = (mask >> 0) & 1
    const a2 = (mask >> 1) & 1
    const b1 = (mask >> 2) & 1
    const b2 = (mask >> 3) & 1
    const ch = a1 * b1 + a1 * b2 + a2 * b1 - a2 * b2 - a1 - b1
    assert(ch <= 0, `Deterministic LHV CH > 0 at mask ${mask}`)
  }

  // 2. Independent TS 9x9 density matrix check across eta grid
  const obs3 = (theta: number): CMat => [
    [C1, C0, C0],
    [C0, cpx(Math.cos(theta)), cpx(Math.sin(theta))],
    [C0, cpx(Math.sin(theta)), cpx(-Math.cos(theta))],
  ]
  const id3 = eyeC(3)
  const a0 = obs3(0)
  const a1 = obs3(Math.PI / 2)
  const b0 = obs3((5 * Math.PI) / 4)
  const b1 = obs3((3 * Math.PI) / 4)

  const buildRho = (eta: number, v: number): CMat => {
    const r = zerosC(9)
    r[0]![0] = cpx((1 - eta) ** 2)
    r[1]![1] = cpx(((1 - eta) * eta) / 2)
    r[2]![2] = cpx(((1 - eta) * eta) / 2)
    r[3]![3] = cpx((eta * (1 - eta)) / 2)
    r[6]![6] = cpx((eta * (1 - eta)) / 2)
    r[4]![4] = cpx((eta * eta * (1 - v)) / 4)
    r[8]![8] = cpx((eta * eta * (1 - v)) / 4)
    r[5]![5] = cpx((eta * eta * (1 + v)) / 4)
    r[7]![7] = cpx((eta * eta * (1 + v)) / 4)
    r[5]![7] = cpx(-(eta * eta * v) / 2)
    r[7]![5] = cpx(-(eta * eta * v) / 2)
    return r
  }

  const gargThresh = 2 * (Math.SQRT2 - 1)
  let maxChshFormulaErr = 0
  let maxNsErr = 0
  for (const eta of [1 / 16, 0.5, 2 / 3, 0.75, gargThresh, 0.9, 1.0]) {
    const rho = buildRho(eta, 1.0)
    const tr = traceC(rho)
    assert(Math.abs(tr.re - 1) < 1e-14 && Math.abs(tr.im) < 1e-14, `rho trace != 1 at eta=${eta}`)
    const e00 = traceC(mulC(kronC(a0, b0), rho)).re
    const e01 = traceC(mulC(kronC(a0, b1), rho)).re
    const e10 = traceC(mulC(kronC(a1, b0), rho)).re
    const e11 = traceC(mulC(kronC(a1, b1), rho)).re
    const sMat = e00 + e01 + e10 - e11
    const sExact = 2 * Math.SQRT2 * eta * eta + 2 * (1 - eta) * (1 - eta)
    maxChshFormulaErr = Math.max(maxChshFormulaErr, Math.abs(sMat - sExact))

    // No-signaling check: Alice marginal independent of Bob's angle
    const mA0 = traceC(mulC(kronC(a0, id3), rho)).re
    maxNsErr = Math.max(maxNsErr, Math.abs(mA0 - (1 - eta)))
    if (eta < gargThresh - 1e-9) {
      assert(sMat < 2.0, `Expected S < 2 below Garg-Mermin at eta=${eta}`)
    } else if (eta > gargThresh + 1e-9) {
      assert(sMat > 2.0, `Expected S > 2 above Garg-Mermin at eta=${eta}`)
    }
  }
  assert(maxChshFormulaErr < 1e-14 && maxNsErr < 1e-14, '9x9 CHSH / no-signaling formula error')

  // 3. Independent TS 9x9 Eberhard density matrix & 3x3 click projector operator check (matching Lean Theorem 3)
  const buildEberhardRho = (eta: number, rVal: number): CMat => {
    const den = 1 + rVal * rVal
    const r = zerosC(9)
    r[0]![0] = cpx((1 - eta) ** 2)
    r[1]![1] = cpx(((1 - eta) * eta * rVal * rVal) / den)
    r[2]![2] = cpx(((1 - eta) * eta) / den)
    r[3]![3] = cpx((eta * (1 - eta)) / den)
    r[6]![6] = cpx((eta * (1 - eta) * rVal * rVal) / den)
    r[5]![5] = cpx((eta * eta) / den)
    r[7]![7] = cpx((eta * eta * rVal * rVal) / den)
    r[5]![7] = cpx(-(eta * eta * rVal) / den)
    r[7]![5] = cpx(-(eta * eta * rVal) / den)
    return r
  }
  const clickProjA = (x: number): CMat => {
    const inv = 1 / (1 + x * x)
    return [
      [C0, C0, C0],
      [C0, cpx(x * x * inv), cpx(x * inv)],
      [C0, cpx(x * inv), cpx(inv)],
    ]
  }
  const clickProjB = (y: number): CMat => {
    const inv = 1 / (1 + y * y)
    return [
      [C0, C0, C0],
      [C0, cpx(inv), cpx(y * inv)],
      [C0, cpx(y * inv), cpx(y * y * inv)],
    ]
  }
  let maxEbOpErr = 0
  let maxP22Err = 0
  for (const rVal of [0.05, 0.25, 1.0]) {
    const u = Math.sqrt(rVal)
    const ma1 = clickProjA(0)
    const ma2 = clickProjA(u)
    const mb1 = clickProjB(0)
    const mb2 = clickProjB(u)
    assert(
      maxDiffC(mulC(ma2, ma2), ma2) < 1e-14 && maxDiffC(mulC(mb2, mb2), mb2) < 1e-14,
      `3x3 click projector idempotence failed at r=${rVal}`,
    )
    for (const eta of [1 / 16, 2 / 3, 0.75, 0.95]) {
      const rhoEb = buildEberhardRho(eta, rVal)
      assert(Math.abs(traceC(rhoEb).re - 1) < 1e-14, `Eberhard rho trace != 1`)
      const p11 = traceC(mulC(kronC(ma1, mb1), rhoEb)).re
      const p12 = traceC(mulC(kronC(ma1, mb2), rhoEb)).re
      const p21 = traceC(mulC(kronC(ma2, mb1), rhoEb)).re
      const p22 = traceC(mulC(kronC(ma2, mb2), rhoEb)).re
      const pa1 = traceC(mulC(kronC(ma1, id3), rhoEb)).re
      const pb1 = traceC(mulC(kronC(id3, mb1), rhoEb)).re
      maxP22Err = Math.max(maxP22Err, Math.abs(p22))
      const jOp = p11 + p12 + p21 - p22 - pa1 - pb1
      const jExact =
        ((rVal * rVal * eta) / ((1 + rVal * rVal) * (1 + rVal))) *
        (eta * (3 + rVal) - 2 * (1 + rVal))
      maxEbOpErr = Math.max(maxEbOpErr, Math.abs(jOp - jExact))
    }
  }
  assert(maxP22Err < 1e-14 && maxEbOpErr < 1e-14, `9x9 Eberhard operator mismatch: p22=${maxP22Err} j=${maxEbOpErr}`)

  // 4. Bare-U eta = 1/16 control cross-check against Rust & 0.67 < eta < 0.82 window
  const bareEta = 1 / 16
  const bareS = 2 * Math.SQRT2 * bareEta * bareEta + 2 * (1 - bareEta) * (1 - bareEta)
  const r025 = 0.25
  const bareJ =
    ((r025 * r025 * bareEta) / ((1 + r025 * r025) * (1 + r025))) *
    (bareEta * (3 + r025) - 2 * (1 + r025))
  assert(
    Math.abs(bareS - p2.bare_u_control_s_uncond) < 1e-12 &&
      Math.abs(bareJ - p2.bare_u_control_j_eberhard_r025) < 1e-12 &&
      bareS < 2.0 &&
      bareJ < 0,
    'Bare-U eta=1/16 negative control mismatch',
  )

  for (const etaWin of [0.68, 0.75, 0.81]) {
    const sWin = 2 * Math.SQRT2 * etaWin * etaWin + 2 * (1 - etaWin) * (1 - etaWin)
    const rWin = (3 * etaWin - 2) / 4
    const jWin =
      ((rWin * rWin * etaWin) / ((1 + rWin * rWin) * (1 + rWin))) *
      (etaWin * (3 + rWin) - 2 * (1 + rWin))
    assert(sWin < 2.0 && jWin > 0, `Eberhard-positive / CHSH-negative window failed at eta=${etaWin}`)
  }

  recordGate(
    'ULB-G4',
    'Tier A/B',
    'Unconditioned Garg-Mermin CHSH, Explicit 9x9 Eberhard Operator & Bare-U Control',
    true,
    `16/16 LHV CH<=0, 9x9 CHSH err=${maxChshFormulaErr.toExponential(1)}, 9x9 Eberhard op err=${maxEbOpErr.toExponential(1)} (P22=${maxP22Err.toExponential(1)}), no-sig=${maxNsErr.toExponential(1)}, window (0.67,0.82) verified, bare-U eta=1/16 S=${bareS.toFixed(4)}<2 J=${bareJ.toFixed(5)}<0`,
    t0,
  )
}

// =================================================================================================
// GATE ULB-G5: Epistemic 3-Tier Boundary & Runtime / Accurate macOS RSS Resource Budgets
// =================================================================================================

function gate5EpistemicAndBudgets(art: RustArtifact): void {
  const t0 = performance.now()
  const scope = art.epistemic_scope
  assert(
    scope.tier_a_lean_module === 'code/proof/Vibe/UnifiedLinkBeatAndBellTransport.lean',
    'Tier A module path mismatch',
  )
  assert(
    scope.tier_b_rust_engine === 'code/compute/physics/unified-link-bell-qca-rust/src/main.rs',
    'Tier B engine path mismatch',
  )
  assert(
    scope.tier_c_open_boundary.includes('L^2(SU(3))') &&
      scope.tier_c_open_boundary.includes('0-link bare U') &&
      scope.tier_c_open_boundary.includes('minimal base rule') &&
      scope.tier_c_open_boundary.includes('pinned static emitter-receiver Gauss charges') &&
      scope.tier_c_open_boundary.includes('receiver-free'),
    'Tier C boundary must explicitly separate 0-link bare U, pinned anchored links, receiver-free open frontier, and continuum L^2(SU(3))',
  )

  const p2 = art.part2_dynamical_flux_channeling_bell
  const g0 = p2.sweep[0]!
  const gMax = p2.sweep[p2.sweep.length - 1]!
  const srcMax = p2.source_only_sweep[p2.source_only_sweep.length - 1]!
  assert(
    p2.bare_u_control_s_uncond < 2.0 &&
      g0.s_uncond_chsh < 2.0 &&
      srcMax.s_uncond_chsh < 2.0 &&
      srcMax.eta_dst < 1e-5 &&
      gMax.s_uncond_chsh > 2.4 &&
      gMax.j_eberhard_r025 > 0.02,
    '3-tier quantitative separation failed',
  )

  const wallMs = performance.now() - START_MS
  const mem = process.memoryUsage()
  const peakRssBytes = Math.max(mem.rss, process.resourceUsage().maxRSS * 1024)
  const peakRssMb = peakRssBytes / (1024 * 1024)
  assert(wallMs < MAX_WALL_MS, `Verifier wall time ${wallMs.toFixed(0)} ms exceeded ${MAX_WALL_MS} ms`)
  assert(peakRssBytes < MAX_RSS_BYTES, `Verifier peak RSS ${peakRssMb.toFixed(1)} MB exceeded 256 MB`)

  recordGate(
    'ULB-G5',
    'Tier A/B/C',
    'Epistemic 3-Tier Separation & Wall-Time / Accurate macOS RSS Resource Budgets',
    true,
    `3-tier boundary verified (bare-U S=${p2.bare_u_control_s_uncond.toFixed(3)} & g^2=0 S=${g0.s_uncond_chsh.toFixed(3)} < 2 vs dynamical link S=${gMax.s_uncond_chsh.toFixed(3)} > 2, L^2(SU(3)) explicit Tier C), wall=${wallMs.toFixed(0)} ms (<5000 ms), peakRSS=${peakRssMb.toFixed(1)} MB (<256 MB)`,
    t0,
  )
}

// =================================================================================================
// GATE ULB-G6: Static Lean 4 Purity (6 Headline Theorems, 0 if_pos/if_neg), Cargo & Hygiene Audit
// =================================================================================================

function stripLeanComments(src: string): string {
  let out = ''
  let blockDepth = 0
  let inLine = false
  let i = 0
  while (i < src.length) {
    const ch = src[i]!
    const next = src[i + 1] ?? ''
    if (inLine) {
      if (ch === '\n') {
        inLine = false
        out += '\n'
      }
      i++
      continue
    }
    if (blockDepth > 0) {
      if (ch === '/' && next === '-') {
        blockDepth++
        i += 2
        continue
      }
      if (ch === '-' && next === '/') {
        blockDepth--
        i += 2
        continue
      }
      if (ch === '\n') out += '\n'
      i++
      continue
    }
    if (ch === '/' && next === '-') {
      blockDepth = 1
      i += 2
      continue
    }
    if (ch === '-' && next === '-') {
      inLine = true
      i += 2
      continue
    }
    out += ch
    i++
  }
  return out
}

function gate6LeanCargoPrngAndHygiene(rawArtifact: string, artifactPath: string): void {
  const t0 = performance.now()

  assert(existsSync(LEAN_MODULE_PATH), `Missing Lean module ${LEAN_MODULE_PATH}`)
  assert(existsSync(RUST_SOURCE_PATH), `Missing Rust source ${RUST_SOURCE_PATH}`)
  assert(existsSync(CARGO_TOML_PATH), `Missing Cargo.toml ${CARGO_TOML_PATH}`)

  const leanRaw = readFileSync(LEAN_MODULE_PATH, 'utf8')
  const rustRaw = readFileSync(RUST_SOURCE_PATH, 'utf8')
  const cargoRaw = readFileSync(CARGO_TOML_PATH, 'utf8')
  const verifierRaw = readFileSync(VERIFIER_SOURCE_PATH, 'utf8')
  const leanCode = stripLeanComments(leanRaw)

  const reqImports = [
    'import Vibe.Base.Q8',
    'import Vibe.Base.LinearAlgebra',
    'import Vibe.Base.RealAnalysis',
    'import Vibe.Base.MathlibBridges',
    'import Vibe.Fock.Ring',
    'import Vibe.DynamicalFermionGaugeBinding',
    'import Vibe.DynamicalGauge3D4DSU3',
    'import Vibe.DynamicalQECAndGaugeClosure',
  ]
  for (const reqImp of reqImports) {
    assert(leanCode.includes(reqImp), `Missing required Lean import: ${reqImp}`)
  }
  assert(!leanCode.includes('import Vibe.Base.BinaryTetrahedral'), 'Unused import Vibe.Base.BinaryTetrahedral must stay removed')
  for (const reqDef of ['ulbEberhardRho', 'ulbClickProjA', 'ulbClickProjB', 'ulbChOp']) {
    assert(leanCode.includes(reqDef), `Missing explicit Eberhard matrix definition: ${reqDef}`)
  }
  assert(/\bset_option\s+autoImplicit\s+false\b/.test(leanCode), 'Missing set_option autoImplicit false')

  const forbiddenLean: readonly (readonly [string, RegExp])[] = [
    ['sor' + 'ry', new RegExp('\\b' + 'sor' + 'ry\\b')],
    ['ax' + 'iom', new RegExp('\\b' + 'ax' + 'iom\\b')],
    ['native_' + 'decide', new RegExp('\\b' + 'native_' + 'decide\\b')],
    ['un' + 'safe', new RegExp('\\b' + 'un' + 'safe\\b')],
    ['implemented_' + 'by', new RegExp('\\b' + 'implemented_' + 'by\\b')],
    ['open ' + 'Classical', new RegExp('\\bopen\\s+' + 'Classical\\b')],
    ['if_' + 'pos', new RegExp('\\b' + 'if_' + 'pos\\b')],
    ['if_' + 'neg', new RegExp('\\b' + 'if_' + 'neg\\b')],
    ['bare import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/],
  ]
  for (const [label, re] of forbiddenLean) {
    assert(!re.test(leanCode), `Forbidden Lean construct (${label}) found in UnifiedLinkBeatAndBellTransport.lean`)
  }

  const expectedHeadlines = [
    'thm_ulb_link_beat_unitarity_and_local_gauss',
    'thm_ulb_dynamical_flux_channeling_schur_bound',
    'thm_ulb_unconditioned_chsh_eberhard_garg_mermin',
    'thm_ulb_nonabelian_q8_delta27_link_upgrade',
    'thm_ulb_exact_cyclotomic_bigint_link_preservation',
    'thm_ulb_tier_c_zero_link_and_continuum_boundary',
  ]
  const nsStack: string[] = []
  const foundHeadlines: string[] = []
  for (const rawLine of leanCode.split('\n')) {
    const line = rawLine.trim()
    if (line.length === 0) continue
    const nsM = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsM) {
      nsStack.push(nsM[1]!)
      continue
    }
    const endM = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endM) {
      const top = nsStack.pop()
      assert(top === endM[1], `Mismatched Lean end ${endM[1]} (expected ${top ?? 'none'})`)
      continue
    }
    const thmM = /^(?:(private|public|protected)\s+)?theorem\s+([^\s(:]+)/.exec(line)
    if (thmM) {
      const vis = thmM[1]
      const name = thmM[2]!
      assert(/^[A-Za-z0-9_']+$/.test(name), `Theorem name must be pure ASCII: ${name}`)
      if (vis !== 'private') {
        foundHeadlines.push(name)
      }
    }
  }
  assert(nsStack.length === 0, `Unclosed Lean namespaces: ${nsStack.join(', ')}`)
  assert(
    foundHeadlines.length === expectedHeadlines.length,
    `Expected ${expectedHeadlines.length} public headline theorems, found ${foundHeadlines.length}: ${foundHeadlines.join(', ')}`,
  )
  for (const name of expectedHeadlines) {
    assert(foundHeadlines.includes(name), `Missing expected headline theorem: ${name}`)
  }

  // Curated-dep Cargo.toml & zero-PRNG Rust audit
  assertCuratedRustCargoToml(cargoRaw, 'unified-link-bell-qca-rust/Cargo.toml')
  for (const prngToken of ['rand::', 'StdRng', 'SmallRng', 'xorshift', 'splitmix', 'lcg_']) {
    assert(!rustRaw.toLowerCase().includes(prngToken.toLowerCase()), `Forbidden PRNG token ${prngToken} in Rust`)
  }

  // Open-source & timeless hygiene scan across all module files (full standard regex set)
  const hygienePatterns: readonly (readonly [string, RegExp])[] = [
    ['em-dash', /\u2014/],
    ['vr-tag', new RegExp('\\bV' + 'R-\\d+')],
    ['build-host-arm', new RegExp('\\bM' + '3\\b')],
    ['build-host-mini', new RegExp('mac' + '-mini', 'i')],
    ['cloud-vm', new RegExp('\\bdrop' + 'let\\b', 'i')],
    ['temp-series-tag', new RegExp('front' + 'ier\\d+', 'i')],
    ['phase-dash-tag', new RegExp('-' + 'p\\d+-', 'i')],
    ['process-cwd', new RegExp('process' + '\\.cwd')],
    ['math-random', new RegExp('Math' + '\\.random')],
    ['users-path', new RegExp('/' + 'Users/')],
    ['home-path', new RegExp('/' + 'home/[A-Za-z0-9._-]+/')],
    ['build-host-book', new RegExp('Mac' + 'Book', 'i')],
    ['dot-local', new RegExp('\\.' + 'local(?=[:/\'"`\\s]|$)')],
    ['private-notes', new RegExp('note' + '/project')],
    ['worktree-path', new RegExp('\\.work' + 'tree/')],
    ['monorepo-crew', new RegExp('base' + '/crew/')],
    ['portable-pc', new RegExp('\\blap' + 'tops?\\b', 'i')],
    ['timeless-phase-num', new RegExp('\\bPha' + 'se\\s*1\\d\\b', 'i')],
    ['timeless-track-num', new RegExp('\\bTra' + 'ck\\s*1\\d[A-H]?\\b', 'i')],
    ['timeless-wp-tag', new RegExp('\\bW' + 'P-\\d+', 'i')],
    ['allcaps-brand', new RegExp('\\bVI' + 'BE\\b')],
    ['overclaimed-unanchored-channel', new RegExp('self' + '-assembl', 'i')],
  ]
  const scannedFiles: readonly (readonly [string, string])[] = [
    ['UnifiedLinkBeatAndBellTransport.lean', leanRaw],
    ['unified-link-bell-qca-rust/src/main.rs', rustRaw],
    ['unified-link-bell-qca-rust/Cargo.toml', cargoRaw],
    ['test/verify/unified-link-bell-qca.ts', verifierRaw],
    [artifactPath, rawArtifact],
  ]
  for (const [label, text] of scannedFiles) {
    for (const [rule, re] of hygienePatterns) {
      assert(!re.test(text), `Hygiene violation (${rule}) in ${label}`)
    }
  }

  recordGate(
    'ULB-G6',
    'Tier A',
    'Lean 4 Static Audit (6 ASCII Theorems, 0 if_pos/if_neg), Curated-Dep/Zero-PRNG Rust & Hygiene Scan',
    true,
    `6/6 ASCII headline theorems (thm_ulb_*), ${reqImports.length}/${reqImports.length} required Vibe imports, 4/4 explicit Eberhard defs, 0 forbidden Lean constructs, 0 if_pos/if_neg, curated Cargo deps, 0 PRNGs, 0 hygiene leaks (${hygienePatterns.length} rules x ${scannedFiles.length} files)`,
    t0,
  )
}

// =================================================================================================
// MAIN EXECUTION
// =================================================================================================

const cliOpts = parseCli()
const { data: rustArtifact, raw: rawRustJson } = loadRustArtifactFailClosed(cliOpts)

gate1LinkBeatAndCyclotomic(rustArtifact)
gate2JunctionAndNonAbelian(rustArtifact)
gate3DynamicalFluxChanneling(rustArtifact)
gate4UnconditionedBellBounds(rustArtifact)
gate5EpistemicAndBudgets(rustArtifact)
gate6LeanCargoPrngAndHygiene(rawRustJson, cliOpts.rustJsonPath)

const totalMs = performance.now() - START_MS
const mem = process.memoryUsage()
const peakRssMb = Math.max(mem.rss / (1024 * 1024), process.resourceUsage().maxRSS / 1024)
const heapMb = mem.heapUsed / (1024 * 1024)
const passedCount = GATES.filter((g) => g.passed).length

console.log(
  `\nSUMMARY: ${passedCount}/${GATES.length} gates PASSED in ${totalMs.toFixed(0)} ms, RSS ${peakRssMb.toFixed(1)} MB (unified-link-bell-qca / mode=${rustArtifact.mode}).`,
)
assert(passedCount === GATES.length, 'all gates must pass')

const metricsPayload = {
  rssMb: Number(peakRssMb.toFixed(2)),
  heapMb: Number(heapMb.toFixed(2)),
  ms: Number(totalMs.toFixed(2)),
  suite: 'unified-link-bell-qca',
  mode: rustArtifact.mode,
  gatesPassed: passedCount,
  gatesTotal: GATES.length,
}
console.log(`${METRICS_PREFIX}${JSON.stringify(metricsPayload)}`)

export {}
