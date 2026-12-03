// =================================================================================================
// DETERMINISTIC PUBLIC ASTROPHYSICS & COSMOLOGY DATASET EXTRACTOR
// (NASA IRSA Planck 2018 PR3 TT + Cobaya DESI DR2 2025 BAO + SH0ES 2022 + HEPData LZ 2024 SI)
// =================================================================================================
//
// Zero external package dependencies (Node built-ins only), strictly deterministic (zero PRNG),
// zero working-directory dependence (resolves paths via import.meta.url).
//
// Downloads and SHA-256-hashes five official public upstream datasets into gitignored
// `tmp/cosmo-raw/`, parses and cross-validates every numeric row, and serializes a compact
// (< 100 KB) derived provenance JSON dataset at `note/data/cosmo/planck-desi-shoes-lz-public.json`:
//   1. ESA/NASA IRSA Planck 2018 PR3 binned TT power spectrum (83 multipole bins, ell = 30..2508):
//      COM_PowerSpect_CMB-TT-binned_R3.01.txt
//   2. ESA/NASA IRSA Planck 2018 PR3 best-fit Lambda-CDM theory spectrum (2507 multipoles, ell = 2..2508):
//      COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt
//   3. DESI DR2 (2025, arXiv:2503.14738) official Cobaya BAO mean vector (13 observables across 7 bins):
//      desi_gaussian_bao_ALL_GCcomb_mean.txt
//   4. DESI DR2 (2025, arXiv:2503.14738) official Cobaya BAO 13x13 covariance matrix:
//      desi_gaussian_bao_ALL_GCcomb_cov.txt
//   5. LZ 2024 (280 live-days, 4.2 tonne-yr, PRL 135 011802, arXiv:2410.17036, HEPData ins2841863 v2)
//      official 90% CL WIMP-nucleon spin-independent exclusion curve (26 mass points, 9..10000 GeV):
//      SI cross section CSV (doi:10.17182/hepdata.155182.v2/t1)
//   Plus published SH0ES 2022 H_0 = 73.04 +/- 1.04 km/s/Mpc (arXiv:2112.04510) and Planck 2018 VI
//   compressed CMB distance priors (R, l_A, omega_b) (Chen, Huang & Wang 2019, arXiv:1808.05724).
//
// Usage:
//   npx tsx --no-warnings=ExperimentalWarning task/extract-cosmo-public-data.ts [--commit]
// =================================================================================================

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_PATH = fileURLToPath(import.meta.url)
const REPO_ROOT = resolve(dirname(SCRIPT_PATH), '..')
const RAW_ROOT = resolve(REPO_ROOT, 'tmp/cosmo-raw')
const OUT_DIR = resolve(REPO_ROOT, 'note/data/cosmo')
const OUT_FILE = resolve(OUT_DIR, 'planck-desi-shoes-lz-public.json')

const MAX_JSON_BYTES = 100 * 1024

const URL_PLANCK_TT_BINNED =
  'https://irsa.ipac.caltech.edu/data/Planck/release_3/ancillary-data/cosmoparams/COM_PowerSpect_CMB-TT-binned_R3.01.txt'
const URL_PLANCK_THEORY =
  'https://irsa.ipac.caltech.edu/data/Planck/release_3/ancillary-data/cosmoparams/COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt'
const URL_DESI_DR2_MEAN =
  'https://raw.githubusercontent.com/CobayaSampler/bao_data/master/desi_bao_dr2/desi_gaussian_bao_ALL_GCcomb_mean.txt'
const URL_DESI_DR2_COV =
  'https://raw.githubusercontent.com/CobayaSampler/bao_data/master/desi_bao_dr2/desi_gaussian_bao_ALL_GCcomb_cov.txt'
const URL_LZ2024_SI_CSV =
  'https://www.hepdata.net/download/table/ins2841863/SI%20cross%20section/csv'

const DESI_TRACERS: readonly string[] = [
  'BGS',
  'LRG1',
  'LRG1',
  'LRG2',
  'LRG2',
  'LRG3+ELG1',
  'LRG3+ELG1',
  'ELG2',
  'ELG2',
  'QSO',
  'QSO',
  'Lya QSO',
  'Lya QSO',
]

