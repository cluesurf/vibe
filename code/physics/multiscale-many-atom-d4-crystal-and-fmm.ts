// =================================================================================================
// MANY-ATOM 3D D_4 CRYSTAL DYNAMICS, QUADRUPOLE OCTREE FMM, AND BIT-EXACT REVERSIBILITY (TS PARITY)
// =================================================================================================
//
// Zero external dependencies, strictly deterministic (zero Math.random), exact cross-language
// parity with code/compute/physics/multiscale-many-atom-d4-rust/src/main.rs.
// Also exposes controlled live perturbation options so the fail-closed verifier can kill 10/10
// real computational mutants without ever editing JSON strings.

export const MS1_H_1S_D4 = -1.027842586012365;
export const MS1_H2_DE = 8.319399346900225e-2;
export const MS1_H2_SINGLET: readonly number[] = [
  -1.843469976218360,
  -2.116171996499898,
  -2.140186342996377,
  -2.086177826980894,
  -2.061854052710194,
  -2.056992349527375,
];
export const MS1_H2_TRIPLET: readonly number[] = [
  -1.116708217257488,
  -1.722689962859814,
  -1.974736318698493,
  -2.047789180614455,
  -2.056769387025665,
  -2.056304855835009,
];
export const MS1_H2_PLUS_R3_ISO_ERR_D4 = 1.664309637154915e-3;
export const MS1_H2_PLUS_R3_ISO_ERR_Z3 = 1.846876188033830e-2;
export const MS1_H2_PLUS_110_ISO_ERR_D4 = 2.449452028294052e-3;
export const MS1_H2_PLUS_110_ISO_ERR_Z3 = 1.786458140275560e-2;
export const MS1_POISSON_ISO_GAIN = 8.863108264472761;
export const DEFAULT_PAULI_CORE_WEIGHT = 0.14;
export const INT_POS_SCALE = 1_000_000_000.0;

export type Vec3 = [number, number, number];

export interface MorseParams {
  pauliCoreWeight: number;
  dE: number;
  alpha: number;
  rEq: number;
  rOn: number;
  rCut: number;
  rmsResidual: number;
  tripletAmp: number;
  tripletBeta: number;
  tripletRmsResidual: number;
  kBond: number;
  rNnFcc: number;
  aFcc: number;
  eCohFcc: number;
  etaD4Aniso: number;
  etaZ3Aniso: number;
  anisoGainD4OverZ3: number;
  aniso110GainD4OverZ3: number;
}

export interface FmmAccuracyRow {
  n: number;
  theta: number;
  theta0_rel_err: number;
  theta0_net_force: number;
  mono_rel_err: number;
  quad_rel_err: number;
  quad_over_mono_gain: number;
  quad_net_force: number;
  max_m2l_pair_asymmetry: number;
  mono_m2l_pairs: number;
  quad_m2l_pairs: number;
  quad_p2p_pairs: number;
}

export interface FmmScalingRow {
  n: number;
  fmm_ms: number;
  direct_ms: number;
  speedup: number;
  rel_err: number;
  net_force: number;
  max_m2l_pair_asymmetry: number;
  m2l_pairs: number;
  p2p_pairs: number;
  direct_pairs: number;
  tree_nodes: number;
}

export interface BulkSinkSample {
  step: number;
  e_husk_bulk: number;
  e_bulk_tree: number;
  e_cavity_tree: number;
  ke_husk_bulk: number;
  ke_husk_cavity: number;
  ke_husk_box: number;
  energy_err_bulk: number;
  energy_err_cavity: number;
  energy_err_box: number;
}

export interface ManyAtomRustPayload {
  mode: 'full' | 'smoke';
  provenance: string;
  direct_planck_tick_simulation: boolean;
  planck_to_bohr_site_ceiling: string;
  wall_ms: number;
  potential_bridge: {
    source_module: string;
    ms1_h_1s_d4: number;
    ms1_h2_de: number;
    ms1_poisson_iso_gain: number;
    ms1_h2_singlet_curve: number[];
    ms1_h2_triplet_curve: number[];
    pauli_core_weight: number;
    morse_d_e: number;
    morse_alpha: number;
    morse_r_eq: number;
    morse_r_on: number;
    morse_r_cut: number;
    morse_fit_rms_residual: number;
    triplet_amp: number;
    triplet_beta: number;
    triplet_fit_rms_residual: number;
    k_bond: number;
    r_nn_fcc: number;
    a_fcc: number;
    e_coh_fcc_per_atom: number;
    eta_d4_aniso: number;
    eta_z3_aniso: number;
    aniso_r3_gain_d4_over_z3: number;
    aniso_110_gain_d4_over_z3: number;
  };
  fmm_octree: {
    accuracy: FmmAccuracyRow[];
    scaling: FmmScalingRow[];
  };
  reversible_crystal: {
    n_atoms: number;
    steps: number;
    dt: number;
    max_pos_return_err: number;
    max_vel_return_err: number;
    max_momentum_drift: number;
    damped_max_pos_return_err: number;
    damped_max_vel_return_err: number;
    initial_ke: number;
    peak_rms_disp: number;
    rel_energy_ripple: number;
    wavefront_speed_100: number;
    wavefront_speed_110: number;
    wavefront_speed_111: number;
    wavefront_anisotropy: number;
  };
  elasticity: {
    d4_c11: number;
    d4_c11_shell1: number;
    d4_c11_shell2: number;
    d4_c12: number;
    d4_c44: number;
    d4_shear_tet: number;
    d4_zener_anisotropy: number;
    d4_cl_100: number;
    d4_cl_110: number;
    d4_cl_111: number;
    d4_cl_anisotropy: number;
    d4_born_stable: boolean;
    z3_a_sc: number;
    z3_full_rcut_c11: number;
    z3_full_rcut_c12: number;
    z3_full_rcut_c44: number;
    z3_full_rcut_born_stable: boolean;
    z3_c11: number;
    z3_c12: number;
    z3_c44: number;
    z3_cl_100: number;
    z3_cl_110: number;
    z3_cl_111: number;
    z3_cl_anisotropy: number;
    z3_born_stable: boolean;
    elastic_isotropy_gain: number;
  };
  phase_transition: {
    n_atoms: number;
    r_max: number;
    bins: number;
    lindemann_solid: number;
    lindemann_liquid: number;
    lindemann_ratio: number;
    g_peak_solid: number;
    g_peak_liquid: number;
    g_peak_drop_ratio: number;
    g_r_centers: number[];
    g_r_solid: number[];
    g_r_liquid: number[];
  };
  bulk_heat_sink: {
    n_atoms_with_vacancy: number;
    vacancy_index: number;
    vacancy_neighbor_relax: number;
    shell_band_a_fcc: number;
    boundary_atoms_count: number;
    boundary_atoms_fraction: number;
    bulk_branching: number;
    bulk_depth: number;
    cavity_depth: number;
    dt: number;
    steps: number;
    t_revival_bulk: number;
    t_revival_cavity: number;
    max_energy_err_bulk: number;
    max_energy_err_cavity: number;
    max_energy_err_box: number;
    ke_initial: number;
    late_ke_deep_bulk: number;
    late_ke_short_cavity_control: number;
    late_ke_disconnected_box: number;
    cooling_vs_short_cavity_ratio: number;
    cooling_vs_box_ratio: number;
    bulk_absorbed_fraction: number;
    cavity_absorbed_fraction: number;
    samples: BulkSinkSample[];
  };
  visualizer_snapshots: {
    crystal_n: number;
    crystal_lbox: number;
    crystal_disp_scale: number;
    crystal_speed_scale: number;
    crystal_frame_ticks: number[];
    crystal_frames_fnv1a: string;
    crystal_frames_b64: string;
    sink_n: number;
    sink_vacancy_index: number;
    sink_disp_scale: number;
    sink_speed_scale: number;
    sink_frame_ticks: number[];
    sink_frames_fnv1a: string;
    sink_frames_b64: string;
    sink_boundary_mask_b64: string;
    liquid_disp_scale: number;
    liquid_speed_scale: number;
    liquid_frame_fnv1a: string;
    liquid_frame_b64: string;
    cluster_n: number;
    cluster_span: number;
    cluster_fnv1a: string;
    cluster_b64: string;
    octree_boxes: number[][];
  };
  epistemic_ledger: Record<string, boolean>;
}

const FCC_BASIS: readonly Vec3[] = [
  [0.0, 0.0, 0.0],
  [0.5, 0.5, 0.0],
  [0.5, 0.0, 0.5],
  [0.0, 0.5, 0.5],
];

// =================================================================================================
// FNV-1a 64-BIT CHECKSUM & BASE64 DECODE
// =================================================================================================

export function fnv1a64Hex(bytes: Uint8Array): string {
  let h = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= BigInt(bytes[i] ?? 0);
    h = (h * prime) & mask;
  }
  return h.toString(16).padStart(16, '0');
}

