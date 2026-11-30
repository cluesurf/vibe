// =================================================================================================
// CANONICAL EMPIRICAL PHYSICAL CONSTANTS & STANDARD MODEL PARTICLE QUANTUM NUMBERS
// =================================================================================================
//
// Single source of truth for Vibe's empirical physics inputs, synchronized directly to:
//   - SI 2019 exact defining constants & NIST CODATA 2022 (`allascii.txt`)
//   - Particle Data Group (PDG) 2026 Review of Particle Physics (`pdgall-2026.0.sqlite` &
//     `mass_width_2026.txt`)
//
// Every entry preserves its exact methodological provenance (`EXACT`, `CODATA_EVAL`,
// `PDG_AVERAGE`, `PDG_EVAL`, `PDG_FIT`, `PDG_LIMIT`, `DERIVED`) and exact upstream oracle key so
// `test/verify/external-oracle-cross-check.ts` can cross-verify every value fail-closed against
// live external oracle tables with zero stale constant drift.
//
// Zero external dependencies, strictly deterministic, strict TypeScript.
// =================================================================================================

export type OracleValueKind =
  | 'EXACT'
  | 'CODATA_EVAL'
  | 'PDG_AVERAGE'
  | 'PDG_EVAL'
  | 'PDG_FIT'
  | 'PDG_LIMIT'
  | 'DERIVED'

export type OracleSource = 'SI_2019' | 'NIST_CODATA_2022' | 'PDG_2026'

export interface PhysicalConstantEntry {
  readonly id: string
  readonly symbol: string
  readonly value: number
  readonly sigmaPlus: number
  readonly sigmaMinus: number
  readonly unit: string
  readonly oracle: OracleSource
  readonly edition: string
  readonly oracleKey: string
  readonly valueKind: OracleValueKind
  readonly schemeNote?: string
}

export interface SmParticleSpec {
  readonly mcid: number
  readonly name: string
  readonly pdgid: string
  readonly sector: 'quark' | 'lepton' | 'gauge' | 'scalar'
  readonly chargeNumerator: number
  readonly chargeDenominator: number
  readonly charge: number
  readonly spin: '0' | '1/2' | '1'
  readonly twoT3Left: number | null
  readonly sixYLeft: number | null
  readonly sixYRightConj: number | null
}

// Exact SI 2019 defining constants
const SI_C_M_S = 299_792_458
const SI_H_J_S = 6.626_070_15e-34
const SI_E_C = 1.602_176_634e-19
const SI_HBAR_EV_S = SI_H_J_S / (2 * Math.PI * SI_E_C)
const SI_HBAR_GEV_S = SI_HBAR_EV_S * 1e-9
const SI_HBAR_C_MEV_FM = SI_HBAR_EV_S * SI_C_M_S * 1e9

// CODATA 2022 primary measured constants used for derived scales
const CODATA_M_PL_GEV = 1.220_890e19
const CODATA_M_PL_SIGMA_GEV = 1.4e14
const CODATA_M_PL_RED_GEV = CODATA_M_PL_GEV / Math.sqrt(8 * Math.PI)
const CODATA_M_PL_RED_SIGMA_GEV = CODATA_M_PL_SIGMA_GEV / Math.sqrt(8 * Math.PI)

const CODATA_G_F_GEV_M2 = 1.166_378_7e-5
const CODATA_G_F_SIGMA_GEV_M2 = 6e-12
const CODATA_V_HIGGS_GEV = 1 / Math.sqrt(Math.SQRT2 * CODATA_G_F_GEV_M2)
const CODATA_V_HIGGS_SIGMA_GEV =
  0.5 * CODATA_V_HIGGS_GEV * (CODATA_G_F_SIGMA_GEV_M2 / CODATA_G_F_GEV_M2)