function assert(cond: boolean, message: string): asserts cond {
  if (!cond) {
    throw new Error(`EXTRACTOR ASSERTION FAILED: ${message}`)
  }
}

function sha256Hex(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex')
}

function cleanFloat(val: number): number {
  assert(Number.isFinite(val), `Non-finite numeric value: ${String(val)}`)
  if (Math.abs(val) < 1e-15 || Object.is(val, -0)) {
    return 0
  }
  return val
}

function roundTo(val: number, decimals: number): number {
  assert(Number.isFinite(val), `Non-finite float in roundTo: ${String(val)}`)
  const factor = Math.pow(10, decimals)
  const rounded = Math.round(val * factor) / factor
  return Math.abs(rounded) < 1e-15 || Object.is(rounded, -0) ? 0 : rounded
}

interface CachedResource {
  readonly url: string
  readonly bytes: number
  readonly sha256: string
  readonly text: string
}

async function fetchCachedText(url: string, cacheFileName: string): Promise<CachedResource> {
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
          'User-Agent': 'curl/8.7.1',
          Accept: 'text/plain, text/csv, */*',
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

interface PlanckBinnedRow {
  readonly ell_eff: number
  readonly d_ell_obs: number
  readonly sigma_minus: number
  readonly sigma_plus: number
  readonly sigma_sym: number
  readonly d_ell_lcdm: number
  readonly d_ell_theory_interp: number
  readonly frac_residual: number
  readonly frac_sigma: number
}

interface PlanckTheorySample {
  readonly ell: number
  readonly tt: number
  readonly te: number
  readonly ee: number
}

function parsePlanckTheory(text: string): {
  readonly ttByEll: Map<number, PlanckTheorySample>
  readonly ellMin: number
  readonly ellMax: number
  readonly rowCount: number
} {
  const ttByEll = new Map<number, PlanckTheorySample>()
  let ellMin = Infinity
  let ellMax = -Infinity
  const lines = text.split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    const cols = line.split(/\s+/)
    assert(cols.length >= 4, `Unexpected Planck theory line: ${line}`)
    const ell = Number.parseInt(cols[0] ?? '', 10)
    const tt = Number.parseFloat(cols[1] ?? '')
    const te = Number.parseFloat(cols[2] ?? '')
    const ee = Number.parseFloat(cols[3] ?? '')
    assert(Number.isInteger(ell) && ell >= 2, `Invalid multipole ell: ${cols[0] ?? ''}`)
    assert(Number.isFinite(tt) && tt > 0, `Invalid TT theory power at ell=${ell}`)
    assert(Number.isFinite(te) && Number.isFinite(ee), `Invalid TE/EE theory at ell=${ell}`)
    ttByEll.set(ell, { ell, tt, te, ee })
    if (ell < ellMin) ellMin = ell
    if (ell > ellMax) ellMax = ell
  }
  assert(ellMin === 2 && ellMax === 2508, `Expected Planck theory ell=2..2508, got ${ellMin}..${ellMax}`)
  assert(ttByEll.size === 2507, `Expected 2507 theory multipoles, got ${ttByEll.size}`)
  return { ttByEll, ellMin, ellMax, rowCount: ttByEll.size }
}

function interpTheoryTt(ttByEll: Map<number, PlanckTheorySample>, ellEff: number): number {
  const lo = Math.floor(ellEff)
  const hi = Math.ceil(ellEff)
  const sLo = ttByEll.get(lo)
  const sHi = ttByEll.get(hi)
  assert(sLo !== undefined && sHi !== undefined, `Theory interpolation out of range at ell=${ellEff}`)
  if (lo === hi) return sLo.tt
  const frac = ellEff - lo
  return sLo.tt + frac * (sHi.tt - sLo.tt)
}