export function base64ToBytes(b64: string): Uint8Array {
  const buf = Buffer.from(b64, 'base64');
  return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

// =================================================================================================
// RUNG 1: MS1 BOTTOM-UP PAIR POTENTIAL EXTRACTION & FCC EQUILIBRIUM
// =================================================================================================

function solve3x3(aIn: number[][], bIn: number[]): [number, number, number] | null {
  const a = [
    [aIn[0]![0]!, aIn[0]![1]!, aIn[0]![2]!],
    [aIn[1]![0]!, aIn[1]![1]!, aIn[1]![2]!],
    [aIn[2]![0]!, aIn[2]![1]!, aIn[2]![2]!],
  ];
  const b = [bIn[0]!, bIn[1]!, bIn[2]!];
  for (let col = 0; col < 3; col += 1) {
    let piv = col;
    for (let row = col + 1; row < 3; row += 1) {
      if (Math.abs(a[row]![col]!) > Math.abs(a[piv]![col]!)) {
        piv = row;
      }
    }
    if (Math.abs(a[piv]![col]!) < 1e-18) {
      return null;
    }
    if (piv !== col) {
      const tmpA = a[col]!;
      a[col] = a[piv]!;
      a[piv] = tmpA;
      const tmpB = b[col]!;
      b[col] = b[piv]!;
      b[piv] = tmpB;
    }
    const inv = 1.0 / a[col]![col]!;
    for (let row = col + 1; row < 3; row += 1) {
      const f = a[row]![col]! * inv;
      for (let k = col; k < 3; k += 1) {
        a[row]![k] = a[row]![k]! - f * a[col]![k]!;
      }
      b[row] = b[row]! - f * b[col]!;
    }
  }
  const x: [number, number, number] = [0, 0, 0];
  for (let row = 2; row >= 0; row -= 1) {
    let s = b[row]!;
    for (let k = row + 1; k < 3; k += 1) {
      s -= a[row]![k]! * x[k]!;
    }
    x[row] = s / a[row]![row]!;
  }
  return x;
}

export function evalMorseRaw(p: MorseParams, r: number): [number, number, number] {
  const e1 = Math.exp(-p.alpha * (r - p.rEq));
  const e2 = e1 * e1;
  const vm = p.dE * (e2 - 2.0 * e1);
  const dvm = 2.0 * p.dE * p.alpha * (e1 - e2);
  const d2vm = 2.0 * p.dE * p.alpha * p.alpha * (2.0 * e2 - e1);

  const invR = 1.0 / Math.max(r, 1e-6);
  const ratio = p.rEq * invR;
  const r4 = ratio * ratio * ratio * ratio;
  const ep = Math.exp(-p.tripletBeta * r);
  const vp = p.pauliCoreWeight * p.tripletAmp * ep * r4;
  const factor = p.tripletBeta + 4.0 * invR;
  const dvp = -factor * vp;
  const d2vp = (factor * factor + 4.0 * invR * invR) * vp;
  return [vm + vp, dvm + dvp, d2vm + d2vp];
}

export function evalMorseTapered(p: MorseParams, r: number): [number, number, number] {
  if (r >= p.rCut) {
    return [0.0, 0.0, 0.0];
  }
  const [vm, dvm, d2vm] = evalMorseRaw(p, r);
  if (r <= p.rOn) {
    return [vm, dvm, d2vm];
  }
  const span = p.rCut - p.rOn;
  const u = (r - p.rOn) / span;
  const u2 = u * u;
  const u3 = u2 * u;
  const u4 = u3 * u;
  const u5 = u4 * u;
  const s = 1.0 - 10.0 * u3 + 15.0 * u4 - 6.0 * u5;
  const ds = (-30.0 * u2 + 60.0 * u3 - 30.0 * u4) / span;
  const d2s = (-60.0 * u + 180.0 * u2 - 120.0 * u3) / (span * span);
  return [
    vm * s,
    dvm * s + vm * ds,
    d2vm * s + 2.0 * dvm * ds + vm * d2s,
  ];
}

export interface FitMorseOptions {
  pauliCoreWeight?: number;
  useZ3Anisotropy?: boolean;
}

export function fitMorseFromMs1(opts: FitMorseOptions = {}): MorseParams {
  const pauliCoreWeight = opts.pauliCoreWeight ?? DEFAULT_PAULI_CORE_WEIGHT;
  const eInf = MS1_H2_SINGLET[5]!;
  const ys = MS1_H2_SINGLET.map((e) => e - eInf);

  let dE = 0.088;
  let alpha = 1.05;
  let rEq = 1.78;
  let lambda = 1e-3;

  const calcLoss = (de: number, al: number, re: number): number => {
    let s = 0.0;
    for (let r = 0; r < 6; r += 1) {
      const e1 = Math.exp(-al * (r - re));
      const diff = de * (e1 * e1 - 2.0 * e1) - ys[r]!;
      s += diff * diff;
    }
    return s;
  };

  for (let iter = 0; iter < 400; iter += 1) {
    const jtj = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    const jtr = [0, 0, 0];
    const curLoss = calcLoss(dE, alpha, rEq);
    for (let r = 0; r < 6; r += 1) {
      const dr = r - rEq;
      const e1 = Math.exp(-alpha * dr);
      const e2 = e1 * e1;
      const res = dE * (e2 - 2.0 * e1) - ys[r]!;
      const jac = [
        e2 - 2.0 * e1,
        2.0 * dE * dr * (e1 - e2),
        2.0 * dE * alpha * (e2 - e1),
      ];
      for (let a = 0; a < 3; a += 1) {
        jtr[a] = jtr[a]! - jac[a]! * res;
        for (let b = 0; b < 3; b += 1) {
          jtj[a]![b] = jtj[a]![b]! + jac[a]! * jac[b]!;
        }
      }
    }
    for (let a = 0; a < 3; a += 1) {
      jtj[a]![a] = jtj[a]![a]! + lambda * Math.max(jtj[a]![a]!, 1e-6);
    }
    const step = solve3x3(jtj, jtr);
    if (step) {
      const nd = Math.min(2.0, Math.max(0.01, dE + step[0]));
      const na = Math.min(4.0, Math.max(0.2, alpha + step[1]));
      const nr = Math.min(4.0, Math.max(0.5, rEq + step[2]));
      if (calcLoss(nd, na, nr) < curLoss) {
        dE = nd;
        alpha = na;
        rEq = nr;
        lambda = Math.max(1e-10, lambda * 0.5);
        if (step[0] * step[0] + step[1] * step[1] + step[2] * step[2] < 1e-26) {
          break;
        }
      } else {
        lambda = Math.min(1e4, lambda * 4.0);
      }
    } else {
      lambda = Math.min(1e4, lambda * 4.0);
    }
  }

  // Exact full-Hessian Newton-Raphson polish on grad L = 0
  for (let iter = 0; iter < 12; iter += 1) {
    const h = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
    const g = [0, 0, 0];
    for (let r = 0; r < 6; r += 1) {
      const dr = r - rEq;
      const e1 = Math.exp(-alpha * dr);
      const e2 = e1 * e1;
      const res = dE * (e2 - 2.0 * e1) - ys[r]!;
      const jac = [
        e2 - 2.0 * e1,
        2.0 * dE * dr * (e1 - e2),
        2.0 * dE * alpha * (e2 - e1),
      ];
      const h01 = 2.0 * dr * (e1 - e2);
      const h02 = 2.0 * alpha * (e2 - e1);
      const h11 = 2.0 * dE * dr * dr * (2.0 * e2 - e1);
      const h12 = 2.0 * dE * ((e2 - e1) + alpha * dr * (e1 - 2.0 * e2));
      const h22 = 2.0 * dE * alpha * alpha * (2.0 * e2 - e1);
      const hf = [
        [0.0, h01, h02],
        [h01, h11, h12],
        [h02, h12, h22],
      ];
      for (let a = 0; a < 3; a += 1) {
        g[a] = g[a]! - jac[a]! * res;
        for (let b = 0; b < 3; b += 1) {
          h[a]![b] = h[a]![b]! + jac[a]! * jac[b]! + res * hf[a]![b]!;
        }
      }
    }
    const step = solve3x3(h, g);
    if (step) {
      dE += step[0];
      alpha += step[1];
      rEq += step[2];
      if (step[0] * step[0] + step[1] * step[1] + step[2] * step[2] < 1e-30) {
        break;
      }
    }
  }

  const rmsResidual = Math.sqrt(calcLoss(dE, alpha, rEq) / 6.0);
  const e2h = 2.0 * MS1_H_1S_D4;
  let sx = 0.0;
  let sy = 0.0;
  let sxx = 0.0;
  let sxy = 0.0;
  const yt: number[] = [];
  for (let r = 0; r < 4; r += 1) {
    const val = Math.max(1e-9, MS1_H2_TRIPLET[r]! - e2h);
    yt.push(val);
    const ly = Math.log(val);
    sx += r;
    sy += ly;
    sxx += r * r;
    sxy += r * ly;
  }
  const nT = 4.0;
  const slope = (nT * sxy - sx * sy) / (nT * sxx - sx * sx);
  const intercept = (sy - slope * sx) / nT;
  const tripletBeta = -slope;
  const tripletAmp = Math.exp(intercept);
  let tSs = 0.0;
  for (let r = 0; r < 4; r += 1) {
    const diff = tripletAmp * Math.exp(-tripletBeta * r) - yt[r]!;
    tSs += diff * diff;
  }
  const tripletRmsResidual = Math.sqrt(tSs / 4.0);

  const rOn = 1.25 * rEq;
  const rCut = 1.58 * rEq;
  const kBond = 2.0 * dE * alpha * alpha;

  const d4R3Err = opts.useZ3Anisotropy ? MS1_H2_PLUS_R3_ISO_ERR_Z3 : MS1_H2_PLUS_R3_ISO_ERR_D4;
  const d4110Err = opts.useZ3Anisotropy ? MS1_H2_PLUS_110_ISO_ERR_Z3 : MS1_H2_PLUS_110_ISO_ERR_D4;

  const p: MorseParams = {
    pauliCoreWeight,
    dE,
    alpha,
    rEq,
    rOn,
    rCut,
    rmsResidual,
    tripletAmp,
    tripletBeta,
    tripletRmsResidual,
    kBond,
    rNnFcc: rEq,
    aFcc: rEq * Math.SQRT2,
    eCohFcc: 0.0,
    etaD4Aniso: 0.0,
    etaZ3Aniso: 0.0,
    anisoGainD4OverZ3: MS1_H2_PLUS_R3_ISO_ERR_Z3 / d4R3Err,
    aniso110GainD4OverZ3: MS1_H2_PLUS_110_ISO_ERR_Z3 / d4110Err,
  };

  const fccShells: readonly [number, number][] = [
    [1.0, 12.0],
    [Math.SQRT2, 6.0],
    [Math.sqrt(3.0), 24.0],
    [2.0, 12.0],
  ];

  const fccEnergy = (rNn: number): number => {
    let e = 0.0;
    for (const [mult, count] of fccShells) {
      const [v] = evalMorseTapered(p, rNn * mult);
      e += 0.5 * count * v;
    }
    return e;
  };

  let lo = 0.8 * rEq;
  let hi = 1.3 * rEq;
  const phi = 0.5 * (Math.sqrt(5.0) - 1.0);
  for (let i = 0; i < 90; i += 1) {
    const m1 = hi - phi * (hi - lo);
    const m2 = lo + phi * (hi - lo);
    if (fccEnergy(m1) < fccEnergy(m2)) {
      hi = m2;
    } else {
      lo = m1;
    }
  }
  let rNnOpt = 0.5 * (lo + hi);
  for (let i = 0; i < 10; i += 1) {
    let de = 0.0;
    let d2e = 0.0;
    for (const [mult, count] of fccShells) {
      const [, dv, d2v] = evalMorseTapered(p, rNnOpt * mult);
      de += 0.5 * count * mult * dv;
      d2e += 0.5 * count * mult * mult * d2v;
    }
    if (Math.abs(d2e) > 1e-12) {
      rNnOpt -= de / d2e;
    }
  }
  p.rNnFcc = rNnOpt;
  p.aFcc = p.rNnFcc * Math.SQRT2;
  p.eCohFcc = fccEnergy(p.rNnFcc);

  const dk4 = Math.abs(0.4 - ((16.0 + 16.0 + 1.0) / 81.0 - 0.6));
  p.etaD4Aniso = (d4R3Err / MS1_H2_DE) / dk4;
  p.etaZ3Aniso = (MS1_H2_PLUS_R3_ISO_ERR_Z3 / MS1_H2_DE) / dk4;
  return p;
}

// =================================================================================================
// FCC CRYSTAL & FMM CLUSTER GENERATORS
// =================================================================================================

export function buildFccSupercell(nx: number, ny: number, nz: number, aFcc: number): Vec3[] {
  const pos: Vec3[] = [];
  for (let ix = 0; ix < nx; ix += 1) {
    for (let iy = 0; iy < ny; iy += 1) {
      for (let iz = 0; iz < nz; iz += 1) {
        for (const b of FCC_BASIS) {
          pos.push([(ix + b[0]) * aFcc, (iy + b[1]) * aFcc, (iz + b[2]) * aFcc]);
        }
      }
    }
  }
  return pos;
}

export function buildFmmCluster(nTarget: number, aFcc: number): { pos: Vec3[]; charges: number[] } {
  const dims: Record<number, [number, number, number]> = {
    64: [2, 2, 4],
    256: [4, 4, 4],
    512: [4, 4, 8],
    1024: [4, 8, 8],
    2048: [8, 8, 8],
    4096: [8, 8, 16],
  };
  const d = dims[nTarget];
  if (!d) {
    throw new Error(`Unsupported FMM atom count: ${nTarget}`);
  }
  const pos = buildFccSupercell(d[0], d[1], d[2], aFcc);
  const n = pos.length;
  const rNn = aFcc / Math.SQRT2;
  const charges: number[] = new Array<number>(n);
  let qSum = 0.0;
  for (let i = 0; i < n; i += 1) {
    const p = pos[i]!;
    p[0] += 0.07 * rNn * Math.sin(1.37 * i + 0.11);
    p[1] += 0.07 * rNn * Math.cos(2.11 * i + 0.23);
    p[2] += 0.07 * rNn * Math.sin(3.07 * i + 0.37);
    const sign = i % 2 === 0 ? 1.0 : -1.0;
    const qi = sign * (0.85 + 0.28 * Math.sin(0.73 * i + 0.19));
    charges[i] = qi;
    qSum += qi;
  }
  const qMean = qSum / n;
  for (let i = 0; i < n; i += 1) {
    charges[i] = charges[i]! - qMean;
  }
  return { pos, charges };
}

// =================================================================================================
// RUNG 2: EXACT O(N) 3D CARTESIAN DUAL-TREE QUADRUPOLE FMM (TS PARITY)
// =================================================================================================

interface OctNode {
  center: Vec3;
  size: number;
  depth: number;
  start: number;
  end: number;
  children: (number | null)[];
  isLeaf: boolean;
  m: number;
  d: Vec3;
  q: [number, number, number, number, number, number];
  l1: Vec3;
  l2: [number, number, number, number, number, number];
  l3: number[];
}

export interface FmmSolveOptions {
  useAsymmetricBarnesHut?: boolean;
  flipDipoleSign?: boolean;
}

export interface FmmResult {
  forces: Vec3[];
  m2lPairs: number;
  p2pPairs: number;
  treeNodes: number;
  maxM2lPairAsymmetry: number;
}

function makeEmptyNode(center: Vec3, size: number, depth: number, start: number, end: number): OctNode {
  return {
    center,
    size,
    depth,
    start,
    end,
    children: [null, null, null, null, null, null, null, null],
    isLeaf: true,
    m: 0,
    d: [0, 0, 0],
    q: [0, 0, 0, 0, 0, 0],
    l1: [0, 0, 0],
    l2: [0, 0, 0, 0, 0, 0],
    l3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}

function buildOctree(pos: Vec3[], charges: number[], leafMax: number): { nodes: OctNode[]; order: number[] } {
  const n = pos.length;
  const minP: Vec3 = [Infinity, Infinity, Infinity];
  const maxP: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of pos) {
    for (let a = 0; a < 3; a += 1) {
      if (p[a]! < minP[a]!) minP[a] = p[a]!;
      if (p[a]! > maxP[a]!) maxP[a] = p[a]!;
    }
  }
  const center: Vec3 = [
    0.5 * (minP[0] + maxP[0]),
    0.5 * (minP[1] + maxP[1]),
    0.5 * (minP[2] + maxP[2]),
  ];
  const span = Math.max(maxP[0] - minP[0], maxP[1] - minP[1], maxP[2] - minP[2]);
  const size = span * 1.01 + 1e-6;
  const order = Array.from({ length: n }, (_, i) => i);
  const nodes: OctNode[] = [makeEmptyNode(center, size, 0, 0, n)];

  const subdivide = (idx: number): void => {
    const node = nodes[idx]!;
    if (node.end - node.start <= leafMax || node.depth >= 12) {
      node.isLeaf = true;
      return;
    }
    const c = node.center;
    const half = 0.5 * node.size;
    const quarter = 0.25 * node.size;
    const buckets: number[][] = [[], [], [], [], [], [], [], []];
    for (let ii = node.start; ii < node.end; ii += 1) {
      const atomId = order[ii]!;
      const p = pos[atomId]!;
      let oct = 0;
      if (p[0] >= c[0]) oct |= 1;
      if (p[1] >= c[1]) oct |= 2;
      if (p[2] >= c[2]) oct |= 4;
      buckets[oct]!.push(atomId);
    }
    let cursor = node.start;
    const children: (number | null)[] = [null, null, null, null, null, null, null, null];
    for (let oct = 0; oct < 8; oct += 1) {
      const b = buckets[oct]!;
      if (b.length === 0) continue;
      const cStart = cursor;
      for (const atomId of b) {
        order[cursor] = atomId;
        cursor += 1;
      }
      const childCenter: Vec3 = [
        c[0] + ((oct & 1) !== 0 ? quarter : -quarter),
        c[1] + ((oct & 2) !== 0 ? quarter : -quarter),
        c[2] + ((oct & 4) !== 0 ? quarter : -quarter),
      ];
      const childIdx = nodes.length;
      nodes.push(makeEmptyNode(childCenter, half, node.depth + 1, cStart, cursor));
      children[oct] = childIdx;
    }
    node.children = children;
    node.isLeaf = false;
    for (const ch of children) {
      if (ch !== null) subdivide(ch);
    }
  };

  const computeMoments = (idx: number): void => {
    const node = nodes[idx]!;
    const c = node.center;
    let m = 0.0;
    const d: Vec3 = [0, 0, 0];
    const q: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];
    if (node.isLeaf) {
      for (let ii = node.start; ii < node.end; ii += 1) {
        const atomId = order[ii]!;
        const qi = charges[atomId]!;
        const p = pos[atomId]!;
        const dx = p[0] - c[0];
        const dy = p[1] - c[1];
        const dz = p[2] - c[2];
        const r2 = dx * dx + dy * dy + dz * dz;
        m += qi;
        d[0] += qi * dx;
        d[1] += qi * dy;
        d[2] += qi * dz;
        q[0] += qi * (3.0 * dx * dx - r2);
        q[1] += qi * (3.0 * dy * dy - r2);
        q[2] += qi * (3.0 * dz * dz - r2);
        q[3] += qi * (3.0 * dx * dy);
        q[4] += qi * (3.0 * dx * dz);
        q[5] += qi * (3.0 * dy * dz);
      }
    } else {
      for (const ch of node.children) {
        if (ch === null) continue;
        computeMoments(ch);
        const cn = nodes[ch]!;
        const mc = cn.m;
        const dc = cn.d;
        const qc = cn.q;
        const sx = cn.center[0] - c[0];
        const sy = cn.center[1] - c[1];
        const sz = cn.center[2] - c[2];
        const s2 = sx * sx + sy * sy + sz * sz;
        const sDotD = sx * dc[0] + sy * dc[1] + sz * dc[2];
        m += mc;
        d[0] += dc[0] + mc * sx;
        d[1] += dc[1] + mc * sy;
        d[2] += dc[2] + mc * sz;
        q[0] += qc[0] + 6.0 * sx * dc[0] - 2.0 * sDotD + mc * (3.0 * sx * sx - s2);
        q[1] += qc[1] + 6.0 * sy * dc[1] - 2.0 * sDotD + mc * (3.0 * sy * sy - s2);
        q[2] += qc[2] + 6.0 * sz * dc[2] - 2.0 * sDotD + mc * (3.0 * sz * sz - s2);
        q[3] += qc[3] + 3.0 * (sx * dc[1] + sy * dc[0]) + mc * (3.0 * sx * sy);
        q[4] += qc[4] + 3.0 * (sx * dc[2] + sz * dc[0]) + mc * (3.0 * sx * sz);
        q[5] += qc[5] + 3.0 * (sy * dc[2] + sz * dc[1]) + mc * (3.0 * sy * sz);
      }
    }
    node.m = m;
    node.d = d;
    node.q = q;
  };

  subdivide(0);
  computeMoments(0);
  return { nodes, order };
}