export const PHYSICAL_CONSTANTS = {
  // -----------------------------------------------------------------------------------------------
  // SI 2019 Exact Defining & Exact Derived Constants (NIST CODATA 2022 Table)
  // -----------------------------------------------------------------------------------------------
  c: {
    id: 'c',
    symbol: 'c',
    value: SI_C_M_S,
    sigmaPlus: 0,
    sigmaMinus: 0,
    unit: 'm s^-1',
    oracle: 'SI_2019',
    edition: '2022',
    oracleKey: 'speed of light in vacuum',
    valueKind: 'EXACT',
    schemeNote: 'Exact SI 2019 defining constant',
  },
  hbar_GeV_s: {
    id: 'hbar_GeV_s',
    symbol: 'hbar',
    value: SI_HBAR_GEV_S,
    sigmaPlus: 0,
    sigmaMinus: 0,
    unit: 'GeV s',
    oracle: 'SI_2019',
    edition: '2022',
    oracleKey: 'reduced Planck constant in eV s',
    valueKind: 'EXACT',
    schemeNote: 'Exact SI 2019 value h / (2 pi e) scaled by 1e-9 GeV/eV',
  },
  hbar_c_MeV_fm: {
    id: 'hbar_c_MeV_fm',
    symbol: 'hbar c',
    value: SI_HBAR_C_MEV_FM,
    sigmaPlus: 0,
    sigmaMinus: 0,
    unit: 'MeV fm',
    oracle: 'SI_2019',
    edition: '2022',
    oracleKey: 'reduced Planck constant times c in MeV fm',
    valueKind: 'EXACT',
    schemeNote: 'Exact SI 2019 derived conversion constant',
  },

  // -----------------------------------------------------------------------------------------------
  // NIST CODATA 2022 Evaluated Fundamental Constants
  // -----------------------------------------------------------------------------------------------
  alpha_em_inv_0: {
    id: 'alpha_em_inv_0',
    symbol: 'alpha^-1(0)',
    value: 137.035_999_177,
    sigmaPlus: 2.1e-8,
    sigmaMinus: 2.1e-8,
    unit: '1',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'inverse fine-structure constant',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Thomson limit q^2 -> 0',
  },
  G_N_SI: {
    id: 'G_N_SI',
    symbol: 'G_N',
    value: 6.674_30e-11,
    sigmaPlus: 1.5e-15,
    sigmaMinus: 1.5e-15,
    unit: 'm^3 kg^-1 s^-2',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'Newtonian constant of gravitation',
    valueKind: 'CODATA_EVAL',
  },
  M_Pl_GeV: {
    id: 'M_Pl_GeV',
    symbol: 'M_Pl',
    value: CODATA_M_PL_GEV,
    sigmaPlus: CODATA_M_PL_SIGMA_GEV,
    sigmaMinus: CODATA_M_PL_SIGMA_GEV,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'Planck mass energy equivalent in GeV',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Unreduced Planck mass (hbar c / G_N)^(1/2)',
  },
  M_Pl_red_GeV: {
    id: 'M_Pl_red_GeV',
    symbol: 'M_Pl,red',
    value: CODATA_M_PL_RED_GEV,
    sigmaPlus: CODATA_M_PL_RED_SIGMA_GEV,
    sigmaMinus: CODATA_M_PL_RED_SIGMA_GEV,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'Planck mass energy equivalent in GeV / sqrt(8 pi)',
    valueKind: 'DERIVED',
    schemeNote: 'Reduced Planck mass M_Pl / sqrt(8 pi) = (8 pi G_N)^(-1/2)',
  },
  l_P_m: {
    id: 'l_P_m',
    symbol: 'l_P',
    value: 1.616_255e-35,
    sigmaPlus: 1.8e-40,
    sigmaMinus: 1.8e-40,
    unit: 'm',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'Planck length',
    valueKind: 'CODATA_EVAL',
  },
  G_F_GeV_m2: {
    id: 'G_F_GeV_m2',
    symbol: 'G_F',
    value: CODATA_G_F_GEV_M2,
    sigmaPlus: CODATA_G_F_SIGMA_GEV_M2,
    sigmaMinus: CODATA_G_F_SIGMA_GEV_M2,
    unit: 'GeV^-2',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'Fermi coupling constant',
    valueKind: 'CODATA_EVAL',
  },
  v_Higgs_GeV: {
    id: 'v_Higgs_GeV',
    symbol: 'v',
    value: CODATA_V_HIGGS_GEV,
    sigmaPlus: CODATA_V_HIGGS_SIGMA_GEV,
    sigmaMinus: CODATA_V_HIGGS_SIGMA_GEV,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: '(sqrt(2) * Fermi coupling constant)^(-1/2)',
    valueKind: 'DERIVED',
    schemeNote: 'Electroweak VEV v = (sqrt(2) G_F)^(-1/2)',
  },
  m_e_GeV: {
    id: 'm_e_GeV',
    symbol: 'm_e',
    value: 5.109_989_506_9e-4,
    sigmaPlus: 1.6e-13,
    sigmaMinus: 1.6e-13,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'electron mass energy equivalent in MeV',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Converted from MeV to GeV (x 1e-3)',
  },
  m_mu_GeV: {
    id: 'm_mu_GeV',
    symbol: 'm_mu',
    value: 0.105_658_375_5,
    sigmaPlus: 2.3e-9,
    sigmaMinus: 2.3e-9,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'muon mass energy equivalent in MeV',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Converted from MeV to GeV (x 1e-3)',
  },
  m_p_GeV: {
    id: 'm_p_GeV',
    symbol: 'm_p',
    value: 0.938_272_089_43,
    sigmaPlus: 2.9e-10,
    sigmaMinus: 2.9e-10,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'proton mass energy equivalent in MeV',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Converted from MeV to GeV (x 1e-3)',
  },
  m_n_GeV: {
    id: 'm_n_GeV',
    symbol: 'm_n',
    value: 0.939_565_421_94,
    sigmaPlus: 4.8e-10,
    sigmaMinus: 4.8e-10,
    unit: 'GeV',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'neutron mass energy equivalent in MeV',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Converted from MeV to GeV (x 1e-3)',
  },
  r_e_fm: {
    id: 'r_e_fm',
    symbol: 'r_e',
    value: 2.817_940_320_5,
    sigmaPlus: 1.3e-9,
    sigmaMinus: 1.3e-9,
    unit: 'fm',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'classical electron radius',
    valueKind: 'CODATA_EVAL',
    schemeNote: 'Converted from m to fm (x 1e15)',
  },
  a_e: {
    id: 'a_e',
    symbol: 'a_e',
    value: 1.159_652_180_46e-3,
    sigmaPlus: 1.8e-13,
    sigmaMinus: 1.8e-13,
    unit: '1',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'electron mag. mom. anomaly',
    valueKind: 'CODATA_EVAL',
  },
  a_mu: {
    id: 'a_mu',
    symbol: 'a_mu',
    value: 1.165_920_62e-3,
    sigmaPlus: 4.1e-10,
    sigmaMinus: 4.1e-10,
    unit: '1',
    oracle: 'NIST_CODATA_2022',
    edition: '2022',
    oracleKey: 'muon mag. mom. anomaly',
    valueKind: 'CODATA_EVAL',
  },

  // -----------------------------------------------------------------------------------------------
  // PDG 2026 Summary Table Constants (`pdgall-2026.0.sqlite` edition '2026' + `mass_width_2026.txt`)
  // -----------------------------------------------------------------------------------------------
  m_u_GeV: {
    id: 'm_u_GeV',
    symbol: 'm_u',
    value: 2.16e-3,
    sigmaPlus: 7e-5,
    sigmaMinus: 7e-5,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q002M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'MS-bar at mu = 2 GeV',
  },
  m_d_GeV: {
    id: 'm_d_GeV',
    symbol: 'm_d',
    value: 4.70e-3,
    sigmaPlus: 7e-5,
    sigmaMinus: 7e-5,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q001M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'MS-bar at mu = 2 GeV',
  },
  m_s_GeV: {
    id: 'm_s_GeV',
    symbol: 'm_s',
    value: 92.9e-3,
    sigmaPlus: 7e-4,
    sigmaMinus: 7e-4,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q003M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'MS-bar at mu = 2 GeV',
  },
  m_c_GeV: {
    id: 'm_c_GeV',
    symbol: 'm_c',
    value: 1.2729,
    sigmaPlus: 0.0045,
    sigmaMinus: 0.0045,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q004M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'MS-bar at mu = m_c',
  },
  m_b_GeV: {
    id: 'm_b_GeV',
    symbol: 'm_b',
    value: 4.186,
    sigmaPlus: 0.006,
    sigmaMinus: 0.006,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q005M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'MS-bar at mu = m_b',
  },
  m_t_pole_GeV: {
    id: 'm_t_pole_GeV',
    symbol: 'm_t',
    value: 172.603_559_587_474,
    sigmaPlus: 0.271_375_002_027_573,
    sigmaMinus: 0.273_047_806_741_856,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q007TP',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'Direct pole mass measurements',
  },
  m_t_msbar_GeV: {
    id: 'm_t_msbar_GeV',
    symbol: 'm_t(m_t)',
    value: 162.500_284_698_049,
    sigmaPlus: 2.131_613_708_785_98,
    sigmaMinus: 1.532_433_430_552_4,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q007TP2',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'MS-bar mass from cross-section measurements',
  },
  Gamma_t_GeV: {
    id: 'Gamma_t_GeV',
    symbol: 'Gamma_t',
    value: 1.424_101_758_196_9,
    sigmaPlus: 0.190_513_429_735_424,
    sigmaMinus: 0.152_560_411_711_791,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'Q007W',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'Top-quark full decay width',
  },
  m_e_pdg_GeV: {
    id: 'm_e_pdg_GeV',
    symbol: 'm_e',
    value: 5.109_989_506_9e-4,
    sigmaPlus: 1.6e-13,
    sigmaMinus: 1.6e-13,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S003M',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 electron mass (MeV converted to GeV)',
  },
  m_mu_pdg_GeV: {
    id: 'm_mu_pdg_GeV',
    symbol: 'm_mu',
    value: 0.105_658_375_5,
    sigmaPlus: 2.3e-9,
    sigmaMinus: 2.3e-9,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S004M',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 muon mass (MeV converted to GeV)',
  },
  m_tau_GeV: {
    id: 'm_tau_GeV',
    symbol: 'm_tau',
    value: 1.776_932_465_134_09,
    sigmaPlus: 8.491_495_391_323_05e-5,
    sigmaMinus: 8.758_019_173_411_41e-5,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S035M',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 tau pole mass (MeV converted to GeV)',
  },
  M_W_GeV: {
    id: 'M_W_GeV',
    symbol: 'M_W',
    value: 80.3625,
    sigmaPlus: 0.0077,
    sigmaMinus: 0.0077,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S043M',
    valueKind: 'PDG_EVAL',
    schemeNote: 'PDG 2026 W boson mass evaluation',
  },
  Gamma_W_GeV: {
    id: 'Gamma_W_GeV',
    symbol: 'Gamma_W',
    value: 2.137_328_174_029_36,
    sigmaPlus: 0.053_656_225_003_149_4,
    sigmaMinus: 0.053_656_225_003_149_4,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S043W',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 W boson full decay width',
  },
  M_Z_GeV: {
    id: 'M_Z_GeV',
    symbol: 'M_Z',
    value: 91.187_873_297_221_3,
    sigmaPlus: 0.001_966_899_032_629_15,
    sigmaMinus: 0.001_966_899_032_629_15,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S044M',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 Z boson mass average',
  },
  Gamma_Z_GeV: {
    id: 'Gamma_Z_GeV',
    symbol: 'Gamma_Z',
    value: 2.4955,
    sigmaPlus: 0.0023,
    sigmaMinus: 0.0023,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S044W',
    valueKind: 'PDG_EVAL',
    schemeNote: 'PDG 2026 Z boson full decay width',
  },
  sin2_theta_eff: {
    id: 'sin2_theta_eff',
    symbol: 'sin^2 theta_eff',
    value: 0.231_483_443_228_487,
    sigmaPlus: 0.000_121_259_834_138_132,
    sigmaMinus: 0.000_121_259_834_138_132,
    unit: '1',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S044SEF',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'Effective weak mixing angle at Z pole',
  },
  M_H_GeV: {
    id: 'M_H_GeV',
    symbol: 'M_H',
    value: 125.130_943_828_162,
    sigmaPlus: 0.111_721_447_765_488,
    sigmaMinus: 0.111_721_447_765_488,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S126M',
    valueKind: 'PDG_AVERAGE',
    schemeNote: 'PDG 2026 Higgs boson mass average',
  },
  m_gamma_upper_eV: {
    id: 'm_gamma_upper_eV',
    symbol: 'm_gamma',
    value: 1.0e-18,
    sigmaPlus: 0,
    sigmaMinus: 0,
    unit: 'eV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S000M',
    valueKind: 'PDG_LIMIT',
    schemeNote: 'PDG 2026 upper limit on photon mass (< 1e-18 eV)',
  },
  m_pi0_GeV: {
    id: 'm_pi0_GeV',
    symbol: 'm_pi0',
    value: 0.134_976_827_767_685,
    sigmaPlus: 4.856_792_822_842_34e-7,
    sigmaMinus: 4.856_792_822_842_34e-7,
    unit: 'GeV',
    oracle: 'PDG_2026',
    edition: '2026',
    oracleKey: 'S009M',
    valueKind: 'PDG_FIT',
    schemeNote: 'PDG 2026 neutral pion mass constrained fit (MeV converted to GeV)',
  },
} as const satisfies Record<string, PhysicalConstantEntry>