function parsePlanckBinned(
  text: string,
  ttByEll: Map<number, PlanckTheorySample>,
): PlanckBinnedRow[] {
  const rows: PlanckBinnedRow[] = []
  const lines = text.split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    const cols = line.split(/\s+/)
    assert(cols.length >= 5, `Unexpected Planck binned TT line: ${line}`)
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
        dBestFit > 0 &&
        sigMinus > 0 &&
        sigPlus > 0,
      `Invalid numeric row in Planck binned TT: ${line}`,
    )
    const sigSym = 0.5 * (sigMinus + sigPlus)
    const dInterp = interpTheoryTt(ttByEll, ellEff)
    const fracRes = (dObs - dBestFit) / dBestFit
    const fracSig = sigSym / dBestFit
    rows.push({
      ell_eff: roundTo(ellEff, 6),
      d_ell_obs: roundTo(dObs, 6),
      sigma_minus: roundTo(sigMinus, 6),
      sigma_plus: roundTo(sigPlus, 6),
      sigma_sym: roundTo(sigSym, 6),
      d_ell_lcdm: roundTo(dBestFit, 6),
      d_ell_theory_interp: roundTo(dInterp, 6),
      frac_residual: roundTo(fracRes, 8),
      frac_sigma: roundTo(fracSig, 8),
    })
  }
  assert(rows.length === 83, `Expected 83 Planck PR3 binned TT multipole bins, got ${rows.length}`)
  for (let i = 1; i < rows.length; i += 1) {
    assert(rows[i]!.ell_eff > rows[i - 1]!.ell_eff, 'Planck ell_eff must be strictly increasing')
  }
  return rows
}

interface DesiBaoRow {
  readonly index: number
  readonly tracer: string
  readonly z: number
  readonly value: number
  readonly quantity: 'DV_over_rs' | 'DM_over_rs' | 'DH_over_rs'
  readonly sigma: number
}

interface DesiCorrPair {
  readonly tracer: string
  readonly z: number
  readonly dm_index: number
  readonly dh_index: number
  readonly corr_dm_dh: number
}

function parseDesiDr2(
  meanText: string,
  covText: string,
): {
  readonly rows: DesiBaoRow[]
  readonly covariance: number[][]
  readonly blockCorrelations: DesiCorrPair[]
} {
  const meanLines = meanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
  assert(meanLines.length === 13, `Expected 13 DESI DR2 rows, got ${meanLines.length}`)

  const covLines = covText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'))
  assert(covLines.length === 13, `Expected 13 DESI DR2 cov rows, got ${covLines.length}`)

  const cov: number[][] = covLines.map((line, rIdx) => {
    const vals = line.split(/\s+/).map((tok) => Number.parseFloat(tok))
    assert(vals.length === 13, `Expected 13 columns in DESI cov row ${rIdx}`)
    return vals.map((v) => cleanFloat(v))
  })
  for (let i = 0; i < 13; i += 1) {
    assert(cov[i]![i]! > 0, `DESI cov diagonal ${i} must be positive`)
    for (let j = 0; j < 13; j += 1) {
      assert(Math.abs(cov[i]![j]! - cov[j]![i]!) < 1e-14, `DESI cov asymmetry at (${i},${j})`)
    }
  }

  const rows: DesiBaoRow[] = meanLines.map((line, idx) => {
    const cols = line.split(/\s+/)
    assert(cols.length === 3, `Unexpected DESI DR2 mean row ${idx}: ${line}`)
    const z = Number.parseFloat(cols[0] ?? '')
    const val = Number.parseFloat(cols[1] ?? '')
    const qty = cols[2] as 'DV_over_rs' | 'DM_over_rs' | 'DH_over_rs'
    assert(
      qty === 'DV_over_rs' || qty === 'DM_over_rs' || qty === 'DH_over_rs',
      `Unexpected DESI quantity: ${String(qty)}`,
    )
    const sigma = Math.sqrt(cov[idx]![idx]!)
    return {
      index: idx,
      tracer: DESI_TRACERS[idx]!,
      z: roundTo(z, 6),
      value: cleanFloat(val),
      quantity: qty,
      sigma: roundTo(sigma, 8),
    }
  })

  // Extract explicit (DM, DH) block correlations across the 6 anisotropic redshift bins
  const blockPairs: readonly (readonly [number, number])[] = [
    [1, 2],
    [3, 4],
    [5, 6],
    [7, 8],
    [9, 10],
    [12, 11],
  ]
  const blockCorrelations: DesiCorrPair[] = blockPairs.map(([iDm, iDh]) => {
    const rDm = rows[iDm]!
    const rDh = rows[iDh]!
    assert(rDm.quantity === 'DM_over_rs' && rDh.quantity === 'DH_over_rs', 'DM/DH pair mismatch')
    assert(Math.abs(rDm.z - rDh.z) < 1e-9, 'Redshift mismatch in DESI DM/DH block')
    const rho = cov[iDm]![iDh]! / Math.sqrt(cov[iDm]![iDm]! * cov[iDh]![iDh]!)
    return {
      tracer: rDm.tracer,
      z: rDm.z,
      dm_index: iDm,
      dh_index: iDh,
      corr_dm_dh: roundTo(rho, 6),
    }
  })

  return { rows, covariance: cov, blockCorrelations }
}