function coulombDerivatives(
  rx: number,
  ry: number,
  rz: number,
  invR: number,
): { t1: Vec3; t2: number[]; t3: number[] } {
  const invR2 = invR * invR;
  const invR3 = invR2 * invR;
  const invR5 = invR3 * invR2;
  const invR7 = invR5 * invR2;
  const rx2 = rx * rx;
  const ry2 = ry * ry;
  const rz2 = rz * rz;
  return {
    t1: [-rx * invR3, -ry * invR3, -rz * invR3],
    t2: [
      3.0 * rx2 * invR5 - invR3,
      3.0 * ry2 * invR5 - invR3,
      3.0 * rz2 * invR5 - invR3,
      3.0 * rx * ry * invR5,
      3.0 * rx * rz * invR5,
      3.0 * ry * rz * invR5,
    ],
    t3: [
      (-15.0 * rx2 * invR7 + 9.0 * invR5) * rx,
      (-15.0 * rx2 * invR7 + 3.0 * invR5) * ry,
      (-15.0 * rx2 * invR7 + 3.0 * invR5) * rz,
      (-15.0 * ry2 * invR7 + 3.0 * invR5) * rx,
      -15.0 * rx * ry * rz * invR7,
      (-15.0 * rz2 * invR7 + 3.0 * invR5) * rx,
      (-15.0 * ry2 * invR7 + 9.0 * invR5) * ry,
      (-15.0 * ry2 * invR7 + 3.0 * invR5) * rz,
      (-15.0 * rz2 * invR7 + 3.0 * invR5) * ry,
      (-15.0 * rz2 * invR7 + 9.0 * invR5) * rz,
    ],
  };
}