export type PhysicalConstantId = keyof typeof PHYSICAL_CONSTANTS

export const PHYSICAL_CONSTANT_LIST: readonly PhysicalConstantEntry[] =
  Object.values(PHYSICAL_CONSTANTS)

/**
 * Complete table of all 17 Standard Model elementary particles synchronized to PDG 2026
 * `pdgparticle` (MCID, PDG identifier, electric charge, spin J) and Vibe's left-handed 16-Weyl
 * `Spin(10)` quantum-number normalization (`6 Q = 3 (2 T_3^L) + 6 Y`).
 */
export const SM_ELEMENTARY_PARTICLES: readonly SmParticleSpec[] = [
  { mcid: 1, name: 'd', pdgid: 'Q001', sector: 'quark', chargeNumerator: -1, chargeDenominator: 3, charge: -1 / 3, spin: '1/2', twoT3Left: -1, sixYLeft: 1, sixYRightConj: 2 },
  { mcid: 2, name: 'u', pdgid: 'Q002', sector: 'quark', chargeNumerator: 2, chargeDenominator: 3, charge: 2 / 3, spin: '1/2', twoT3Left: 1, sixYLeft: 1, sixYRightConj: -4 },
  { mcid: 3, name: 's', pdgid: 'Q003', sector: 'quark', chargeNumerator: -1, chargeDenominator: 3, charge: -1 / 3, spin: '1/2', twoT3Left: -1, sixYLeft: 1, sixYRightConj: 2 },
  { mcid: 4, name: 'c', pdgid: 'Q004', sector: 'quark', chargeNumerator: 2, chargeDenominator: 3, charge: 2 / 3, spin: '1/2', twoT3Left: 1, sixYLeft: 1, sixYRightConj: -4 },
  { mcid: 5, name: 'b', pdgid: 'Q005', sector: 'quark', chargeNumerator: -1, chargeDenominator: 3, charge: -1 / 3, spin: '1/2', twoT3Left: -1, sixYLeft: 1, sixYRightConj: 2 },
  { mcid: 6, name: 't', pdgid: 'Q007', sector: 'quark', chargeNumerator: 2, chargeDenominator: 3, charge: 2 / 3, spin: '1/2', twoT3Left: 1, sixYLeft: 1, sixYRightConj: -4 },
  { mcid: 11, name: 'e-', pdgid: 'S003', sector: 'lepton', chargeNumerator: -1, chargeDenominator: 1, charge: -1, spin: '1/2', twoT3Left: -1, sixYLeft: -3, sixYRightConj: 6 },
  { mcid: 12, name: 'nu_e', pdgid: 'S001', sector: 'lepton', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1/2', twoT3Left: 1, sixYLeft: -3, sixYRightConj: 0 },
  { mcid: 13, name: 'mu-', pdgid: 'S004', sector: 'lepton', chargeNumerator: -1, chargeDenominator: 1, charge: -1, spin: '1/2', twoT3Left: -1, sixYLeft: -3, sixYRightConj: 6 },
  { mcid: 14, name: 'nu_mu', pdgid: 'S002', sector: 'lepton', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1/2', twoT3Left: 1, sixYLeft: -3, sixYRightConj: 0 },
  { mcid: 15, name: 'tau-', pdgid: 'S035', sector: 'lepton', chargeNumerator: -1, chargeDenominator: 1, charge: -1, spin: '1/2', twoT3Left: -1, sixYLeft: -3, sixYRightConj: 6 },
  { mcid: 16, name: 'nu_tau', pdgid: 'S036', sector: 'lepton', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1/2', twoT3Left: 1, sixYLeft: -3, sixYRightConj: 0 },
  { mcid: 21, name: 'g', pdgid: 'G021', sector: 'gauge', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1', twoT3Left: null, sixYLeft: null, sixYRightConj: null },
  { mcid: 22, name: 'gamma', pdgid: 'S000', sector: 'gauge', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1', twoT3Left: null, sixYLeft: null, sixYRightConj: null },
  { mcid: 23, name: 'Z0', pdgid: 'S044', sector: 'gauge', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '1', twoT3Left: null, sixYLeft: null, sixYRightConj: null },
  { mcid: 24, name: 'W+', pdgid: 'S043', sector: 'gauge', chargeNumerator: 1, chargeDenominator: 1, charge: 1, spin: '1', twoT3Left: null, sixYLeft: null, sixYRightConj: null },
  { mcid: 25, name: 'H', pdgid: 'S126', sector: 'scalar', chargeNumerator: 0, chargeDenominator: 1, charge: 0, spin: '0', twoT3Left: null, sixYLeft: null, sixYRightConj: null },
] as const

/**
 * Exact Koide lepton mass ratio Q = (m_1 + m_2 + m_3) / (sqrt(m_1) + sqrt(m_2) + sqrt(m_3))^2.
 */
export function computeKoideQ(m1: number, m2: number, m3: number): number {
  const denom = Math.sqrt(m1) + Math.sqrt(m2) + Math.sqrt(m3)
  return (m1 + m2 + m3) / (denom * denom)
}