interface LzSiPoint {
  readonly m_dm_gev: number
  readonly sigma_si_90cl_cm2: number
  readonly median_sensitivity_cm2: number
}

function parseLz2024SiCsv(csvText: string): LzSiPoint[] {
  const lines = csvText.split(/\r?\n/)
  const limitMap = new Map<number, number>()
  const medianMap = new Map<number, number>()
  let section: 'none' | 'limit' | 'median' | 'other' = 'none'

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.length === 0 || line.startsWith('#')) continue
    if (line === 'mass,limit') {
      section = 'limit'
      continue
    }
    if (line === 'mass,median') {
      section = 'median'
      continue
    }
    if (line.startsWith('mass,')) {
      section = 'other'
      continue
    }
    if (section === 'limit' || section === 'median') {
      const parts = line.split(',')
      if (parts.length !== 2) continue
      const mass = Number.parseFloat(parts[0] ?? '')
      const sigma = Number.parseFloat(parts[1] ?? '')
      assert(Number.isFinite(mass) && mass > 0 && Number.isFinite(sigma) && sigma > 0, `Invalid LZ row: ${line}`)
      if (section === 'limit') {
        limitMap.set(mass, sigma)
      } else {
        medianMap.set(mass, sigma)
      }
    }
  }

  assert(limitMap.size >= 20, `Expected >= 20 LZ 2024 SI mass points, got ${limitMap.size}`)
  const masses = [...limitMap.keys()].sort((a, b) => a - b)
  const points: LzSiPoint[] = masses.map((m) => {
    const lim = limitMap.get(m)!
    const med = medianMap.get(m) ?? lim
    return {
      m_dm_gev: cleanFloat(m),
      sigma_si_90cl_cm2: Number(lim.toExponential(6)),
      median_sensitivity_cm2: Number(med.toExponential(6)),
    }
  })
  // Confirm published minimum around 40 GeV (~2.18e-48 cm^2)
  const p40 = points.find((p) => Math.abs(p.m_dm_gev - 40.0) < 1e-9)
  assert(p40 !== undefined, 'LZ 2024 SI table missing 40 GeV anchor')
  assert(
    p40.sigma_si_90cl_cm2 > 2.0e-48 && p40.sigma_si_90cl_cm2 < 2.4e-48,
    `Unexpected LZ 2024 40 GeV SI limit: ${p40.sigma_si_90cl_cm2}`,
  )
  return points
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