function m2lOneWay(
  m: number,
  d: Vec3,
  q: readonly number[],
  t1: Vec3,
  t2: readonly number[],
  t3: readonly number[],
  multipoleOrder: number,
  dipoleSign: number,
): { dl1: Vec3; dl2: number[]; dl3: number[] } {
  const dl1: Vec3 = [m * t1[0], m * t1[1], m * t1[2]];
  if (multipoleOrder === 0) {
    return { dl1, dl2: [0, 0, 0, 0, 0, 0], dl3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
  }
  dl1[0] -= dipoleSign * (d[0] * t2[0]! + d[1] * t2[3]! + d[2] * t2[4]!);
  dl1[1] -= dipoleSign * (d[0] * t2[3]! + d[1] * t2[1]! + d[2] * t2[5]!);
  dl1[2] -= dipoleSign * (d[0] * t2[4]! + d[1] * t2[5]! + d[2] * t2[2]!);
  const dl2 = [m * t2[0]!, m * t2[1]!, m * t2[2]!, m * t2[3]!, m * t2[4]!, m * t2[5]!];
  if (multipoleOrder === 1) {
    return { dl1, dl2, dl3: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
  }
  const inv6 = 1.0 / 6.0;
  dl1[0] +=
    inv6 *
    (q[0]! * t3[0]! +
      q[1]! * t3[3]! +
      q[2]! * t3[5]! +
      2.0 * (q[3]! * t3[1]! + q[4]! * t3[2]! + q[5]! * t3[4]!));
  dl1[1] +=
    inv6 *
    (q[0]! * t3[1]! +
      q[1]! * t3[6]! +
      q[2]! * t3[8]! +
      2.0 * (q[3]! * t3[3]! + q[4]! * t3[4]! + q[5]! * t3[7]!));
  dl1[2] +=
    inv6 *
    (q[0]! * t3[2]! +
      q[1]! * t3[7]! +
      q[2]! * t3[9]! +
      2.0 * (q[3]! * t3[4]! + q[4]! * t3[5]! + q[5]! * t3[8]!));

  dl2[0] = dl2[0]! - dipoleSign * (d[0] * t3[0]! + d[1] * t3[1]! + d[2] * t3[2]!);
  dl2[1] = dl2[1]! - dipoleSign * (d[0] * t3[3]! + d[1] * t3[6]! + d[2] * t3[7]!);
  dl2[2] = dl2[2]! - dipoleSign * (d[0] * t3[5]! + d[1] * t3[8]! + d[2] * t3[9]!);
  dl2[3] = dl2[3]! - dipoleSign * (d[0] * t3[1]! + d[1] * t3[3]! + d[2] * t3[4]!);
  dl2[4] = dl2[4]! - dipoleSign * (d[0] * t3[2]! + d[1] * t3[4]! + d[2] * t3[5]!);
  dl2[5] = dl2[5]! - dipoleSign * (d[0] * t3[4]! + d[1] * t3[7]! + d[2] * t3[8]!);

  const dl3 = t3.map((v) => m * v);
  return { dl1, dl2, dl3 };
}

function cellNetForce(
  m: number,
  d: Vec3,
  q: readonly number[],
  l1: Vec3,
  l2: readonly number[],
  l3: readonly number[],
): Vec3 {
  const inv6 = 1.0 / 6.0;
  return [
    -(
      m * l1[0] +
      l2[0]! * d[0] +
      l2[3]! * d[1] +
      l2[4]! * d[2] +
      inv6 *
        (l3[0]! * q[0]! +
          l3[3]! * q[1]! +
          l3[5]! * q[2]! +
          2.0 * (l3[1]! * q[3]! + l3[2]! * q[4]! + l3[4]! * q[5]!))
    ),
    -(
      m * l1[1] +
      l2[3]! * d[0] +
      l2[1]! * d[1] +
      l2[5]! * d[2] +
      inv6 *
        (l3[1]! * q[0]! +
          l3[6]! * q[1]! +
          l3[8]! * q[2]! +
          2.0 * (l3[3]! * q[3]! + l3[4]! * q[4]! + l3[7]! * q[5]!))
    ),
    -(
      m * l1[2] +
      l2[4]! * d[0] +
      l2[5]! * d[1] +
      l2[2]! * d[2] +
      inv6 *
        (l3[2]! * q[0]! +
          l3[7]! * q[1]! +
          l3[9]! * q[2]! +
          2.0 * (l3[4]! * q[3]! + l3[5]! * q[4]! + l3[8]! * q[5]!))
    ),
  ];
}

export function solveFmm(
  pos: Vec3[],
  charges: number[],
  theta: number,
  multipoleOrder: number,
  leafMax: number,
  opts: FmmSolveOptions = {},
): FmmResult {
  const { nodes, order } = buildOctree(pos, charges, leafMax);
  const forces: Vec3[] = Array.from({ length: pos.length }, () => [0, 0, 0]);
  let m2lPairs = 0;
  let p2pPairs = 0;
  let maxM2lPairAsymmetry = 0.0;
  const dipoleSign = opts.flipDipoleSign ? -1.0 : 1.0;

  const dualWalk = (a: number, b: number): void => {
    const na = nodes[a]!;
    const nb = nodes[b]!;
    if (a === b) {
      if (na.isLeaf) {
        for (let ii = na.start; ii < na.end; ii += 1) {
          const i = order[ii]!;
          const pi = pos[i]!;
          const qi = charges[i]!;
          for (let jj = ii + 1; jj < na.end; jj += 1) {
            const j = order[jj]!;
            const pj = pos[j]!;
            const dx = pi[0] - pj[0];
            const dy = pi[1] - pj[1];
            const dz = pi[2] - pj[2];
            const r2 = dx * dx + dy * dy + dz * dz;
            const s = (qi * charges[j]!) / (r2 * Math.sqrt(r2));
            forces[i]![0] += s * dx;
            forces[i]![1] += s * dy;
            forces[i]![2] += s * dz;
            forces[j]![0] -= s * dx;
            forces[j]![1] -= s * dy;
            forces[j]![2] -= s * dz;
            p2pPairs += 1;
          }
        }
      } else {
        const active = na.children.filter((c): c is number => c !== null);
        for (let i = 0; i < active.length; i += 1) {
          for (let j = i; j < active.length; j += 1) {
            dualWalk(active[i]!, active[j]!);
          }
        }
      }
      return;
    }

    const rx = na.center[0] - nb.center[0];
    const ry = na.center[1] - nb.center[1];
    const rz = na.center[2] - nb.center[2];
    const d2 = rx * rx + ry * ry + rz * rz;
    const rSum = 0.5 * (na.size + nb.size);

    if (theta > 0.0 && rSum * rSum < theta * theta * d2) {
      const invR = 1.0 / Math.sqrt(d2);
      const { t1, t2, t3 } = coulombDerivatives(rx, ry, rz, invR);
      const t1Neg: Vec3 = [-t1[0], -t1[1], -t1[2]];
      const t3Neg = t3.map((v) => -v);

      const aTerm = m2lOneWay(nb.m, nb.d, nb.q, t1, t2, t3, multipoleOrder, dipoleSign);
      const bTerm = m2lOneWay(na.m, na.d, na.q, t1Neg, t2, t3Neg, multipoleOrder, dipoleSign);

      for (let k = 0; k < 3; k += 1) {
        na.l1[k] = na.l1[k]! + aTerm.dl1[k]!;
        nb.l1[k] = nb.l1[k]! + bTerm.dl1[k]!;
      }
      for (let k = 0; k < 6; k += 1) {
        na.l2[k] = na.l2[k]! + aTerm.dl2[k]!;
        nb.l2[k] = nb.l2[k]! + bTerm.dl2[k]!;
      }
      for (let k = 0; k < 10; k += 1) {
        na.l3[k] = na.l3[k]! + aTerm.dl3[k]!;
        nb.l3[k] = nb.l3[k]! + bTerm.dl3[k]!;
      }

      // Symmetric dual-tree MAC + symmetric M2L truncation guarantees F_AB + F_BA = 0 algebraically.
      const fAb = cellNetForce(na.m, na.d, na.q, aTerm.dl1, aTerm.dl2, aTerm.dl3);
      const fBa = cellNetForce(nb.m, nb.d, nb.q, bTerm.dl1, bTerm.dl2, bTerm.dl3);
      const ex = fAb[0] + fBa[0];
      const ey = fAb[1] + fBa[1];
      const ez = fAb[2] + fBa[2];
      const pairAsym = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (pairAsym > maxM2lPairAsymmetry) {
        maxM2lPairAsymmetry = pairAsym;
      }
      m2lPairs += 1;
      return;
    }

    if (na.isLeaf && nb.isLeaf) {
      for (let ii = na.start; ii < na.end; ii += 1) {
        const i = order[ii]!;
        const pi = pos[i]!;
        const qi = charges[i]!;
        for (let jj = nb.start; jj < nb.end; jj += 1) {
          const j = order[jj]!;
          const pj = pos[j]!;
          const dx = pi[0] - pj[0];
          const dy = pi[1] - pj[1];
          const dz = pi[2] - pj[2];
          const r2 = dx * dx + dy * dy + dz * dz;
          const s = (qi * charges[j]!) / (r2 * Math.sqrt(r2));
          forces[i]![0] += s * dx;
          forces[i]![1] += s * dy;
          forces[i]![2] += s * dz;
          forces[j]![0] -= s * dx;
          forces[j]![1] -= s * dy;
          forces[j]![2] -= s * dz;
          p2pPairs += 1;
        }
      }
      return;
    }

    if (!na.isLeaf && (nb.isLeaf || na.size >= nb.size)) {
      for (const ch of na.children) {
        if (ch !== null) dualWalk(ch, b);
      }
    } else {
      for (const ch of nb.children) {
        if (ch !== null) dualWalk(a, ch);
      }
    }
  };

  const l2lAndL2p = (idx: number): void => {
    const node = nodes[idx]!;
    const { l1, l2, l3, center: c } = node;
    if (node.isLeaf) {
      for (let ii = node.start; ii < node.end; ii += 1) {
        const i = order[ii]!;
        const qi = charges[i]!;
        const dx = pos[i]![0] - c[0];
        const dy = pos[i]![1] - c[1];
        const dz = pos[i]![2] - c[2];
        const dxx = 0.5 * dx * dx;
        const dyy = 0.5 * dy * dy;
        const dzz = 0.5 * dz * dz;
        const dxy = dx * dy;
        const dxz = dx * dz;
        const dyz = dy * dz;
        const ex =
          l1[0] +
          l2[0] * dx +
          l2[3] * dy +
          l2[4] * dz +
          l3[0]! * dxx +
          l3[3]! * dyy +
          l3[5]! * dzz +
          l3[1]! * dxy +
          l3[2]! * dxz +
          l3[4]! * dyz;
        const ey =
          l1[1] +
          l2[3] * dx +
          l2[1] * dy +
          l2[5] * dz +
          l3[1]! * dxx +
          l3[6]! * dyy +
          l3[8]! * dzz +
          l3[3]! * dxy +
          l3[4]! * dxz +
          l3[7]! * dyz;
        const ez =
          l1[2] +
          l2[4] * dx +
          l2[5] * dy +
          l2[2] * dz +
          l3[2]! * dxx +
          l3[7]! * dyy +
          l3[9]! * dzz +
          l3[4]! * dxy +
          l3[5]! * dxz +
          l3[8]! * dyz;
        forces[i]![0] += -qi * ex;
        forces[i]![1] += -qi * ey;
        forces[i]![2] += -qi * ez;
      }
      return;
    }
    for (const ch of node.children) {
      if (ch === null) continue;
      const cn = nodes[ch]!;
      const dx = cn.center[0] - c[0];
      const dy = cn.center[1] - c[1];
      const dz = cn.center[2] - c[2];
      const dxx = 0.5 * dx * dx;
      const dyy = 0.5 * dy * dy;
      const dzz = 0.5 * dz * dz;
      const dxy = dx * dy;
      const dxz = dx * dz;
      const dyz = dy * dz;
      cn.l1[0] +=
        l1[0] +
        l2[0] * dx +
        l2[3] * dy +
        l2[4] * dz +
        l3[0]! * dxx +
        l3[3]! * dyy +
        l3[5]! * dzz +
        l3[1]! * dxy +
        l3[2]! * dxz +
        l3[4]! * dyz;
      cn.l1[1] +=
        l1[1] +
        l2[3] * dx +
        l2[1] * dy +
        l2[5] * dz +
        l3[1]! * dxx +
        l3[6]! * dyy +
        l3[8]! * dzz +
        l3[3]! * dxy +
        l3[4]! * dxz +
        l3[7]! * dyz;
      cn.l1[2] +=
        l1[2] +
        l2[4] * dx +
        l2[5] * dy +
        l2[2] * dz +
        l3[2]! * dxx +
        l3[7]! * dyy +
        l3[9]! * dzz +
        l3[4]! * dxy +
        l3[5]! * dxz +
        l3[8]! * dyz;
      cn.l2[0] += l2[0] + l3[0]! * dx + l3[1]! * dy + l3[2]! * dz;
      cn.l2[1] += l2[1] + l3[3]! * dx + l3[6]! * dy + l3[7]! * dz;
      cn.l2[2] += l2[2] + l3[5]! * dx + l3[8]! * dy + l3[9]! * dz;
      cn.l2[3] += l2[3] + l3[1]! * dx + l3[3]! * dy + l3[4]! * dz;
      cn.l2[4] += l2[4] + l3[2]! * dx + l3[4]! * dy + l3[5]! * dz;
      cn.l2[5] += l2[5] + l3[4]! * dx + l3[7]! * dy + l3[8]! * dz;
      for (let s = 0; s < 10; s += 1) {
        cn.l3[s] = cn.l3[s]! + l3[s]!;
      }
      l2lAndL2p(ch);
    }
  };

  if (opts.useAsymmetricBarnesHut) {
    // Classical one-way particle-cell Barnes-Hut (asymmetric MAC breaks Newton's third law)
    for (let i = 0; i < pos.length; i += 1) {
      const pi = pos[i]!;
      const qi = charges[i]!;
      const walkBh = (idx: number): void => {
        const node = nodes[idx]!;
        if (node.isLeaf) {
          for (let jj = node.start; jj < node.end; jj += 1) {
            const j = order[jj]!;
            if (j === i) continue;
            const pj = pos[j]!;
            const dx = pi[0] - pj[0];
            const dy = pi[1] - pj[1];
            const dz = pi[2] - pj[2];
            const r2 = dx * dx + dy * dy + dz * dz;
            const s = (qi * charges[j]!) / (r2 * Math.sqrt(r2));
            forces[i]![0] += s * dx;
            forces[i]![1] += s * dy;
            forces[i]![2] += s * dz;
            p2pPairs += 1;
          }
          return;
        }
        const rx = pi[0] - node.center[0];
        const ry = pi[1] - node.center[1];
        const rz = pi[2] - node.center[2];
        const d2 = rx * rx + ry * ry + rz * rz;
        if (theta > 0.0 && node.size * node.size < theta * theta * d2) {
          const invR = 1.0 / Math.sqrt(d2);
          const { t1, t2, t3 } = coulombDerivatives(rx, ry, rz, invR);
          const term = m2lOneWay(node.m, node.d, node.q, t1, t2, t3, multipoleOrder, dipoleSign);
          forces[i]![0] += -qi * term.dl1[0];
          forces[i]![1] += -qi * term.dl1[1];
          forces[i]![2] += -qi * term.dl1[2];
          m2lPairs += 1;
          return;
        }
        for (const ch of node.children) {
          if (ch !== null) walkBh(ch);
        }
      };
      walkBh(0);
    }
    return { forces, m2lPairs, p2pPairs, treeNodes: nodes.length, maxM2lPairAsymmetry };
  }

  dualWalk(0, 0);
  l2lAndL2p(0);
  return { forces, m2lPairs, p2pPairs, treeNodes: nodes.length, maxM2lPairAsymmetry };
}

export function solveDirectCoulomb(pos: Vec3[], charges: number[]): Vec3[] {
  const n = pos.length;
  const forces: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);
  for (let i = 0; i < n; i += 1) {
    const pi = pos[i]!;
    const qi = charges[i]!;
    for (let j = i + 1; j < n; j += 1) {
      const pj = pos[j]!;
      const dx = pi[0] - pj[0];
      const dy = pi[1] - pj[1];
      const dz = pi[2] - pj[2];
      const r2 = dx * dx + dy * dy + dz * dz;
      const s = (qi * charges[j]!) / (r2 * Math.sqrt(r2));
      forces[i]![0] += s * dx;
      forces[i]![1] += s * dy;
      forces[i]![2] += s * dz;
      forces[j]![0] -= s * dx;
      forces[j]![1] -= s * dy;
      forces[j]![2] -= s * dz;
    }
  }
  return forces;
}

export function relL2ForceErr(approx: Vec3[], exact: Vec3[]): number {
  let num = 0.0;
  let den = 0.0;
  for (let i = 0; i < approx.length; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      const d = approx[i]![k]! - exact[i]![k]!;
      num += d * d;
      den += exact[i]![k]! * exact[i]![k]!;
    }
  }
  return Math.sqrt(num / Math.max(den, 1e-30));
}

