// =================================================================================================
// DETERMINISTIC PLANCK 2018 PR3 POLARIZATION (TE + EE) & PANTHEON+ SH0ES BINNED EXTRACTOR
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Reads and SHA-256-hashes five official public upstream datasets:
//   1. NASA IRSA Planck 2018 PR3 binned TE power spectrum (66 multipole bins, ell = 47.7..1988.0):
//      COM_PowerSpect_CMB-TE-binned_R3.02.txt
//   2. NASA IRSA Planck 2018 PR3 binned EE power spectrum (66 multipole bins, ell = 47.7..1988.0):
//      COM_PowerSpect_CMB-EE-binned_R3.02.txt
//   3. NASA IRSA Planck 2018 PR3 best-fit Lambda-CDM theory spectrum (2507 multipoles, ell = 2..2508):
//      COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt
//   4. Pantheon+ SH0ES Type Ia Supernova catalog (1701 light curves, Brout et al. 2022):
//      Pantheon+SH0ES.dat
//   5. Pantheon+ SH0ES full 1701x1701 STAT+SYS covariance matrix:
//      Pantheon+SH0ES_STAT+SYS.cov
//
// Compresses the Brout et al. (2022) cosmology Hubble-flow sample (zHD > 0.01, 1590 SNe) via exact
// fiducial-residual generalized least-squares (GLS) Cholesky projection into 20 redshift bins with
// exact projected 20x20 STAT+SYS covariance, cross-checking flat Lambda-CDM Omega_m against both
// the full 1590-SN covariance and Brout et al. (2022) (Omega_m = 0.334 +/- 0.018).
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-cosmo-polarization-pantheon.ts [--commit]
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..')
const RAW_ROOT = resolve(REPO_ROOT, 'tmp/cosmo-pol-raw')
const OUT_DIR = resolve(REPO_ROOT, 'note/data/cosmo')
const OUT_FILE = resolve(OUT_DIR, 'planck-ttteee-pantheon-public.json')

const MAX_JSON_BYTES = 95 * 1024
const C_KM_S = 299_792.458
const FID_OMEGA_M = 0.334
const FID_H0 = 70.0
const NUM_SN_BINS = 20

const URL_PLANCK_TE_BINNED =
  'https://irsa.ipac.caltech.edu/data/Planck/release_3/ancillary-data/cosmoparams/COM_PowerSpect_CMB-TE-binned_R3.02.txt'
const URL_PLANCK_EE_BINNED =
  'https://irsa.ipac.caltech.edu/data/Planck/release_3/ancillary-data/cosmoparams/COM_PowerSpect_CMB-EE-binned_R3.02.txt'
const URL_PLANCK_THEORY =
  'https://irsa.ipac.caltech.edu/data/Planck/release_3/ancillary-data/cosmoparams/COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt'
const URL_PANTHEON_DAT =
  'https://raw.githubusercontent.com/PantheonPlusSH0ES/DataRelease/main/Pantheon%2B_Data/4_DISTANCES_AND_COVAR/Pantheon%2BSH0ES.dat'
const URL_PANTHEON_COV =
  'https://raw.githubusercontent.com/PantheonPlusSH0ES/DataRelease/main/Pantheon%2B_Data/4_DISTANCES_AND_COVAR/Pantheon%2BSH0ES_STAT%2BSYS.cov'

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`EXTRACTOR ASSERTION FAILED: ${message}`)
  }
}