async function main(): Promise<void> {
  const commit = process.argv.includes('--commit')

  const [planckBinnedRes, planckTheoryRes, desiMeanRes, desiCovRes, lzSiRes] = await Promise.all([
    fetchCachedText(URL_PLANCK_TT_BINNED, 'COM_PowerSpect_CMB-TT-binned_R3.01.txt'),
    fetchCachedText(
      URL_PLANCK_THEORY,
      'COM_PowerSpect_CMB-base-plikHM-TTTEEE-lowl-lowE-lensing-minimum-theory_R3.01.txt',
    ),
    fetchCachedText(URL_DESI_DR2_MEAN, 'desi_gaussian_bao_ALL_GCcomb_mean.txt'),
    fetchCachedText(URL_DESI_DR2_COV, 'desi_gaussian_bao_ALL_GCcomb_cov.txt'),
    fetchCachedText(URL_LZ2024_SI_CSV, 'lz2024_ins2841863_si_cross_section.csv'),
  ])

  const theoryParsed = parsePlanckTheory(planckTheoryRes.text)
  const planckBins = parsePlanckBinned(planckBinnedRes.text, theoryParsed.ttByEll)
  const desiParsed = parseDesiDr2(desiMeanRes.text, desiCovRes.text)
  const lzPoints = parseLz2024SiCsv(lzSiRes.text)

  // Compact 20-multipole theory envelope for cosmic-variance CMB-S4 / LiteBIRD forecasts
  const envelopeElls = [
    2, 10, 30, 50, 100, 150, 220, 300, 400, 540, 700, 815, 1000, 1130, 1300, 1450, 1700, 2000, 2250,
    2508,
  ] as const
  const theoryEnvelope = envelopeElls.map((ell) => {
    const s = theoryParsed.ttByEll.get(ell)!
    return {
      ell,
      d_ell_tt_uk2: roundTo(s.tt, 4),
      d_ell_ee_uk2: roundTo(s.ee, 6),
    }
  })

  // Quick baseline chi^2 of Planck 2018 PR3 binned TT against its own best-fit LCDM curve
  let planckNullChi2 = 0
  for (const b of planckBins) {
    const z = (b.d_ell_obs - b.d_ell_lcdm) / b.sigma_sym
    planckNullChi2 += z * z
  }

  const dataset = {
    schema: 'vibe-cosmo-public-planck-desi-shoes-lz-v1',
    description:
      'Public observational cosmology and direct-detection bundle combining official NASA IRSA Planck 2018 PR3 binned TT spectra, Cobaya DESI DR2 2025 BAO measurements and covariance, SH0ES 2022 H0, Planck 2018 compressed CMB priors, and HEPData LZ 2024 280-live-day SI dark matter limits.',
    provenance: {
      planck_2018_pr3_tt_binned: {
        url: planckBinnedRes.url,
        bytes: planckBinnedRes.bytes,
        sha256: planckBinnedRes.sha256,
        citation: 'Planck Collaboration 2018 V (A&A 641, A5, arXiv:1907.12875), NASA IRSA PR3 R3.01',
      },
      planck_2018_pr3_theory: {
        url: planckTheoryRes.url,
        bytes: planckTheoryRes.bytes,
        sha256: planckTheoryRes.sha256,
        ell_min: theoryParsed.ellMin,
        ell_max: theoryParsed.ellMax,
        multipole_count: theoryParsed.rowCount,
        citation: 'Planck Collaboration 2018 VI (A&A 641, A6, arXiv:1807.06209), NASA IRSA PR3 R3.01',
      },
      desi_dr2_2025_mean: {
        url: desiMeanRes.url,
        bytes: desiMeanRes.bytes,
        sha256: desiMeanRes.sha256,
        citation: 'DESI Collaboration (Abdul Karim et al. 2025, arXiv:2503.14738), CobayaSampler bao_data',
      },
      desi_dr2_2025_cov: {
        url: desiCovRes.url,
        bytes: desiCovRes.bytes,
        sha256: desiCovRes.sha256,
        citation: 'DESI Collaboration (Abdul Karim et al. 2025, arXiv:2503.14738), CobayaSampler bao_data',
      },
      lz_2024_si_exclusion: {
        url: lzSiRes.url,
        bytes: lzSiRes.bytes,
        sha256: lzSiRes.sha256,
        hepdata_doi: '10.17182/hepdata.155182.v2/t1',
        citation:
          'LUX-ZEPLIN Collaboration (Aalbers et al. 2024, PRL 135 011802, arXiv:2410.17036, 280 live-days, 4.2 tonne-yr)',
      },
      shoes_2022_h0: {
        citation: 'Riess et al. 2022 (ApJL 934, L7, arXiv:2112.04510)',
      },
      planck_2018_compressed_cmb: {
        citation:
          'Chen, Huang & Wang 2019 (JCAP 02 028, arXiv:1808.05724) and Planck 2018 VI (arXiv:1807.06209)',
      },
    },
    planck_2018_pr3_tt: {
      bin_count: planckBins.length,
      ell_eff_min: planckBins[0]!.ell_eff,
      ell_eff_max: planckBins[planckBins.length - 1]!.ell_eff,
      baseline_lcdm_chi2: roundTo(planckNullChi2, 6),
      bins: planckBins,
      theory_envelope_uk2: theoryEnvelope,
    },
    desi_dr2_2025_bao: {
      observable_count: desiParsed.rows.length,
      redshift_bin_count: 7,
      rows: desiParsed.rows,
      block_correlations: desiParsed.blockCorrelations,
      covariance: desiParsed.covariance,
    },
    planck_2018_compressed_cmb: {
      labels: ['R', 'l_A', 'omega_b'],
      mean: [1.7502, 301.471, 0.02236],
      sigma: [0.0046, 0.09, 0.00015],
      correlation: [
        [1.0, 0.46, -0.66],
        [0.46, 1.0, -0.33],
        [-0.66, -0.33, 1.0],
      ],
      baseline_lcdm: {
        h0_km_s_mpc: 67.36,
        h0_sigma: 0.54,
        omega_c_h2: 0.12,
        omega_c_h2_sigma: 0.0012,
        omega_b_h2: 0.02237,
        omega_b_h2_sigma: 0.00015,
        omega_m: 0.3153,
        eta_b: 6.12e-10,
      },
    },
    shoes_2022_h0: {
      h0_km_s_mpc: 73.04,
      sigma_km_s_mpc: 1.04,
    },
    lz_2024_si_exclusion: {
      exposure_tonne_yr: 4.2,
      live_days: 280,
      point_count: lzPoints.length,
      strongest_mass_gev: 40.0,
      strongest_limit_cm2: lzPoints.find((p) => Math.abs(p.m_dm_gev - 40.0) < 1e-9)!
        .sigma_si_90cl_cm2,
      points: lzPoints,
    },
  }

  const outJson = compactJson(dataset) + '\n'
  const outBytes = Buffer.byteLength(outJson, 'utf8')
  assert(outBytes < MAX_JSON_BYTES, `Output JSON ${outBytes} bytes exceeds ${MAX_JSON_BYTES} byte limit`)
  assert(!/\b(?:NaN|Infinity)\b/.test(outJson), 'Output JSON contains NaN or Infinity')
  assert(!/-0\.0+\b/.test(outJson), 'Output JSON contains negative zero token')

  console.log('=== PUBLIC COSMOLOGY DATASET EXTRACTION ===')
  console.log(`  Planck 2018 PR3 binned TT: ${planckBins.length} bins, null chi2 = ${planckNullChi2.toFixed(2)}, sha256 = ${planckBinnedRes.sha256.slice(0, 16)}...`)
  console.log(`  Planck 2018 PR3 theory:    ${theoryParsed.rowCount} multipoles (2..2508), sha256 = ${planckTheoryRes.sha256.slice(0, 16)}...`)
  console.log(`  DESI DR2 2025 BAO:         ${desiParsed.rows.length} observables (7 bins), mean sha256 = ${desiMeanRes.sha256.slice(0, 16)}...`)
  console.log(`  LZ 2024 280d SI curve:     ${lzPoints.length} mass points (9..10000 GeV, min at 40 GeV = ${dataset.lz_2024_si_exclusion.strongest_limit_cm2.toExponential(3)} cm^2), sha256 = ${lzSiRes.sha256.slice(0, 16)}...`)
  console.log(`  Output size:               ${(outBytes / 1024).toFixed(1)} KB (< 100 KB budget)`)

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