export function netForceNorm(forces: Vec3[]): number {
  let sx = 0.0;
  let sy = 0.0;
  let sz = 0.0;
  for (const f of forces) {
    sx += f[0];
    sy += f[1];
    sz += f[2];
  }
  return Math.sqrt(sx * sx + sy * sy + sz * sz);
}

// =================================================================================================
// RUNG 3A: BIT-EXACT INTEGER LIFTING-VERLET PARITY (BigInt i64)
// =================================================================================================

function minImage(d: number, l: number): number {
  let x = d;
  const half = 0.5 * l;
  if (x > half) {
    x -= l * Math.floor((x + half) / l);
  } else if (x < -half) {
    x += l * Math.floor((-x + half) / l);
  }
  return x;
}

export interface LiftingVerletOptions {
  lCells?: number;
  steps?: number;
  damped?: boolean;
  breakAntisymmetry?: boolean;
}

export interface LiftingVerletParityResult {
  nAtoms: number;
  steps: number;
  maxPosReturnErr: bigint;
  maxVelReturnErr: bigint;
  maxMomentumDrift: bigint;
}

export function runIntegerLiftingVerletParity(
  morse: MorseParams,
  opts: LiftingVerletOptions = {},
): LiftingVerletParityResult {
  const lCells = opts.lCells ?? 4;
  const steps = opts.steps ?? 24;
  const basePos = buildFccSupercell(lCells, lCells, lCells, morse.aFcc);
  const n = basePos.length;
  const lSide = lCells * morse.aFcc;
  const dt = 0.1;
  const center: Vec3 = [0.5 * lSide, 0.5 * lSide, 0.5 * lSide];
  const sigma2 = Math.pow(1.15 * morse.rNnFcc, 2);

  const x0: [bigint, bigint, bigint][] = [];
  const v0: [bigint, bigint, bigint][] = [];
  let px = 0n;
  let py = 0n;
  let pz = 0n;
  for (let i = 0; i < n; i += 1) {
    const p = basePos[i]!;
    x0.push([
      BigInt(Math.round(p[0] * INT_POS_SCALE)),
      BigInt(Math.round(p[1] * INT_POS_SCALE)),
      BigInt(Math.round(p[2] * INT_POS_SCALE)),
    ]);
    const dx = minImage(p[0] - center[0], lSide);
    const dy = minImage(p[1] - center[1], lSide);
    const dz = minImage(p[2] - center[2], lSide);
    const r2 = dx * dx + dy * dy + dz * dz;
    const r = Math.max(Math.sqrt(r2), 1e-9);
    const vAmp = 0.24 * Math.exp(-0.5 * r2 / sigma2);
    const vx = BigInt(Math.round(vAmp * (dx / r) * dt * INT_POS_SCALE));
    const vy = BigInt(Math.round(vAmp * (dy / r) * dt * INT_POS_SCALE));
    const vz = BigInt(Math.round(vAmp * (dz / r) * dt * INT_POS_SCALE));
    v0.push([vx, vy, vz]);
    px += vx;
    py += vy;
    pz += vz;
  }
  v0[0]![0] -= px;
  v0[0]![1] -= py;
  v0[0]![2] -= pz;

  const x: [bigint, bigint, bigint][] = x0.map((a) => [a[0], a[1], a[2]]);
  const v: [bigint, bigint, bigint][] = v0.map((a) => [a[0], a[1], a[2]]);
  const rCut2 = morse.rCut * morse.rCut;
  const forceScale = dt * dt * INT_POS_SCALE;
  const invS = 1.0 / INT_POS_SCALE;

  const evalIntForces = (xCur: [bigint, bigint, bigint][]): [bigint, bigint, bigint][] => {
    const pf: Vec3[] = xCur.map((xi) => [Number(xi[0]) * invS, Number(xi[1]) * invS, Number(xi[2]) * invS]);
    const fInt: [bigint, bigint, bigint][] = Array.from({ length: n }, () => [0n, 0n, 0n]);
    for (let i = 0; i < n; i += 1) {
      const pi = pf[i]!;
      for (let j = i + 1; j < n; j += 1) {
        const dx = minImage(pf[j]![0] - pi[0], lSide);
        const dy = minImage(pf[j]![1] - pi[1], lSide);
        const dz = minImage(pf[j]![2] - pi[2], lSide);
        const r2 = dx * dx + dy * dy + dz * dz;
        if (r2 < rCut2 && r2 > 1e-18) {
          const r = Math.sqrt(r2);
          const [, dv] = evalMorseTapered(morse, r);
          const fac = (dv / r) * forceScale;
          const qx = BigInt(Math.round(fac * dx));
          const qy = BigInt(Math.round(fac * dy));
          const qz = BigInt(Math.round(fac * dz));
          fInt[i]![0] += qx;
          fInt[i]![1] += qy;
          fInt[i]![2] += qz;
          if (opts.breakAntisymmetry) {
            fInt[j]![0] += qx;
            fInt[j]![1] += qy;
            fInt[j]![2] += qz;
          } else {
            fInt[j]![0] -= qx;
            fInt[j]![1] -= qy;
            fInt[j]![2] -= qz;
          }
        }
      }
    }
    return fInt;
  };

  let maxMomentumDrift = 0n;
  for (let t = 0; t < steps; t += 1) {
    const fInt = evalIntForces(x);
    let sx = 0n;
    let sy = 0n;
    let sz = 0n;
    for (let i = 0; i < n; i += 1) {
      for (let k = 0; k < 3; k += 1) {
        v[i]![k] = v[i]![k]! + fInt[i]![k]!;
        if (opts.damped) {
          v[i]![k] = v[i]![k]! - (v[i]![k]! / 64n);
        }
        x[i]![k] = x[i]![k]! + v[i]![k]!;
      }
      sx += v[i]![0];
      sy += v[i]![1];
      sz += v[i]![2];
    }
    const absMax = [sx < 0n ? -sx : sx, sy < 0n ? -sy : sy, sz < 0n ? -sz : sz].reduce((a, b) =>
      a > b ? a : b,
    );
    if (absMax > maxMomentumDrift) maxMomentumDrift = absMax;
  }

  for (let t = 0; t < steps; t += 1) {
    for (let i = 0; i < n; i += 1) {
      for (let k = 0; k < 3; k += 1) {
        x[i]![k] = x[i]![k]! - v[i]![k]!;
      }
    }
    const fInt = evalIntForces(x);
    for (let i = 0; i < n; i += 1) {
      for (let k = 0; k < 3; k += 1) {
        v[i]![k] = v[i]![k]! - fInt[i]![k]!;
      }
    }
  }

  let maxPosReturnErr = 0n;
  let maxVelReturnErr = 0n;
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      const dp = x[i]![k]! - x0[i]![k]!;
      const dv = v[i]![k]! - v0[i]![k]!;
      const adp = dp < 0n ? -dp : dp;
      const adv = dv < 0n ? -dv : dv;
      if (adp > maxPosReturnErr) maxPosReturnErr = adp;
      if (adv > maxVelReturnErr) maxVelReturnErr = adv;
    }
  }

  return { nAtoms: n, steps, maxPosReturnErr, maxVelReturnErr, maxMomentumDrift };
}