function sha256Hex(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

function roundTo(val: number, decimals: number): number {
  assert(Number.isFinite(val), `Non-finite float in roundTo: ${String(val)}`)
  const factor = Math.pow(10, decimals)
  const rounded = Math.round(val * factor) / factor
  return Math.abs(rounded) < 1e-15 || Object.is(rounded, -0) ? 0 : rounded
}

function cleanSig(val: number, sigDigits: number): number {
  assert(Number.isFinite(val), `Non-finite float in cleanSig: ${String(val)}`)
  if (Math.abs(val) < 1e-15 || Object.is(val, -0)) {
    return 0
  }
  const out = Number(val.toPrecision(sigDigits))
  return Math.abs(out) < 1e-15 || Object.is(out, -0) ? 0 : out
}

interface ResourceData {
  readonly url: string
  readonly bytes: number
  readonly sha256: string
  readonly text: string
}

async function fetchCachedText(url: string, cacheFileName: string): Promise<ResourceData> {
  const cachePath = resolve(RAW_ROOT, cacheFileName)
  if (existsSync(cachePath) && statSync(cachePath).size > 0) {
    const buf = readFileSync(cachePath)
    return {
      url,
      bytes: buf.length,
      sha256: sha256Hex(buf),
      text: buf.toString('utf8'),
    }
  }
  mkdirSync(RAW_ROOT, { recursive: true })
  let lastErr: unknown = null
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ClueSurfCosmoExtractor/1.0)',
          Accept: 'text/plain, */*',
        },
      })
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} fetching ${url}`)
      }
      const buf = Buffer.from(await res.arrayBuffer())
      assert(buf.length > 0, `Empty body from ${url}`)
      writeFileSync(cachePath, buf)
      return {
        url,
        bytes: buf.length,
        sha256: sha256Hex(buf),
        text: buf.toString('utf8'),
      }
    } catch (err) {
      lastErr = err
      if (attempt < 3) {
        await new Promise((r) => setTimeout(r, attempt * 1000))
      }
    }
  }
  throw new Error(`Failed to fetch ${url} after 3 attempts: ${String(lastErr)}`)
}

function findLocalPantheonDir(cliDir: string | null): string | null {
  const candidates: string[] = []
  if (cliDir !== null) {
    candidates.push(isAbsolute(cliDir) ? cliDir : resolve(REPO_ROOT, cliDir))
  }
  const envDir = process.env['COSMO_PANTHEON_DIR']
  if (typeof envDir === 'string' && envDir.length > 0) {
    candidates.push(isAbsolute(envDir) ? envDir : resolve(REPO_ROOT, envDir))
  }
  const relTail = 'hold/resource/github.com/PantheonPlusSH0ES/DataRelease/Pantheon+_Data/4_DISTANCES_AND_COVAR'
  candidates.push(resolve(REPO_ROOT, '..', '..', relTail))
  candidates.push(resolve(REPO_ROOT, '..', '..', '..', relTail))
  candidates.push(resolve(REPO_ROOT, '..', '..', '..', '..', relTail))

  for (const dir of candidates) {
    const datPath = resolve(dir, 'Pantheon+SH0ES.dat')
    const covPath = resolve(dir, 'Pantheon+SH0ES_STAT+SYS.cov')
    if (existsSync(datPath) && existsSync(covPath)) {
      return dir
    }
  }
  return null
}

async function loadPantheonFile(
  localDir: string | null,
  fileName: string,
  url: string,
): Promise<ResourceData> {
  if (localDir !== null) {
    const localPath = resolve(localDir, fileName)
    if (existsSync(localPath) && statSync(localPath).size > 0) {
      const buf = readFileSync(localPath)
      return {
        url,
        bytes: buf.length,
        sha256: sha256Hex(buf),
        text: buf.toString('utf8'),
      }
    }
  }
  return fetchCachedText(url, fileName)
}

interface PlanckTheoryRow {
  readonly ell: number
  readonly tt: number
  readonly te: number
  readonly ee: number
}

function parsePlanckTheory(text: string): {
  readonly byEll: Map<number, PlanckTheoryRow>
  readonly ellMin: number
  readonly ellMax: number
  readonly rowCount: number
} {
  const byEll = new Map<number, PlanckTheoryRow>()
  let ellMin = Infinity
  let ellMax = -Infinity
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    const cols = line.split(/\s+/)
    assert(cols.length >= 4, `Unexpected Planck theory row: ${line}`)
    const ell = Number.parseInt(cols[0] ?? '', 10)
    const tt = Number.parseFloat(cols[1] ?? '')
    const te = Number.parseFloat(cols[2] ?? '')
    const ee = Number.parseFloat(cols[3] ?? '')
    assert(Number.isInteger(ell) && ell >= 2, `Invalid multipole ell: ${cols[0] ?? ''}`)
    assert(Number.isFinite(tt) && Number.isFinite(te) && Number.isFinite(ee), `Invalid theory power at ell=${ell}`)
    byEll.set(ell, { ell, tt, te, ee })
    if (ell < ellMin) ellMin = ell
    if (ell > ellMax) ellMax = ell
  }
  assert(ellMin === 2 && ellMax === 2508, `Expected Planck theory ell=2..2508, got ${ellMin}..${ellMax}`)
  assert(byEll.size === 2507, `Expected 2507 theory multipoles, got ${byEll.size}`)
  return { byEll, ellMin, ellMax, rowCount: byEll.size }
}

function interpTheory(
  byEll: Map<number, PlanckTheoryRow>,
  ellEff: number,
  channel: 'te' | 'ee',
): number {
  const lo = Math.floor(ellEff)
  const hi = Math.ceil(ellEff)
  const sLo = byEll.get(lo)
  const sHi = byEll.get(hi)
  assert(sLo !== undefined && sHi !== undefined, `Theory interpolation out of range at ell=${ellEff}`)
  const vLo = channel === 'te' ? sLo.te : sLo.ee
  const vHi = channel === 'te' ? sHi.te : sHi.ee
  if (lo === hi) return vLo
  return vLo + (ellEff - lo) * (vHi - vLo)
}

interface PlanckPolBin {
  readonly ell_eff: number
  readonly d_ell_obs: number
  readonly sigma_minus: number
  readonly sigma_plus: number
  readonly sigma_sym: number
  readonly d_ell_lcdm: number
  readonly d_ell_theory_interp: number
}

function parsePlanckPolBinned(
  text: string,
  byEll: Map<number, PlanckTheoryRow>,
  channel: 'te' | 'ee',
): { readonly bins: PlanckPolBin[]; readonly nullChi2: number } {
  const bins: PlanckPolBin[] = []
  let nullChi2 = 0
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    const cols = line.split(/\s+/)
    assert(cols.length >= 5, `Unexpected Planck binned ${channel.toUpperCase()} line: ${line}`)
    const ellEff = Number.parseFloat(cols[0] ?? '')
    const dObs = Number.parseFloat(cols[1] ?? '')
    const sigMinus = Number.parseFloat(cols[2] ?? '')
    const sigPlus = Number.parseFloat(cols[3] ?? '')
    const dBestFit = Number.parseFloat(cols[4] ?? '')
    assert(
      Number.isFinite(ellEff) &&
        Number.isFinite(dObs) &&
        Number.isFinite(sigMinus) &&
        Number.isFinite(sigPlus) &&
        Number.isFinite(dBestFit) &&
        sigMinus > 0 &&
        sigPlus > 0,
      `Invalid numeric row in Planck ${channel.toUpperCase()}: ${line}`,
    )
    if (channel === 'ee') {
      assert(dBestFit > 0, `EE BestFit must be positive at ell=${ellEff}`)
    }
    const sigSym = 0.5 * (sigMinus + sigPlus)
    const dInterp = interpTheory(byEll, ellEff, channel)
    const z = (dObs - dBestFit) / sigSym
    nullChi2 += z * z
    bins.push({
      ell_eff: roundTo(ellEff, 6),
      d_ell_obs: roundTo(dObs, 6),
      sigma_minus: roundTo(sigMinus, 6),
      sigma_plus: roundTo(sigPlus, 6),
      sigma_sym: roundTo(sigSym, 6),
      d_ell_lcdm: roundTo(dBestFit, 6),
      d_ell_theory_interp: roundTo(dInterp, 6),
    })
  }
  assert(bins.length === 66, `Expected 66 Planck PR3 ${channel.toUpperCase()} bins, got ${bins.length}`)
  for (let i = 1; i < bins.length; i += 1) {
    assert(bins[i]!.ell_eff > bins[i - 1]!.ell_eff, `${channel.toUpperCase()} ell_eff must increase strictly`)
  }
  return { bins, nullChi2 }
}

// =================================================================================================
// 32-POINT GAUSS-LEGENDRE INTEGRATOR FOR EXACT FLAT-LCDM DISTANCE MODULUS
// =================================================================================================

function buildGaussLegendre(n: number): { readonly nodes: Float64Array; readonly weights: Float64Array } {
  const nodes = new Float64Array(n)
  const weights = new Float64Array(n)
  const m = Math.floor((n + 1) / 2)
  for (let i = 0; i < m; i += 1) {
    let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5))
    let dp = 0
    for (let iter = 0; iter < 60; iter += 1) {
      let p0 = 1.0
      let p1 = x
      for (let k = 2; k <= n; k += 1) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k
        p0 = p1
        p1 = pk
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1.0)
      const dx = p1 / dp
      x -= dx
      if (Math.abs(dx) < 1e-15) break
    }
    const w = 2.0 / ((1.0 - x * x) * dp * dp)
    nodes[i] = -x
    nodes[n - 1 - i] = x
    weights[i] = w
    weights[n - 1 - i] = w
  }
  return { nodes, weights }
}

const GL32 = buildGaussLegendre(32)

function flatLcdmMu(zHd: number, zHel: number, omegaM: number, h0: number): number {
  const half = 0.5 * zHd
  let integral = 0.0
  for (let k = 0; k < GL32.nodes.length; k += 1) {
    const z = half * (GL32.nodes[k]! + 1.0)
    const zp1 = 1.0 + z
    const e = Math.sqrt(omegaM * zp1 * zp1 * zp1 + (1.0 - omegaM))
    integral += GL32.weights[k]! / e
  }
  const dComovingMpc = (C_KM_S / h0) * half * integral
  const dLMpc = (1.0 + zHel) * dComovingMpc
  return 5.0 * Math.log10(dLMpc) + 25.0
}

// =================================================================================================
// DENSE LINEAR ALGEBRA (CHOLESKY FACTORIZATION & TRIANGULAR SOLVES ON Float64Array)
// =================================================================================================

function choleskyLower(mat: Float64Array, n: number): Float64Array {
  const l = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) {
    const rowI = i * n
    for (let j = 0; j <= i; j += 1) {
      const rowJ = j * n
      let sum = mat[rowI + j]!
      for (let k = 0; k < j; k += 1) {
        sum -= l[rowI + k]! * l[rowJ + k]!
      }
      if (i === j) {
        assert(sum > 1e-15, `Covariance matrix not positive definite at pivot ${i} (sum=${sum})`)
        l[rowI + j] = Math.sqrt(sum)
      } else {
        l[rowI + j] = sum / l[rowJ + j]!
      }
    }
  }
  return l
}

function solveLowerVec(l: Float64Array, n: number, rhs: Float64Array): Float64Array {
  const y = new Float64Array(n)
  for (let i = 0; i < n; i += 1) {
    const rowI = i * n
    let sum = rhs[i]!
    for (let k = 0; k < i; k += 1) {
      sum -= l[rowI + k]! * y[k]!
    }
    y[i] = sum / l[rowI + i]!
  }
  return y
}

function invertSpd(mat: Float64Array, n: number): Float64Array {
  const l = choleskyLower(mat, n)
  const lInv = new Float64Array(n * n)
  for (let col = 0; col < n; col += 1) {
    for (let i = col; i < n; i += 1) {
      if (i === col) {
        lInv[i * n + col] = 1.0 / l[i * n + i]!
      } else {
        let sum = 0.0
        for (let k = col; k < i; k += 1) {
          sum -= l[i * n + k]! * lInv[k * n + col]!
        }
        lInv[i * n + col] = sum / l[i * n + i]!
      }
    }
  }
  const inv = new Float64Array(n * n)
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j <= i; j += 1) {
      let sum = 0.0
      for (let k = i; k < n; k += 1) {
        sum += lInv[k * n + i]! * lInv[k * n + j]!
      }
      inv[i * n + j] = sum
      inv[j * n + i] = sum
    }
  }
  return inv
}

interface SnRawRow {
  readonly index: number
  readonly cid: string
  readonly zHd: number
  readonly zHel: number
  readonly mBCorr: number
  readonly muShoes: number
  readonly isCalibrator: number
}

function parsePantheonDat(text: string): SnRawRow[] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  assert(lines.length === 1702, `Expected 1702 lines (header + 1701 SNe) in Pantheon+SH0ES.dat, got ${lines.length}`)
  const header = lines[0]!.trim().split(/\s+/)
  const idxCid = header.indexOf('CID')
  const idxZhd = header.indexOf('zHD')
  const idxZhel = header.indexOf('zHEL')
  const idxMb = header.indexOf('m_b_corr')
  const idxMu = header.indexOf('MU_SH0ES')
  const idxCal = header.indexOf('IS_CALIBRATOR')
  assert(
    idxCid >= 0 && idxZhd >= 0 && idxZhel >= 0 && idxMb >= 0 && idxMu >= 0 && idxCal >= 0,
    'Missing required column in Pantheon+SH0ES.dat header',
  )

  const rows: SnRawRow[] = []
  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i]!.trim().split(/\s+/)
    const zHd = Number.parseFloat(cols[idxZhd] ?? '')
    const zHel = Number.parseFloat(cols[idxZhel] ?? '')
    const mBCorr = Number.parseFloat(cols[idxMb] ?? '')
    const muShoes = Number.parseFloat(cols[idxMu] ?? '')
    const isCalibrator = Number.parseInt(cols[idxCal] ?? '', 10)
    assert(
      Number.isFinite(zHd) && Number.isFinite(zHel) && Number.isFinite(mBCorr) && Number.isFinite(muShoes),
      `Invalid numeric values in Pantheon+ row ${i}`,
    )
    rows.push({
      index: i - 1,
      cid: cols[idxCid] ?? '',
      zHd,
      zHel,
      mBCorr,
      muShoes,
      isCalibrator,
    })
  }
  assert(rows.length === 1701, `Expected 1701 Pantheon+ rows, got ${rows.length}`)
  return rows
}

function parsePantheonCovSubmatrix(covText: string, keepIndices: readonly number[]): Float64Array {
  const lines = covText.split(/\r?\n/)
  const nTotal = Number.parseInt((lines[0] ?? '').trim(), 10)
  assert(nTotal === 1701, `Expected N=1701 header in Pantheon+ cov, got ${nTotal}`)
  const indexToSub = new Int32Array(nTotal).fill(-1)
  for (let s = 0; s < keepIndices.length; s += 1) {
    indexToSub[keepIndices[s]!] = s
  }
  const m = keepIndices.length
  const sub = new Float64Array(m * m)
  let ptr = 1
  for (let r = 0; r < nTotal; r += 1) {
    const sr = indexToSub[r]!
    if (sr < 0) {
      ptr += nTotal
      continue
    }
    const base = sr * m
    for (let c = 0; c < nTotal; c += 1) {
      const sc = indexToSub[c]!
      const tok = lines[ptr++]
      if (sc >= 0) {
        const val = Number.parseFloat((tok ?? '').trim())
        assert(Number.isFinite(val), `Non-finite Pantheon+ cov entry at (${r},${c})`)
        sub[base + sc] = val
      }
    }
  }
  // Enforce exact symmetry and verify raw file symmetry to < 1e-10
  for (let i = 0; i < m; i += 1) {
    assert(sub[i * m + i]! > 0, `Non-positive Pantheon+ cov diagonal at ${i}`)
    for (let j = i + 1; j < m; j += 1) {
      const a = sub[i * m + j]!
      const b = sub[j * m + i]!
      assert(Math.abs(a - b) < 1e-10, `Pantheon+ cov asymmetry at (${i},${j}): ${a} vs ${b}`)
      const avg = 0.5 * (a + b)
      sub[i * m + j] = avg
      sub[j * m + i] = avg
    }
  }
  return sub
}

interface SnFitResult {
  readonly omegaM: number
  readonly sigmaOmegaM: number
  readonly chi2Min: number
  readonly mBOpt: number
}

function fitFlatLcdmMarginalized(
  zHdArr: readonly number[],
  zHelArr: readonly number[],
  mBArr: readonly number[],
  cholL: Float64Array,
): SnFitResult {
  const n = zHdArr.length
  const ones = new Float64Array(n).fill(1.0)
  const yOnes = solveLowerVec(cholL, n, ones)
  let s11 = 0.0
  for (let i = 0; i < n; i += 1) {
    s11 += yOnes[i]! * yOnes[i]!
  }

  const evalChi2 = (om: number): { readonly chi2: number; readonly mB: number } => {
    const res = new Float64Array(n)
    for (let i = 0; i < n; i += 1) {
      res[i] = mBArr[i]! - flatLcdmMu(zHdArr[i]!, zHelArr[i]!, om, FID_H0)
    }
    const yRes = solveLowerVec(cholL, n, res)
    let rCr = 0.0
    let oCr = 0.0
    for (let i = 0; i < n; i += 1) {
      rCr += yRes[i]! * yRes[i]!
      oCr += yOnes[i]! * yRes[i]!
    }
    const mBOpt = oCr / s11
    return { chi2: rCr - (oCr * oCr) / s11, mB: mBOpt }
  }

  // Coarse grid + golden-section refinement in [0.15, 0.55]
  let bestOm = 0.334
  let bestChi2 = Infinity
  for (let k = 0; k <= 80; k += 1) {
    const om = 0.15 + (0.4 * k) / 80
    const { chi2 } = evalChi2(om)
    if (chi2 < bestChi2) {
      bestChi2 = chi2
      bestOm = om
    }
  }
  let lo = Math.max(0.15, bestOm - 0.02)
  let hi = Math.min(0.55, bestOm + 0.02)
  const phi = (Math.sqrt(5) - 1) / 2
  let c = hi - phi * (hi - lo)
  let d = lo + phi * (hi - lo)
  let fc = evalChi2(c).chi2
  let fd = evalChi2(d).chi2
  for (let iter = 0; iter < 50; iter += 1) {
    if (fc < fd) {
      hi = d
      d = c
      fd = fc
      c = hi - phi * (hi - lo)
      fc = evalChi2(c).chi2
    } else {
      lo = c
      c = d
      fc = fd
      d = lo + phi * (hi - lo)
      fd = evalChi2(d).chi2
    }
  }
  const omOpt = 0.5 * (lo + hi)
  const opt = evalChi2(omOpt)
  const step = 0.002
  const chiPlus = evalChi2(omOpt + step).chi2
  const chiMinus = evalChi2(omOpt - step).chi2
  const d2 = (chiPlus - 2.0 * opt.chi2 + chiMinus) / (step * step)
  assert(d2 > 0, `Non-convex flat-LCDM SN fit curvature d2=${d2}`)
  const sigmaOm = Math.sqrt(2.0 / d2)
  return {
    omegaM: omOpt,
    sigmaOmegaM: sigmaOm,
    chi2Min: opt.chi2,
    mBOpt: opt.mB,
  }
}

interface PantheonBinRow {
  readonly bin_index: number
  readonly sn_count: number
  readonly z_min: number
  readonly z_max: number
  readonly z_bin: number
  readonly m_b_bin: number
  readonly mu_shoes_bin: number
  readonly sigma_diag: number
}

function compressPantheonPlus(rowsAll: readonly SnRawRow[], covText: string): {
  readonly hubFlowCount: number
  readonly fullFit: SnFitResult
  readonly binnedFit: SnFitResult
  readonly muShoesOffset: number
  readonly bins: PantheonBinRow[]
  readonly binCovariance: number[][]
} {
  // Brout et al. (2022) standard cosmology Hubble-flow cut: zHD > 0.01
  const hfRows = rowsAll.filter((r) => r.zHd > 0.01)
  assert(hfRows.length === 1590, `Expected 1590 Hubble-flow SNe (zHD > 0.01), got ${hfRows.length}`)

  let offsetSum = 0.0
  for (const r of hfRows) {
    offsetSum += r.muShoes - r.mBCorr
  }
  const muShoesOffset = offsetSum / hfRows.length

  const keepIndices = hfRows.map((r) => r.index)
  const covSub = parsePantheonCovSubmatrix(covText, keepIndices)
  const cholFull = choleskyLower(covSub, hfRows.length)

  const zHdFull = hfRows.map((r) => r.zHd)
  const zHelFull = hfRows.map((r) => r.zHel)
  const mBFull = hfRows.map((r) => r.mBCorr)

  // Fit full 1590-SN covariance for direct Brout et al. (2022) validation
  const fullFit = fitFlatLcdmMarginalized(zHdFull, zHelFull, mBFull, cholFull)

  // Build 20 log-spaced redshift bin edges spanning [zMin, zMax] with guaranteed non-empty bins
  const zMinAll = Math.min(...zHdFull)
  const zMaxAll = Math.max(...zHdFull)
  const logMin = Math.log(zMinAll)
  const logMax = Math.log(zMaxAll * 1.0001)
  const rawEdges: number[] = []
  for (let b = 0; b <= NUM_SN_BINS; b += 1) {
    rawEdges.push(Math.exp(logMin + ((logMax - logMin) * b) / NUM_SN_BINS))
  }
  // Assign each SN to a bin, using exact log-spaced boundaries
  const binOfSn = new Int32Array(hfRows.length)
  const binCounts = new Int32Array(NUM_SN_BINS)
  for (let i = 0; i < hfRows.length; i += 1) {
    const z = zHdFull[i]!
    let b = Math.floor(((Math.log(z) - logMin) / (logMax - logMin)) * NUM_SN_BINS)
    if (b < 0) b = 0
    if (b >= NUM_SN_BINS) b = NUM_SN_BINS - 1
    binOfSn[i] = b
    binCounts[b] = binCounts[b]! + 1
  }
  for (let b = 0; b < NUM_SN_BINS; b += 1) {
    assert(binCounts[b]! >= 1, `Empty Pantheon+ redshift bin ${b} (edges ${rawEdges[b]}..${rawEdges[b + 1]})`)
  }

  // Exact Betoule/Scolnic fiducial-residual GLS projection:
  // Delta_i = m_b_corr_i - mu_fid(zHD_i, zHEL_i; Omega_m = 0.334, H0 = 70)
  // F_bin = W^T C^{-1} W, C_bin = F_bin^{-1}, delta_bin = C_bin W^T C^{-1} Delta
  const n = hfRows.length
  const deltaVec = new Float64Array(n)
  for (let i = 0; i < n; i += 1) {
    deltaVec[i] = mBFull[i]! - flatLcdmMu(zHdFull[i]!, zHelFull[i]!, FID_OMEGA_M, FID_H0)
  }
  const yDelta = solveLowerVec(cholFull, n, deltaVec)

  // Solve L Y_b = W_b for each bin b = 0..19
  const yCols: Float64Array[] = []
  for (let b = 0; b < NUM_SN_BINS; b += 1) {
    const col = new Float64Array(n)
    for (let i = 0; i < n; i += 1) {
      if (binOfSn[i] === b) col[i] = 1.0
    }
    yCols.push(solveLowerVec(cholFull, n, col))
  }

  const fBin = new Float64Array(NUM_SN_BINS * NUM_SN_BINS)
  const rhsBin = new Float64Array(NUM_SN_BINS)
  for (let a = 0; a < NUM_SN_BINS; a += 1) {
    const ya = yCols[a]!
    let rSum = 0.0
    for (let i = 0; i < n; i += 1) {
      rSum += ya[i]! * yDelta[i]!
    }
    rhsBin[a] = rSum
    for (let b = 0; b <= a; b += 1) {
      const yb = yCols[b]!
      let dot = 0.0
      for (let i = 0; i < n; i += 1) {
        dot += ya[i]! * yb[i]!
      }
      fBin[a * NUM_SN_BINS + b] = dot
      fBin[b * NUM_SN_BINS + a] = dot
    }
  }

  const cBinFlat = invertSpd(fBin, NUM_SN_BINS)
  const deltaBin = new Float64Array(NUM_SN_BINS)
  for (let a = 0; a < NUM_SN_BINS; a += 1) {
    let acc = 0.0
    for (let b = 0; b < NUM_SN_BINS; b += 1) {
      acc += cBinFlat[a * NUM_SN_BINS + b]! * rhsBin[b]!
    }
    deltaBin[a] = acc
  }

  const bins: PantheonBinRow[] = []
  const zBins: number[] = []
  const mBBins: number[] = []
  for (let b = 0; b < NUM_SN_BINS; b += 1) {
    let wSum = 0.0
    let wzSum = 0.0
    let zLo = Infinity
    let zHi = -Infinity
    for (let i = 0; i < n; i += 1) {
      if (binOfSn[i] !== b) continue
      const z = zHdFull[i]!
      const w = 1.0 / covSub[i * n + i]!
      wSum += w
      wzSum += w * z
      if (z < zLo) zLo = z
      if (z > zHi) zHi = z
    }
    const zBar = wzSum / wSum
    const muFidBar = flatLcdmMu(zBar, zBar, FID_OMEGA_M, FID_H0)
    const mBBin = muFidBar + deltaBin[b]!
    const sigDiag = Math.sqrt(cBinFlat[b * NUM_SN_BINS + b]!)
    zBins.push(zBar)
    mBBins.push(mBBin)
    bins.push({
      bin_index: b,
      sn_count: binCounts[b]!,
      z_min: roundTo(zLo, 6),
      z_max: roundTo(zHi, 6),
      z_bin: roundTo(zBar, 6),
      m_b_bin: roundTo(mBBin, 6),
      mu_shoes_bin: roundTo(mBBin + muShoesOffset, 6),
      sigma_diag: roundTo(sigDiag, 6),
    })
  }

  // Round covariance symmetrically to 8 significant digits and validate positive-definiteness
  const binCovariance: number[][] = []
  const cBinRoundedFlat = new Float64Array(NUM_SN_BINS * NUM_SN_BINS)
  for (let i = 0; i < NUM_SN_BINS; i += 1) {
    const row: number[] = []
    for (let j = 0; j < NUM_SN_BINS; j += 1) {
      const val = cleanSig(cBinFlat[i * NUM_SN_BINS + j]!, 8)
      row.push(val)
      cBinRoundedFlat[i * NUM_SN_BINS + j] = val
    }
    binCovariance.push(row)
  }
  const cholBin = choleskyLower(cBinRoundedFlat, NUM_SN_BINS)
  const zBinsRounded = bins.map((b) => b.z_bin)
  const mBBinsRounded = bins.map((b) => b.m_b_bin)
  const binnedFit = fitFlatLcdmMarginalized(zBinsRounded, zBinsRounded, mBBinsRounded, cholBin)

  // Assert exact consistency with Brout et al. (2022) flat Lambda-CDM Omega_m = 0.334 +/- 0.018
  assert(
    Math.abs(fullFit.omegaM - 0.334) < 0.009,
    `Full 1590-SN Omega_m=${fullFit.omegaM} outside 0.5 sigma of Brout et al. (2022) 0.334 +/- 0.018`,
  )
  assert(
    Math.abs(binnedFit.omegaM - 0.334) < 0.009,
    `Binned 20-bin Omega_m=${binnedFit.omegaM} outside 0.5 sigma of Brout et al. (2022) 0.334 +/- 0.018`,
  )
  assert(
    Math.abs(binnedFit.omegaM - fullFit.omegaM) < 0.005,
    `Binned vs full Omega_m mismatch: ${binnedFit.omegaM} vs ${fullFit.omegaM}`,
  )
  assert(
    Math.abs(binnedFit.sigmaOmegaM - fullFit.sigmaOmegaM) < 0.003,
    `Binned vs full sigma(Omega_m) mismatch: ${binnedFit.sigmaOmegaM} vs ${fullFit.sigmaOmegaM}`,
  )

  return {
    hubFlowCount: hfRows.length,
    fullFit,
    binnedFit,
    muShoesOffset,
    bins,
    binCovariance,
  }
}

function compactJson(obj: unknown): string {
  const pretty = JSON.stringify(obj, null, 2)
  return pretty.replace(
    /\[\n(\s+(?:-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|"[^"]*"),?\n)+\s+\]/g,
    (block) => {
      const inner = block
        .slice(1, -1)
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .join('')
      return `[${inner}]`
    },
  )
}

function parseCli(): { readonly commit: boolean; readonly pantheonDir: string | null } {
  let commit = false
  let pantheonDir: string | null = null
  const argv = process.argv.slice(2)
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--commit') {
      commit = true
    } else if (arg === '--pantheon-dir') {
      const next = argv[i + 1]
      assert(typeof next === 'string' && next.length > 0, '--pantheon-dir requires a path')
      pantheonDir = next
      i += 1
    } else {
      throw new Error(`Unknown CLI argument: ${String(arg)}`)
    }
  }
  return { commit, pantheonDir }
}

async function main(): Promise<void> {
  const { commit, pantheonDir } = parseCli()
  const localPantheon = findLocalPantheonDir(pantheonDir)

  const [teRes, eeRes, theoryRes, panDatRes, panCovRes] = await Promise.all([
    fetchCachedText(URL_PLANCK_TE_BINNED, 'COM_PowerSpect_CMB-TE-binned_R3.02.txt'),
    fetchCachedText(URL_PLANCK_EE_BINNED, 'COM_PowerSpect_CMB-EE-binned_R3.02.txt'),
    fetchCachedText(
      URL_PLANCK_THEORY,
      'COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt',
    ),
    loadPantheonFile(localPantheon, 'Pantheon+SH0ES.dat', URL_PANTHEON_DAT),
    loadPantheonFile(localPantheon, 'Pantheon+SH0ES_STAT+SYS.cov', URL_PANTHEON_COV),
  ])

  const theoryParsed = parsePlanckTheory(theoryRes.text)
  const teParsed = parsePlanckPolBinned(teRes.text, theoryParsed.byEll, 'te')
  const eeParsed = parsePlanckPolBinned(eeRes.text, theoryParsed.byEll, 'ee')

  const panRowsAll = parsePantheonDat(panDatRes.text)
  const panCompressed = compressPantheonPlus(panRowsAll, panCovRes.text)

  const dataset = {
    schema: 'vibe-cosmo-planck-te-ee-pantheon-v1',
    description:
      'Public CMB polarization and Type Ia supernova bundle combining official NASA IRSA Planck 2018 PR3 binned TE and EE spectra with exact 20-bin GLS-compressed Pantheon+ SH0ES Hubble-flow distances and STAT+SYS covariance.',
    provenance: {
      planck_2018_pr3_te_binned: {
        url: teRes.url,
        bytes: teRes.bytes,
        sha256: teRes.sha256,
        citation: 'Planck Collaboration 2018 V (A&A 641, A5, arXiv:1907.12875), NASA IRSA PR3 R3.02',
      },
      planck_2018_pr3_ee_binned: {
        url: eeRes.url,
        bytes: eeRes.bytes,
        sha256: eeRes.sha256,
        citation: 'Planck Collaboration 2018 V (A&A 641, A5, arXiv:1907.12875), NASA IRSA PR3 R3.02',
      },
      planck_2018_pr3_theory: {
        url: theoryRes.url,
        bytes: theoryRes.bytes,
        sha256: theoryRes.sha256,
        ell_min: theoryParsed.ellMin,
        ell_max: theoryParsed.ellMax,
        multipole_count: theoryParsed.rowCount,
        citation: 'Planck Collaboration 2018 VI (A&A 641, A6, arXiv:1807.06209), NASA IRSA PR3 R3.01',
      },
      pantheon_plus_dat: {
        url: panDatRes.url,
        bytes: panDatRes.bytes,
        sha256: panDatRes.sha256,
        total_light_curves: panRowsAll.length,
        hubble_flow_count: panCompressed.hubFlowCount,
        citation: 'Brout et al. 2022 (ApJ 938, 110, arXiv:2202.04077) and Scolnic et al. 2022 (ApJ 938, 113)',
      },
      pantheon_plus_stat_sys_cov: {
        url: panCovRes.url,
        bytes: panCovRes.bytes,
        sha256: panCovRes.sha256,
        matrix_dim: panRowsAll.length,
        citation: 'Brout et al. 2022 Pantheon+SH0ES STAT+SYS covariance matrix',
      },
    },
    planck_2018_pr3_te: {
      bin_count: teParsed.bins.length,
      ell_eff_min: teParsed.bins[0]!.ell_eff,
      ell_eff_max: teParsed.bins[teParsed.bins.length - 1]!.ell_eff,
      baseline_lcdm_chi2: roundTo(teParsed.nullChi2, 6),
      bins: teParsed.bins,
    },
    planck_2018_pr3_ee: {
      bin_count: eeParsed.bins.length,
      ell_eff_min: eeParsed.bins[0]!.ell_eff,
      ell_eff_max: eeParsed.bins[eeParsed.bins.length - 1]!.ell_eff,
      baseline_lcdm_chi2: roundTo(eeParsed.nullChi2, 6),
      bins: eeParsed.bins,
    },
    pantheon_plus_binned: {
      selection_cut: 'zHD > 0.01 (Brout et al. 2022 Hubble-flow sample)',
      total_sne_in_catalog: panRowsAll.length,
      hubble_flow_sne_count: panCompressed.hubFlowCount,
      bin_count: panCompressed.bins.length,
      compression_method: 'Exact fiducial-residual GLS Cholesky projection C_bin = (W^T C^{-1} W)^{-1}',
      fiducial_omega_m: FID_OMEGA_M,
      fiducial_h0: FID_H0,
      mu_shoes_minus_mb_offset: roundTo(panCompressed.muShoesOffset, 6),
      validation_flat_lcdm: {
        brout2022_published_omega_m: 0.334,
        brout2022_published_sigma: 0.018,
        full_1590_omega_m: roundTo(panCompressed.fullFit.omegaM, 6),
        full_1590_sigma: roundTo(panCompressed.fullFit.sigmaOmegaM, 6),
        full_1590_chi2: roundTo(panCompressed.fullFit.chi2Min, 4),
        binned_20_omega_m: roundTo(panCompressed.binnedFit.omegaM, 6),
        binned_20_sigma: roundTo(panCompressed.binnedFit.sigmaOmegaM, 6),
        binned_20_chi2: roundTo(panCompressed.binnedFit.chi2Min, 4),
      },
      bins: panCompressed.bins,
      covariance: panCompressed.binCovariance,
    },
  }

  const outJson = compactJson(dataset) + '\n'
  const outBytes = Buffer.byteLength(outJson, 'utf8')
  assert(outBytes < MAX_JSON_BYTES, `Output JSON ${outBytes} bytes exceeds ${MAX_JSON_BYTES} byte limit`)
  assert(!/\b(?:NaN|Infinity)\b/.test(outJson), 'Output JSON contains NaN or Infinity')
  assert(!/-0\.0+\b/.test(outJson), 'Output JSON contains negative zero token')
  assert(!outJson.includes(';'), 'Output JSON contains semicolon')

  console.log('=== PLANCK PR3 POLARIZATION & PANTHEON+ EXTRACTION ===')
  console.log(
    `  Planck 2018 PR3 TE binned: ${teParsed.bins.length} bins, null chi2 = ${teParsed.nullChi2.toFixed(2)}, sha256 = ${teRes.sha256}`,
  )
  console.log(
    `  Planck 2018 PR3 EE binned: ${eeParsed.bins.length} bins, null chi2 = ${eeParsed.nullChi2.toFixed(2)}, sha256 = ${eeRes.sha256}`,
  )
  console.log(
    `  Planck 2018 PR3 theory:    ${theoryParsed.rowCount} multipoles, sha256 = ${theoryRes.sha256}`,
  )
  console.log(
    `  Pantheon+ SH0ES catalog:   ${panRowsAll.length} total / ${panCompressed.hubFlowCount} HF SNe, dat sha256 = ${panDatRes.sha256}`,
  )
  console.log(
    `  Pantheon+ STAT+SYS cov:    ${panCovRes.bytes} bytes, cov sha256 = ${panCovRes.sha256}`,
  )
  console.log(
    `  Flat LCDM check (full):    Omega_m = ${panCompressed.fullFit.omegaM.toFixed(4)} +/- ${panCompressed.fullFit.sigmaOmegaM.toFixed(4)} (chi2 = ${panCompressed.fullFit.chi2Min.toFixed(2)})`,
  )
  console.log(
    `  Flat LCDM check (20-bin):  Omega_m = ${panCompressed.binnedFit.omegaM.toFixed(4)} +/- ${panCompressed.binnedFit.sigmaOmegaM.toFixed(4)} (chi2 = ${panCompressed.binnedFit.chi2Min.toFixed(2)})`,
  )
  console.log(`  Output JSON size:          ${(outBytes / 1024).toFixed(2)} KB (< 95 KB budget)`)

  if (commit) {
    mkdirSync(OUT_DIR, { recursive: true })
    writeFileSync(OUT_FILE, outJson, 'utf8')
    console.log(`  WROTE ${OUT_FILE}`)
  } else {
    console.log('  (dry-run report only, pass --commit to write JSON dataset)')
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

export {}