// =================================================================================================
// RUNG 3B: BORN-HUANG ELASTICITY PARITY (D_4-FCC vs Z^3-SC)
// =================================================================================================

export interface ElasticityParity {
  d4C11: number;
  d4C11Shell1: number;
  d4C11Shell2: number;
  d4C12: number;
  d4C44: number;
  d4ShearTet: number;
  d4ZenerAnisotropy: number;
  d4Cl100: number;
  d4Cl110: number;
  d4Cl111: number;
  d4ClAnisotropy: number;
  d4BornStable: boolean;
  z3ASc: number;
  z3FullRcutC11: number;
  z3FullRcutC12: number;
  z3FullRcutC44: number;
  z3FullRcutBornStable: boolean;
  z3C11: number;
  z3C12: number;
  z3C44: number;
  z3Cl100: number;
  z3Cl110: number;
  z3Cl111: number;
  z3ClAnisotropy: number;
  z3BornStable: boolean;
  elasticIsotropyGain: number;
}

export function computeElasticityD4VsZ3(
  morse: MorseParams,
  opts: { useZ3NeighborsOnly?: boolean } = {},
): ElasticityParity {
  const omega0 = Math.pow(morse.aFcc, 3) / 4.0;
  const rho = 1.0 / omega0;
  const aSc = Math.cbrt(omega0);
  let c11 = 0.0;
  let c11Shell1 = 0.0;
  let c11Shell2 = 0.0;
  let c12 = 0.0;
  let c44 = 0.0;

  if (opts.useZ3NeighborsOnly) {
    const [, dvSc, d2vSc] = evalMorseTapered(morse, aSc);
    const kSc = Math.max(1e-6, d2vSc - dvSc / aSc);
    c11 = (kSc * aSc * aSc) / omega0;
    c11Shell1 = c11;
    c12 = 0.0;
    c44 = 0.0;
  } else {
    const maxCell = Math.ceil(morse.rCut / morse.aFcc) + 1;
    const rCut2 = morse.rCut * morse.rCut;
    const rShell1Cut = 1.15 * morse.rNnFcc;
    for (let ix = -maxCell; ix <= maxCell; ix += 1) {
      for (let iy = -maxCell; iy <= maxCell; iy += 1) {
        for (let iz = -maxCell; iz <= maxCell; iz += 1) {
          for (const b of FCC_BASIS) {
            const rx = (ix + b[0]) * morse.aFcc;
            const ry = (iy + b[1]) * morse.aFcc;
            const rz = (iz + b[2]) * morse.aFcc;
            const r2 = rx * rx + ry * ry + rz * rz;
            if (r2 < 1e-12 || r2 >= rCut2) continue;
            const r = Math.sqrt(r2);
            const [, dv, d2v] = evalMorseTapered(morse, r);
            const coeff = (d2v - dv / r) / r2;
            const dc11 = (0.5 * coeff * rx * rx * rx * rx) / omega0;
            c11 += dc11;
            if (r < rShell1Cut) {
              c11Shell1 += dc11;
            } else {
              c11Shell2 += dc11;
            }
            c12 += (0.5 * coeff * rx * rx * ry * ry) / omega0;
            c44 += (0.5 * coeff * rx * rx * ry * ry) / omega0;
          }
        }
      }
    }
  }

  const d4ShearTet = 0.5 * (c11 - c12);
  const d4ZenerAnisotropy = (2.0 * c44) / Math.max(c11 - c12, 1e-15);
  const d4Cl100 = Math.sqrt(c11 / rho);
  const d4Cl110 = Math.sqrt((c11 + c12 + 2.0 * c44) / (2.0 * rho));
  const d4Cl111 = Math.sqrt((c11 + 2.0 * c12 + 4.0 * c44) / (3.0 * rho));
  const d4Min = Math.min(d4Cl100, d4Cl110, d4Cl111);
  const d4Max = Math.max(d4Cl100, d4Cl110, d4Cl111);
  const d4ClAnisotropy = (d4Max - d4Min) / d4Min;
  const d4BornStable = c11 > 0.0 && c11 - c12 > 0.0 && c44 > 0.0;

  // (1) Full-r_cut equal-density Z^3-SC elastic tensor under the EXACT SAME pair potential & r_cut
  let z3FullRcutC11 = 0.0;
  let z3FullRcutC12 = 0.0;
  let z3FullRcutC44 = 0.0;
  const maxSc = Math.ceil(morse.rCut / aSc) + 1;
  const rCut2 = morse.rCut * morse.rCut;
  for (let ix = -maxSc; ix <= maxSc; ix += 1) {
    for (let iy = -maxSc; iy <= maxSc; iy += 1) {
      for (let iz = -maxSc; iz <= maxSc; iz += 1) {
        const rx = ix * aSc;
        const ry = iy * aSc;
        const rz = iz * aSc;
        const r2 = rx * rx + ry * ry + rz * rz;
        if (r2 < 1e-12 || r2 >= rCut2) continue;
        const r = Math.sqrt(r2);
        const [, dv, d2v] = evalMorseTapered(morse, r);
        const coeff = (d2v - dv / r) / r2;
        z3FullRcutC11 += (0.5 * coeff * rx * rx * rx * rx) / omega0;
        z3FullRcutC12 += (0.5 * coeff * rx * rx * ry * ry) / omega0;
        z3FullRcutC44 += (0.5 * coeff * rx * rx * ry * ry) / omega0;
      }
    }
  }
  const z3FullRcutBornStable =
    z3FullRcutC11 > 0.0 && z3FullRcutC11 - z3FullRcutC12 > 0.0 && z3FullRcutC44 > 0.0;

  // (2) 6-NN graph-stencil Z^3 simple-cubic limit evaluated consistently at aSc
  const [, dvSc, d2vSc] = evalMorseTapered(morse, aSc);
  const kSc = Math.max(1e-6, d2vSc - dvSc / aSc);
  const z3C11 = (kSc * aSc * aSc) / omega0;
  const z3C12 = 0.0;
  const z3C44 = 0.0;
  const z3Cl100 = Math.sqrt(z3C11 / rho);
  const z3Cl110 = Math.sqrt(z3C11 / (2.0 * rho));
  const z3Cl111 = Math.sqrt(z3C11 / (3.0 * rho));
  const z3Min = Math.min(z3Cl100, z3Cl110, z3Cl111);
  const z3Max = Math.max(z3Cl100, z3Cl110, z3Cl111);
  const z3ClAnisotropy = (z3Max - z3Min) / z3Min;
  const z3BornStable = z3C11 > 0.0 && z3C11 - z3C12 > 0.0 && z3C44 > 0.0;

  return {
    d4C11: c11,
    d4C11Shell1: c11Shell1,
    d4C11Shell2: c11Shell2,
    d4C12: c12,
    d4C44: c44,
    d4ShearTet,
    d4ZenerAnisotropy,
    d4Cl100,
    d4Cl110,
    d4Cl111,
    d4ClAnisotropy,
    d4BornStable,
    z3ASc: aSc,
    z3FullRcutC11,
    z3FullRcutC12,
    z3FullRcutC44,
    z3FullRcutBornStable,
    z3C11,
    z3C12,
    z3C44,
    z3Cl100,
    z3Cl110,
    z3Cl111,
    z3ClAnisotropy,
    z3BornStable,
    elasticIsotropyGain: z3ClAnisotropy / Math.max(d4ClAnisotropy, 1e-15),
  };
}

// =================================================================================================
// RUNG 3C: SOLID-TO-LIQUID RDF & LINDEMANN MINI PARITY
// =================================================================================================

export function computeRdfDirect(
  pos: Vec3[],
  lSide: number,
  rMax: number,
  bins: number,
): { centers: number[]; g: number[] } {
  const n = pos.length;
  const dr = rMax / bins;
  const counts = new Float64Array(bins);
  const rMax2 = rMax * rMax;
  for (let i = 0; i < n; i += 1) {
    const pi = pos[i]!;
    for (let j = i + 1; j < n; j += 1) {
      const dx = minImage(pos[j]![0] - pi[0], lSide);
      const dy = minImage(pos[j]![1] - pi[1], lSide);
      const dz = minImage(pos[j]![2] - pi[2], lSide);
      const r2 = dx * dx + dy * dy + dz * dz;
      if (r2 < rMax2 && r2 > 1e-12) {
        const b = Math.min(bins - 1, Math.floor(Math.sqrt(r2) / dr));
        counts[b] = counts[b]! + 2;
      }
    }
  }
  const rho = n / (lSide * lSide * lSide);
  const centers: number[] = [];
  const g: number[] = [];
  for (let b = 0; b < bins; b += 1) {
    const r0 = b * dr;
    const r1 = r0 + dr;
    centers.push(0.5 * (r0 + r1));
    const shellVol = (4.0 / 3.0) * Math.PI * (r1 * r1 * r1 - r0 * r0 * r0);
    g.push(counts[b]! / Math.max(n * rho * shellVol, 1e-18));
  }
  return { centers, g };
}

export function runMiniSolidLiquidParity(
  morse: MorseParams,
  opts: { zeroLiquidExcitation?: boolean } = {},
): {
  lindemannSolid: number;
  lindemannLiquid: number;
  gPeakSolid: number;
  gPeakLiquid: number;
} {
  const lCells = 4;
  const basePos = buildFccSupercell(lCells, lCells, lCells, morse.aFcc);
  const n = basePos.length;
  const lSide = lCells * morse.aFcc;
  const rCut2 = morse.rCut * morse.rCut;
  const dt = 0.08;

  const evalF = (pos: Vec3[]): Vec3[] => {
    const f: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);
    for (let i = 0; i < n; i += 1) {
      const pi = pos[i]!;
      for (let j = i + 1; j < n; j += 1) {
        const dx = minImage(pos[j]![0] - pi[0], lSide);
        const dy = minImage(pos[j]![1] - pi[1], lSide);
        const dz = minImage(pos[j]![2] - pi[2], lSide);
        const r2 = dx * dx + dy * dy + dz * dz;
        if (r2 < rCut2 && r2 > 1e-18) {
          const r = Math.sqrt(r2);
          const [, dv] = evalMorseTapered(morse, r);
          const fac = dv / r;
          f[i]![0] += fac * dx;
          f[i]![1] += fac * dy;
          f[i]![2] += fac * dz;
          f[j]![0] -= fac * dx;
          f[j]![1] -= fac * dy;
          f[j]![2] -= fac * dz;
        }
      }
    }
    return f;
  };

  const runThermal = (vScale: number, steps: number): { pos: Vec3[]; lindemann: number } => {
    const pos: Vec3[] = basePos.map((p) => [p[0], p[1], p[2]]);
    const vel: Vec3[] = Array.from({ length: n }, (_, i) => [
      vScale * Math.sin(1.73 * i + 0.13),
      vScale * Math.cos(2.41 * i + 0.37),
      vScale * Math.sin(3.17 * i + 0.71),
    ]);
    let mx = 0;
    let my = 0;
    let mz = 0;
    for (const v of vel) {
      mx += v[0];
      my += v[1];
      mz += v[2];
    }
    mx /= n;
    my /= n;
    mz /= n;
    for (const v of vel) {
      v[0] -= mx;
      v[1] -= my;
      v[2] -= mz;
    }
    let forces = evalF(pos);
    let accum = 0;
    let count = 0;
    for (let t = 0; t < steps; t += 1) {
      for (let i = 0; i < n; i += 1) {
        for (let k = 0; k < 3; k += 1) {
          vel[i]![k] = vel[i]![k]! + 0.5 * dt * forces[i]![k]!;
          pos[i]![k] = pos[i]![k]! + dt * vel[i]![k]!;
        }
      }
      forces = evalF(pos);
      for (let i = 0; i < n; i += 1) {
        for (let k = 0; k < 3; k += 1) {
          vel[i]![k] = vel[i]![k]! + 0.5 * dt * forces[i]![k]!;
        }
      }
      if (t >= Math.floor(steps / 2)) {
        let msd = 0;
        for (let i = 0; i < n; i += 1) {
          for (let k = 0; k < 3; k += 1) {
            const d = pos[i]![k]! - basePos[i]![k]!;
            msd += d * d;
          }
        }
        accum += Math.sqrt(msd / n) / morse.rNnFcc;
        count += 1;
      }
    }
    return { pos, lindemann: accum / Math.max(count, 1) };
  };

  const solid = runThermal(Math.sqrt(0.04 * morse.dE), 24);
  const liquidScale = opts.zeroLiquidExcitation ? Math.sqrt(0.04 * morse.dE) : Math.sqrt(3.4 * morse.dE);
  const liquid = runThermal(liquidScale, 52);
  const rMax = 2.6 * morse.rNnFcc;
  const gSolid = computeRdfDirect(solid.pos, lSide, rMax, 48).g;
  const gLiquid = computeRdfDirect(liquid.pos, lSide, rMax, 48).g;
  return {
    lindemannSolid: solid.lindemann,
    lindemannLiquid: liquid.lindemann,
    gPeakSolid: Math.max(...gSolid),
    gPeakLiquid: Math.max(...gLiquid),
  };
}

// =================================================================================================
// RUNG 3D: 18-PORT CRANK-NICOLSON BULK TREE + GONZALEZ ENERGY CONSERVATION PARITY
// =================================================================================================

export function crankNicolsonTridiagStep(
  re: Float64Array,
  im: Float64Array,
  hop: number,
  dt: number,
  breakUnitary = false,
): void {
  const n = re.length;
  const a = 0.5 * dt * hop;
  if (breakUnitary) {
    // Non-unitary explicit forward Euler step: ||psi||^2 grows as 1 + O((dt * hop)^2)
    const nextRe = new Float64Array(n);
    const nextIm = new Float64Array(n);
    const b = dt * hop;
    for (let k = 0; k < n; k += 1) {
      let nr = re[k]!;
      let ni = im[k]!;
      if (k > 0) {
        nr += b * im[k - 1]!;
        ni -= b * re[k - 1]!;
      }
      if (k + 1 < n) {
        nr += b * im[k + 1]!;
        ni -= b * re[k + 1]!;
      }
      nextRe[k] = nr;
      nextIm[k] = ni;
    }
    re.set(nextRe);
    im.set(nextIm);
    return;
  }
  const rhsRe = new Float64Array(n);
  const rhsIm = new Float64Array(n);
  const cRe = new Float64Array(n);
  const cIm = new Float64Array(n);
  const dRe = new Float64Array(n);
  const dIm = new Float64Array(n);

  for (let k = 0; k < n; k += 1) {
    let nr = re[k]!;
    let ni = im[k]!;
    if (k > 0) {
      nr += a * im[k - 1]!;
      ni -= a * re[k - 1]!;
    }
    if (k + 1 < n) {
      nr += a * im[k + 1]!;
      ni -= a * re[k + 1]!;
    }
    rhsRe[k] = nr;
    rhsIm[k] = ni;
  }

  cRe[0] = 0.0;
  cIm[0] = a;
  dRe[0] = rhsRe[0]!;
  dIm[0] = rhsIm[0]!;
  for (let k = 1; k < n; k += 1) {
    const dr = 1.0 + a * cIm[k - 1]!;
    const di = -a * cRe[k - 1]!;
    const invDen = 1.0 / (dr * dr + di * di);
    cRe[k] = a * di * invDen;
    cIm[k] = a * dr * invDen;
    const nr = rhsRe[k]! + a * dIm[k - 1]!;
    const ni = rhsIm[k]! - a * dRe[k - 1]!;
    dRe[k] = (nr * dr + ni * di) * invDen;
    dIm[k] = (ni * dr - nr * di) * invDen;
  }

  re[n - 1] = dRe[n - 1]!;
  im[n - 1] = dIm[n - 1]!;
  for (let k = n - 2; k >= 0; k -= 1) {
    re[k] = dRe[k]! - (cRe[k]! * re[k + 1]! - cIm[k]! * im[k + 1]!);
    im[k] = dIm[k]! - (cRe[k]! * im[k + 1]! + cIm[k]! * re[k + 1]!);
  }
}

export function runMiniBulkSinkParity(
  opts: { thetaRot?: number; breakUnitary?: boolean } = {},
): {
  maxEnergyErr: number;
  maxEnergyErrCavity: number;
  absorbedFraction: number;
  coolingVsCavityRatio: number;
  coolingRatio: number;
} {
  const depth = 80;
  const cavityDepth = 8;
  const nChannels = 24;
  const dt = 0.08;
  const hop = 2.36 * Math.sqrt(18.0);
  const thetaRot = opts.thetaRot ?? 0.45;
  const cosT = Math.cos(thetaRot);
  const sinT = Math.sin(thetaRot);

  const vBulk = new Float64Array(nChannels);
  const vCav = new Float64Array(nChannels);
  const vBox = new Float64Array(nChannels);
  for (let i = 0; i < nChannels; i += 1) {
    const val = 0.14 * Math.sin(1.31 * i + 0.27);
    vBulk[i] = val;
    vCav[i] = val;
    vBox[i] = val;
  }
  const treeRe = Array.from({ length: nChannels }, () => new Float64Array(depth));
  const treeIm = Array.from({ length: nChannels }, () => new Float64Array(depth));
  const cavRe = Array.from({ length: nChannels }, () => new Float64Array(cavityDepth));
  const cavIm = Array.from({ length: nChannels }, () => new Float64Array(cavityDepth));

  const keOf = (arr: Float64Array): number => {
    let s = 0;
    for (let i = 0; i < arr.length; i += 1) s += 0.5 * arr[i]! * arr[i]!;
    return s;
  };
  const e0 = keOf(vBulk);
  let maxEnergyErr = 0.0;
  let maxEnergyErrCavity = 0.0;
  let keBulkLate = 0.0;
  let keCavLate = 0.0;
  let keBoxLate = 0.0;
  let lateCount = 0;
  const steps = 60;

  for (let step = 1; step <= steps; step += 1) {
    let eTree = 0.0;
    let eCav = 0.0;
    for (let ch = 0; ch < nChannels; ch += 1) {
      const vb = vBulk[ch]!;
      const tr0 = treeRe[ch]![0]!;
      vBulk[ch] = cosT * vb + sinT * tr0;
      treeRe[ch]![0] = -sinT * vb + cosT * tr0;
      crankNicolsonTridiagStep(treeRe[ch]!, treeIm[ch]!, hop, dt, opts.breakUnitary ?? false);
      for (let d = 0; d < depth; d += 1) {
        const rr = treeRe[ch]![d]!;
        const ri = treeIm[ch]![d]!;
        eTree += 0.5 * (rr * rr + ri * ri);
      }

      const vc = vCav[ch]!;
      const cr0 = cavRe[ch]![0]!;
      vCav[ch] = cosT * vc + sinT * cr0;
      cavRe[ch]![0] = -sinT * vc + cosT * cr0;
      crankNicolsonTridiagStep(cavRe[ch]!, cavIm[ch]!, hop, dt, opts.breakUnitary ?? false);
      for (let d = 0; d < cavityDepth; d += 1) {
        const rr = cavRe[ch]![d]!;
        const ri = cavIm[ch]![d]!;
        eCav += 0.5 * (rr * rr + ri * ri);
      }
    }
    const keB = keOf(vBulk);
    const keC = keOf(vCav);
    const keX = keOf(vBox);
    maxEnergyErr = Math.max(maxEnergyErr, Math.abs(keB + eTree - e0));
    maxEnergyErrCavity = Math.max(maxEnergyErrCavity, Math.abs(keC + eCav - e0));
    if (step >= 45) {
      keBulkLate += keB;
      keCavLate += keC;
      keBoxLate += keX;
      lateCount += 1;
    }
  }
  let finalTree = 0.0;
  for (let ch = 0; ch < nChannels; ch += 1) {
    for (let d = 0; d < depth; d += 1) {
      finalTree += 0.5 * (treeRe[ch]![d]! ** 2 + treeIm[ch]![d]! ** 2);
    }
  }
  return {
    maxEnergyErr,
    maxEnergyErrCavity,
    absorbedFraction: finalTree / Math.max(e0, 1e-12),
    coolingVsCavityRatio: (keCavLate / lateCount) / Math.max(keBulkLate / lateCount, 1e-12),
    coolingRatio: (keBoxLate / lateCount) / Math.max(keBulkLate / lateCount, 1e-12),
  };
}
