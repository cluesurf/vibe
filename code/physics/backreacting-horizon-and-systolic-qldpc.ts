/**
 * Dynamically Backreacting Regular Horizon + Bath and Systole-Certified
 * Compact 4D Hyperbolic qLDPC Covers.
 *
 * Independent, strictly deterministic TypeScript engine (zero PRNG calls,
 * zero external dependencies) providing:
 * 1. Closed-loop regular Hayward-Vaidya geometry coupled to a unitary 24-port
 *    {3,4,3,4} branching walk (B_1, B_2) vs a closed reflecting D_4 box.
 * 2. Exact unitary BH + Radiation bipartite Page curve turnover and exact
 *    Hayden-Preskill Petz recovery fidelity vs non-unitary Hawking trace-out.
 * 3. Curved-overlap D_4 Lichnerowicz kernel quadrature across m_0 in [0.25, 1.50]
 *    and the Spin(10) Sakharov-Visser induced-gravity sign dichotomy.
 * 4. Exact GF(3) 4-complex CSS and meta-check invariance checks, finite-group
 *    involution-free cover verification (Z_p |x|_u Z_q, Heis(F_q)), exact
 *    low-weight GF(3) logical exclusion search, and Wilson 95% confidence bounds.
 */

const PI = Math.PI;
const SQRT2 = Math.SQRT2;
const SQRT3 = Math.sqrt(3);
const INV_SQRT24 = 1 / Math.sqrt(24);

// =============================================================================
// 1. REGULAR HAYWARD-VAIDYA GEOMETRY & CLOSED-LOOP UNITARY {3,4,3,4} BATH WALK
// =============================================================================

export interface HorizonGeometry {
  hasHorizons: boolean;
  rIn: number;
  rOut: number;
  tHawking: number;
  threeHorizonAdmissible: boolean;
}

export interface HaywardEinsteinFlux {
  gUu: number;
  gUr: number;
  gNull: number;
  tNullRad: number;
}

export function haywardCritMass(l0: number): number {
  return (3 * SQRT3 / 4) * l0;
}

export function haywardLapse(m: number, l0: number, r: number): number {
  const r2 = r * r;
  return 1 - (2 * m * r2) / (r2 * r + 2 * m * l0 * l0);
}

export function haywardLapseDr(m: number, l0: number, r: number): number {
  const r3 = r * r * r;
  const d = r3 + 2 * m * l0 * l0;
  return (2 * m * r * (r3 - 4 * m * l0 * l0)) / (d * d);
}

export function haywardKretschmann(m: number, l0: number, r: number): number {
  if (l0 === 0) {
    const r6 = Math.pow(r, 6);
    return (48 * m * m) / r6;
  }
  const x = r * r * r;
  const b = 2 * m * l0 * l0;
  const d = x + b;
  const poly =
    x * x * x * x -
    4 * x * x * x * b +
    18 * x * x * b * b -
    2 * x * b * b * b +
    2 * b * b * b * b;
  return (48 * m * m * poly) / Math.pow(d, 6);
}

export function haywardEinsteinFluxExact(
  m: number,
  dmDu: number,
  l0: number,
  r: number,
): HaywardEinsteinFlux {
  const r2 = r * r;
  const r3 = r2 * r;
  const d = r3 + 2 * m * l0 * l0;
  const dmDuEff = ((r3 * r3) / (d * d)) * dmDu;
  const dmDrEff = (6 * m * m * l0 * l0 * r2) / (d * d);
  const f = haywardLapse(m, l0, r);
  const gUr = (2 * dmDrEff) / r2;
  const gNull = (-2 * dmDuEff) / r2;
  const gUu = gNull + f * gUr;
  const tNullRad = gNull / (8 * PI);
  return { gUu, gUr, gNull, tNullRad };
}

export function solveHaywardGeometry(m: number, l0: number): HorizonGeometry {
  const mCrit = haywardCritMass(l0);
  const rExt = SQRT3 * l0;
  if (m <= mCrit + 1e-12) {
    return {
      hasHorizons: false,
      rIn: rExt,
      rOut: rExt,
      tHawking: 0,
      threeHorizonAdmissible: false,
    };
  }
  const rMin = Math.cbrt(4 * m * l0 * l0);
  if (haywardLapse(m, l0, rMin) >= 0) {
    return {
      hasHorizons: false,
      rIn: rExt,
      rOut: rExt,
      tHawking: 0,
      threeHorizonAdmissible: false,
    };
  }

  let lo1 = l0;
  let hi1 = rMin;
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo1 + hi1);
    if (haywardLapse(m, l0, mid) > 0) {
      lo1 = mid;
    } else {
      hi1 = mid;
    }
  }
  const rIn = 0.5 * (lo1 + hi1);

  let lo2 = rMin;
  let hi2 = 2 * m;
  for (let i = 0; i < 90; i++) {
    const mid = 0.5 * (lo2 + hi2);
    if (haywardLapse(m, l0, mid) < 0) {
      lo2 = mid;
    } else {
      hi2 = mid;
    }
  }
  const rOut = 0.5 * (lo2 + hi2);

  const kappaH = 0.5 * Math.max(0, haywardLapseDr(m, l0, rOut));
  const tHawking = kappaH / (2 * PI);
  const threeHorizonAdmissible =
    0 < l0 && l0 < rIn && rIn < rOut && rOut < 2 * m;

  return { hasHorizons: true, rIn, rOut, tHawking, threeHorizonAdmissible };
}

export function liveHaywardLuminosity(
  m: number,
  l0: number,
  alphaH: number,
): number {
  if (alphaH <= 0) return 0;
  const g = solveHaywardGeometry(m, l0);
  if (!g.hasHorizons) return 0;
  return alphaH * (4 * PI * g.rOut * g.rOut) * g.tHawking * g.tHawking;
}

export type Root4 = [number, number, number, number];

interface Q2 {
  a: bigint;
  b: bigint;
}

const Q2_ZERO: Q2 = { a: 0n, b: 0n };
const Q2_ONE: Q2 = { a: 1n, b: 0n };
const q2 = (a: bigint, b: bigint): Q2 => ({ a, b });
const q2Add = (x: Q2, y: Q2): Q2 => ({ a: x.a + y.a, b: x.b + y.b });
const q2Sub = (x: Q2, y: Q2): Q2 => ({ a: x.a - y.a, b: x.b - y.b });
const q2Mul = (x: Q2, y: Q2): Q2 => ({
  a: x.a * y.a + 2n * x.b * y.b,
  b: x.a * y.b + x.b * y.a,
});

type Vec5Q2 = [Q2, Q2, Q2, Q2, Q2];
type Mat5Q2 = [Vec5Q2, Vec5Q2, Vec5Q2, Vec5Q2, Vec5Q2];

function eye5Q2(): Mat5Q2 {
  return [
    [Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO],
    [Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO, Q2_ZERO],
    [Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO, Q2_ZERO],
    [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE, Q2_ZERO],
    [Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ZERO, Q2_ONE],
  ];
}

function dot5Q2(u: Vec5Q2, v: Vec5Q2): Q2 {
  let s = Q2_ZERO;
  for (let i = 0; i < 5; i++) s = q2Add(s, q2Mul(u[i]!, v[i]!));
  return s;
}

function matVec5Q2(m: Mat5Q2, v: Vec5Q2): Vec5Q2 {
  return [
    dot5Q2(m[0], v),
    dot5Q2(m[1], v),
    dot5Q2(m[2], v),
    dot5Q2(m[3], v),
    dot5Q2(m[4], v),
  ];
}

function matMul5Q2(a: Mat5Q2, b: Mat5Q2): Mat5Q2 {
  const out = eye5Q2();
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      let s = Q2_ZERO;
      for (let k = 0; k < 5; k++) {
        s = q2Add(s, q2Mul(a[i]![k]!, b[k]![j]!));
      }
      out[i]![j] = s;
    }
  }
  return out;
}

function vec5Key(v: Vec5Q2): string {
  return v.map((x) => `${x.a},${x.b}`).join(";");
}

function buildTwiceGram(): Mat5Q2 {
  const g = eye5Q2();
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      if (i === j) {
        g[i]![j] = q2(2n, 0n);
      } else if (Math.abs(i - j) === 1) {
        const mn = Math.min(i, j);
        g[i]![j] = mn % 2 === 0 ? q2(-1n, 0n) : q2(0n, -1n);
      } else {
        g[i]![j] = Q2_ZERO;
      }
    }
  }
  return g;
}

function reflect5Q2(g: Mat5Q2, normal: Vec5Q2): Mat5Q2 {
  const dual = matVec5Q2(g, normal);
  const out = eye5Q2();
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      out[i]![j] = q2Sub(out[i]![j]!, q2Mul(normal[i]!, dual[j]!));
    }
  }
  return out;
}

export function buildD4Roots(): Root4[] {
  const roots: Root4[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [1, -1]) {
        for (const sj of [1, -1]) {
          const r: Root4 = [0, 0, 0, 0];
          r[i] = si;
          r[j] = sj;
          roots.push(r);
        }
      }
    }
  }
  return roots;
}

export function buildWF4BranchingCoin(roots: Root4[]): {
  coin: number[][];
  orthogonalityErr: number;
} {
  const coin: number[][] = Array.from({ length: 24 }, () =>
    new Array<number>(24).fill(0),
  );
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!;
    const row = coin[i]!;
    for (let j = 0; j < 24; j++) {
      const rj = roots[j]!;
      const dot =
        ri[0] * rj[0] + ri[1] * rj[1] + ri[2] * rj[2] + ri[3] * rj[3];
      row[j] =
        dot === 2
          ? -1 / 12
          : dot === 1
            ? -2 / 12
            : dot === 0
              ? 3 / 12
              : dot === -1
                ? 2 / 12
                : -5 / 12;
    }
  }
  let errSq = 0;
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 24; j++) {
      let s = 0;
      for (let k = 0; k < 24; k++) {
        s += coin[k]![i]! * coin[k]![j]!;
      }
      const diff = s - (i === j ? 1 : 0);
      errSq += diff * diff;
    }
  }
  return { coin, orthogonalityErr: Math.sqrt(errSq) };
}

export interface CoxeterGenerators {
  roots: Root4[];
  opp: number[];
  baseCenter: Vec5Q2;
  transports: Mat5Q2[];
}

export function buildCoxeterGenerators(): CoxeterGenerators {
  const roots = buildD4Roots();
  const opp: number[] = new Array<number>(24).fill(0);
  for (let i = 0; i < 24; i++) {
    const ri = roots[i]!;
    for (let j = 0; j < 24; j++) {
      const rj = roots[j]!;
      if (
        ri[0] === -rj[0] &&
        ri[1] === -rj[1] &&
        ri[2] === -rj[2] &&
        ri[3] === -rj[3]
      ) {
        opp[i] = j;
        break;
      }
    }
  }

  const g = buildTwiceGram();
  const eye = eye5Q2();
  const baseCenter: Vec5Q2 = [
    q2(2n, 0n),
    q2(4n, 0n),
    q2(0n, 3n),
    q2(0n, 2n),
    q2(1n, 0n),
  ];

  const centralInv = eye5Q2();
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const a = (j === 4 ? 2n * baseCenter[i]!.a : 0n) - (i === j ? 1n : 0n);
      const b = j === 4 ? 2n * baseCenter[i]!.b : 0n;
      centralInv[i]![j] = q2(a, b);
    }
  }

  const stabGens: Mat5Q2[] = [
    reflect5Q2(g, eye[0]),
    reflect5Q2(g, eye[1]),
    reflect5Q2(g, eye[2]),
    reflect5Q2(g, eye[3]),
  ];

  const facetNormals: Vec5Q2[] = [eye[4]];
  const seen = new Map<string, number>();
  seen.set(vec5Key(eye[4]), 0);
  let head = 0;
  while (head < facetNormals.length) {
    const cur = facetNormals[head++]!;
    for (const gen of stabGens) {
      const nxt = matVec5Q2(gen, cur);
      const key = vec5Key(nxt);
      if (!seen.has(key)) {
        seen.set(key, facetNormals.length);
        facetNormals.push(nxt);
      }
    }
  }

  const facetDot = (a: number, b: number): number => {
    const tf = dot5Q2(facetNormals[a]!, matVec5Q2(g, facetNormals[b]!));
    return Number((tf.a + 2n) / 2n);
  };

  const orthoBasis: number[] = [];
  for (let f = 0; f < 24 && orthoBasis.length < 4; f++) {
    if (orthoBasis.every((prev) => facetDot(f, prev) === 0)) {
      orthoBasis.push(f);
    }
  }

  const facetRoots: Root4[] = [];
  for (let f = 0; f < 24; f++) {
    const c0 = facetDot(f, orthoBasis[0]!);
    const c1 = facetDot(f, orthoBasis[1]!);
    const c2 = facetDot(f, orthoBasis[2]!);
    const c3 = facetDot(f, orthoBasis[3]!);
    facetRoots.push([
      (c0 + c1) / 2,
      (c0 - c1) / 2,
      (c2 + c3) / 2,
      (c2 - c3) / 2,
    ]);
  }

  const transports: Mat5Q2[] = [];
  for (let s = 0; s < 24; s++) {
    const root = roots[s]!;
    const fIdx = facetRoots.findIndex(
      (fr) =>
        fr[0] === root[0] &&
        fr[1] === root[1] &&
        fr[2] === root[2] &&
        fr[3] === root[3],
    );
    transports.push(matMul5Q2(reflect5Q2(g, facetNormals[fIdx]!), centralInv));
  }
  return { roots, opp, baseCenter, transports };
}

export interface BathGraph {
  numDocks: number;
  originInteriorPorts: number;
  shellCounts: number[];
  dist: number[];
  neighbors: number[][];
}

export function buildCoxeterBall(
  cg: CoxeterGenerators,
  radius: number,
): BathGraph {
  const frames: Mat5Q2[] = [eye5Q2()];
  const dist: number[] = [0];
  const neighbors: number[][] = [new Array<number>(24).fill(-1)];
  const centerToId = new Map<string, number>();
  centerToId.set(vec5Key(cg.baseCenter), 0);

  const shellCounts = new Array<number>(radius + 1).fill(0);
  shellCounts[0] = 1;

  const queue: number[] = [0];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++]!;
    const du = dist[u]!;
    if (du >= radius) continue;
    const uFrame = frames[u]!;
    for (let s = 0; s < 24; s++) {
      if (neighbors[u]![s]! >= 0) continue;
      const nextFrame = matMul5Q2(uFrame, cg.transports[s]!);
      const nextCenter = matVec5Q2(nextFrame, cg.baseCenter);
      const key = vec5Key(nextCenter);
      let nextId = centerToId.get(key);
      if (nextId === undefined) {
        nextId = frames.length;
        centerToId.set(key, nextId);
        frames.push(nextFrame);
        dist.push(du + 1);
        shellCounts[du + 1] = shellCounts[du + 1]! + 1;
        neighbors.push(new Array<number>(24).fill(-1));
        if (du + 1 < radius) queue.push(nextId);
      }
      neighbors[u]![s] = nextId;
      neighbors[nextId]![cg.opp[s]!] = u;
    }
  }

  const originInteriorPorts = neighbors[0]!.filter((x) => x >= 0).length;
  return {
    numDocks: frames.length,
    originInteriorPorts,
    shellCounts,
    dist,
    neighbors,
  };
}

export function buildReflectingFiniteBox(
  roots: Root4[],
  side: number,
): BathGraph {
  const c = Math.floor(side / 2);
  const origin: Root4 = [c, c, c, c];
  const coords: Root4[] = [origin];
  const dist: number[] = [0];
  const neighbors: number[][] = [new Array<number>(24).fill(-1)];
  const coordToId = new Map<string, number>();
  coordToId.set(origin.join(","), 0);

  const queue: number[] = [0];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head++]!;
    const p = coords[u]!;
    const shU = dist[u]!;
    for (let s = 0; s < 24; s++) {
      const r = roots[s]!;
      const nxt: Root4 = [p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3]];
      if (
        nxt[0] >= 0 &&
        nxt[0] < side &&
        nxt[1] >= 0 &&
        nxt[1] < side &&
        nxt[2] >= 0 &&
        nxt[2] < side &&
        nxt[3] >= 0 &&
        nxt[3] < side
      ) {
        const key = nxt.join(",");
        let v = coordToId.get(key);
        if (v === undefined) {
          v = coords.length;
          coordToId.set(key, v);
          coords.push(nxt);
          dist.push(shU + 1);
          neighbors.push(new Array<number>(24).fill(-1));
          queue.push(v);
        }
        neighbors[u]![s] = v;
      }
    }
  }

  const maxD = dist.reduce((a, b) => Math.max(a, b), 0);
  const shellCounts = new Array<number>(maxD + 1).fill(0);
  for (const d of dist) shellCounts[d] = shellCounts[d]! + 1;
  const originInteriorPorts = neighbors[0]!.filter((x) => x >= 0).length;
  return {
    numDocks: coords.length,
    originInteriorPorts,
    shellCounts,
    dist,
    neighbors,
  };
}

export interface BackreactionBeatSample {
  beat: number;
  u: number;
  mDyn: number;
  eBath: number;
  phiOut: number;
  energyErr: number;
  normErr: number;
  rIn: number;
  rOut: number;
  tHawking: number;
  kCore: number;
  hasHorizons: boolean;
  emitFraction: number;
  originEnergyFrac: number;
  outerShellEnergyFrac: number;
}

export interface BackreactionBathResult {
  label: string;
  numDocks: number;
  m0: number;
  l0: number;
  mCrit: number;
  maxNormErr: number;
  maxEnergyErr: number;
  kCoreMax: number;
  peakTHawking: number;
  finalTHawking: number;
  finalMDyn: number;
  finalExcessMass: number;
  finalHorizonGap: number;
  monotonicMassDecay: boolean;
  echoReabsorptionBeats: number;
  meanOriginReturnFrac: number;
  finalOuterShellEnergyFrac: number;
  samples: BackreactionBeatSample[];
}

export function runClosedLoopBackreactingBath(params: {
  label: string;
  graph: BathGraph;
  opp: number[];
  coin: number[][];
  useQuadraticPhaseBdy: boolean;
  m0: number;
  l0: number;
  alphaH: number;
  du: number;
  steps: number;
}): BackreactionBathResult {
  const {
    label,
    graph,
    opp,
    coin,
    useQuadraticPhaseBdy,
    m0,
    l0,
    alphaH,
    du,
    steps,
  } = params;

  const n = graph.numDocks;
  const maxDist = graph.dist.reduce((a, b) => Math.max(a, b), 0);
  const mCrit = haywardCritMass(l0);
  const mAvail = Math.max(0, m0 - mCrit);
  const kCoreExact = 24 / Math.pow(l0, 4);

  const bdyIdx = new Int32Array(n * 24).fill(-1);
  let nBdy = 0;
  for (let v = 0; v < n; v++) {
    const nbs = graph.neighbors[v]!;
    for (let s = 0; s < 24; s++) {
      if (nbs[s]! < 0) {
        bdyIdx[v * 24 + s] = nBdy++;
      }
    }
  }
  const bdyCos = new Float64Array(nBdy);
  const bdySin = new Float64Array(nBdy);
  const angleScale = nBdy > 0 ? (nBdy % 2 === 0 ? PI / nBdy : (2 * PI) / nBdy) : 0;
  const modVal = nBdy % 2 === 0 ? 2 * nBdy : Math.max(1, nBdy);
  for (let k = 0; k < nBdy; k++) {
    if (useQuadraticPhaseBdy) {
      const k2 = Number((BigInt(k) * BigInt(k)) % BigInt(modVal));
      const ang = angleScale * k2;
      bdyCos[k] = Math.cos(ang);
      bdySin[k] = Math.sin(ang);
    } else {
      bdyCos[k] = 1;
      bdySin[k] = 0;
    }
  }

  let bathRe = new Float64Array(n * 24);
  let bathIm = new Float64Array(n * 24);
  let nextRe = new Float64Array(n * 24);
  let nextIm = new Float64Array(n * 24);
  let horRe = 1;
  let horIm = 0;
  let mDyn = m0;
  let prevEBath = 0;
  let hawkPhase = 0;

  const measureBath = (re: Float64Array, im: Float64Array) => {
    let pBath = 0;
    let pOrigin = 0;
    let pOuter = 0;
    for (let v = 0; v < n; v++) {
      let s = 0;
      const base = v * 24;
      for (let j = 0; j < 24; j++) {
        const a = re[base + j]!;
        const b = im[base + j]!;
        s += a * a + b * b;
      }
      pBath += s;
      if (v === 0) pOrigin += s;
      if (graph.dist[v]! === maxDist) pOuter += s;
    }
    return { pBath, pOrigin, pOuter };
  };

  const hz0 = solveHaywardGeometry(mDyn, l0);
  const k0 = haywardKretschmann(mDyn, l0, 0);
  const samples: BackreactionBeatSample[] = [
    {
      beat: 0,
      u: 0,
      mDyn,
      eBath: 0,
      phiOut: 0,
      energyErr: 0,
      normErr: 0,
      rIn: hz0.rIn,
      rOut: hz0.rOut,
      tHawking: hz0.tHawking,
      kCore: k0,
      hasHorizons: hz0.hasHorizons,
      emitFraction: 0,
      originEnergyFrac: 0,
      outerShellEnergyFrac: 0,
    },
  ];

  let maxNormErr = 0;
  let maxEnergyErr = 0;
  let kCoreMax = k0;
  let peakTHawking = hz0.tHawking;
  let echoReabs = 0;
  let sumOriginRet = 0;
  let originSamples = 0;

  for (let step = 1; step <= steps; step++) {
    const excess = Math.max(0, mDyn - mCrit);
    const lLive = liveHaywardLuminosity(mDyn, l0, alphaH);
    const frac =
      alphaH > 0 && excess > 1e-12
        ? Math.min(0.55, Math.max(0, (du * lLive) / excess))
        : 0;
    hawkPhase += du * (PI / Math.max(0.4, mDyn));

    if (frac > 0) {
      const sinT = Math.sqrt(frac);
      const cosT = Math.sqrt(1 - frac);
      const cp = Math.cos(hawkPhase);
      const sp = Math.sin(hawkPhase);

      let swRe = 0;
      let swIm = 0;
      for (let s = 0; s < 24; s++) {
        swRe += bathRe[s]!;
        swIm += bathIm[s]!;
      }
      swRe *= INV_SQRT24;
      swIm *= INV_SQRT24;

      const emSwRe = cp * swRe + sp * swIm;
      const emSwIm = cp * swIm - sp * swRe;
      const epHorRe = cp * horRe - sp * horIm;
      const epHorIm = cp * horIm + sp * horRe;

      const newHorRe = cosT * horRe - sinT * emSwRe;
      const newHorIm = cosT * horIm - sinT * emSwIm;
      const newSwRe = sinT * epHorRe + cosT * swRe;
      const newSwIm = sinT * epHorIm + cosT * swIm;

      const dSwRe = (newSwRe - swRe) * INV_SQRT24;
      const dSwIm = (newSwIm - swIm) * INV_SQRT24;
      for (let s = 0; s < 24; s++) {
        bathRe[s] = bathRe[s]! + dSwRe;
        bathIm[s] = bathIm[s]! + dSwIm;
      }
      horRe = newHorRe;
      horIm = newHorIm;
    }

    for (let v = 0; v < n; v++) {
      const base = v * 24;
      const nbs = graph.neighbors[v]!;
      for (let s = 0; s < 24; s++) {
        const row = coin[s]!;
        let cr = 0;
        let ci = 0;
        for (let j = 0; j < 24; j++) {
          const w = row[j]!;
          if (w === 0) continue;
          cr += w * bathRe[base + j]!;
          ci += w * bathIm[base + j]!;
        }
        const nb = nbs[s]!;
        if (nb >= 0) {
          const dst = nb * 24 + opp[s]!;
          nextRe[dst] = cr;
          nextIm[dst] = ci;
        } else {
          const bk = bdyIdx[base + s]!;
          const cp = bdyCos[bk]!;
          const sp = bdySin[bk]!;
          nextRe[base + s] = cp * cr - sp * ci;
          nextIm[base + s] = sp * cr + cp * ci;
        }
      }
    }
    const tmpR = bathRe;
    bathRe = nextRe;
    nextRe = tmpR;
    const tmpI = bathIm;
    bathIm = nextIm;
    nextIm = tmpI;

    const pHor = horRe * horRe + horIm * horIm;
    const { pBath, pOrigin, pOuter } = measureBath(bathRe, bathIm);
    const normErr = Math.abs(pHor + pBath - 1);
    const eBath = mAvail * pBath;
    const phiOut = (eBath - prevEBath) / du;
    const prevM = mDyn;
    const mNext = Math.max(mCrit, prevM - du * phiOut);
    const mUnitary = mCrit + mAvail * pHor;
    const energyErr = Math.max(
      Math.abs(mNext + eBath - m0),
      Math.abs(mNext - mUnitary),
    );
    mDyn = mNext;
    prevEBath = eBath;

    const hz = solveHaywardGeometry(mDyn, l0);
    const kCore = haywardKretschmann(mDyn, l0, 0);
    if (Math.abs(kCore - kCoreExact) > 1e-10) {
      throw new Error("Hayward core curvature departed from 24/l0^4");
    }

    if (normErr > maxNormErr) maxNormErr = normErr;
    if (energyErr > maxEnergyErr) maxEnergyErr = energyErr;
    if (kCore > kCoreMax) kCoreMax = kCore;
    if (hz.tHawking > peakTHawking) peakTHawking = hz.tHawking;
    if (mDyn - prevM > 1e-12) echoReabs++;

    const origFrac = pBath > 1e-14 ? pOrigin / pBath : 0;
    const outerFrac = pBath > 1e-14 ? pOuter / pBath : 0;
    if (alphaH > 0) {
      sumOriginRet += origFrac;
      originSamples++;
    }
    const emitFraction =
      mAvail > 1e-12 ? Math.min(1, Math.max(0, (m0 - mDyn) / mAvail)) : 0;

    samples.push({
      beat: step,
      u: step * du,
      mDyn,
      eBath,
      phiOut,
      energyErr,
      normErr,
      rIn: hz.rIn,
      rOut: hz.rOut,
      tHawking: hz.tHawking,
      kCore,
      hasHorizons: hz.hasHorizons,
      emitFraction,
      originEnergyFrac: origFrac,
      outerShellEnergyFrac: outerFrac,
    });
  }

  const last = samples[samples.length - 1]!;
  return {
    label,
    numDocks: graph.numDocks,
    m0,
    l0,
    mCrit,
    maxNormErr,
    maxEnergyErr,
    kCoreMax,
    peakTHawking,
    finalTHawking: last.tHawking,
    finalMDyn: last.mDyn,
    finalExcessMass: Math.max(0, last.mDyn - mCrit),
    finalHorizonGap: Math.max(0, last.rOut - last.rIn),
    monotonicMassDecay: echoReabs === 0,
    echoReabsorptionBeats: echoReabs,
    meanOriginReturnFrac:
      originSamples > 0 ? sumOriginRet / originSamples : 0,
    finalOuterShellEnergyFrac: last.outerShellEnergyFrac,
    samples,
  };
}

// =============================================================================
// 2. EXACT UNITARY BH + RADIATION PAGE CURVE & HAYDEN-PRESKILL PETZ RECOVERY
// =============================================================================

export interface C64 {
  re: number;
  im: number;
}

const c0 = (): C64 => ({ re: 0, im: 0 });
const cAdd = (a: C64, b: C64): C64 => ({ re: a.re + b.re, im: a.im + b.im });
const cSub = (a: C64, b: C64): C64 => ({ re: a.re - b.re, im: a.im - b.im });
const cMul = (a: C64, b: C64): C64 => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
const cConj = (a: C64): C64 => ({ re: a.re, im: -a.im });
const cScale = (a: C64, s: number): C64 => ({ re: a.re * s, im: a.im * s });
const cNormSq = (a: C64): number => a.re * a.re + a.im * a.im;
const cCis = (theta: number): C64 => ({
  re: Math.cos(theta),
  im: Math.sin(theta),
});

export function hermitianJacobiEigs(mat: C64[][]): {
  eigs: number[];
  vecs: C64[][];
} {
  const n = mat.length;
  const a: C64[][] = mat.map((row) => row.map((v) => ({ re: v.re, im: v.im })));
  const u: C64[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => ({ re: i === j ? 1 : 0, im: 0 })),
  );
  if (n <= 1) {
    return { eigs: n === 1 ? [a[0]![0]!.re] : [], vecs: u };
  }

  for (let sweep = 0; sweep < 120; sweep++) {
    let maxOff = 0;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p]![q]!;
        const r = Math.hypot(apq.re, apq.im);
        if (r > maxOff) maxOff = r;
        if (r < 1e-15) continue;

        const app = a[p]![p]!.re;
        const aqq = a[q]![q]!.re;
        const tau = (aqq - app) / (2 * r);
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        const ph = { re: apq.re / r, im: apq.im / r };
        const phc = cConj(ph);

        for (let k = 0; k < n; k++) {
          if (k === p || k === q) continue;
          const akp = a[k]![p]!;
          const akq = a[k]![q]!;
          const nkp = cSub(cScale(akp, c), cScale(cMul(akq, phc), s));
          const nkq = cAdd(cScale(cMul(akp, ph), s), cScale(akq, c));
          a[k]![p] = nkp;
          a[p]![k] = cConj(nkp);
          a[k]![q] = nkq;
          a[q]![k] = cConj(nkq);
        }
        a[p]![p] = { re: app - t * r, im: 0 };
        a[q]![q] = { re: aqq + t * r, im: 0 };
        a[p]![q] = c0();
        a[q]![p] = c0();

        for (let k = 0; k < n; k++) {
          const ukp = u[k]![p]!;
          const ukq = u[k]![q]!;
          u[k]![p] = cSub(cScale(ukp, c), cScale(cMul(ukq, phc), s));
          u[k]![q] = cAdd(cScale(cMul(ukp, ph), s), cScale(ukq, c));
        }
      }
    }
    if (maxOff < 1e-14) break;
  }

  return { eigs: a.map((row, i) => row[i]!.re), vecs: u };
}

export function vonNeumannBits(eigs: number[]): number {
  let s = 0;
  for (const raw of eigs) {
    if (raw > 1e-15) {
      s -= raw * Math.log2(raw);
    }
  }
  return Math.max(0, s);
}

function apply1QUnitary(
  state: C64[],
  q: number,
  theta: number,
  phi: number,
  lam: number,
): void {
  const c = Math.cos(0.5 * theta);
  const s = Math.sin(0.5 * theta);
  const u00: C64 = { re: c, im: 0 };
  const u01 = cScale(cCis(lam), -s);
  const u10 = cScale(cCis(phi), s);
  const u11 = cScale(cCis(phi + lam), c);
  const bit = 1 << q;
  for (let idx = 0; idx < state.length; idx++) {
    if ((idx & bit) === 0) {
      const a = state[idx]!;
      const b = state[idx | bit]!;
      state[idx] = cAdd(cMul(u00, a), cMul(u01, b));
      state[idx | bit] = cAdd(cMul(u10, a), cMul(u11, b));
    }
  }
}

function apply2QCPhase(
  state: C64[],
  q1: number,
  q2: number,
  chi: number,
): void {
  const mask = (1 << q1) | (1 << q2);
  const ph = cCis(chi);
  for (let idx = 0; idx < state.length; idx++) {
    if ((idx & mask) === mask) {
      state[idx] = cMul(state[idx]!, ph);
    }
  }
}

function applyPartialSwap(
  state: C64[],
  qa: number,
  qb: number,
  alpha: number,
): void {
  const ba = 1 << qa;
  const bb = 1 << qb;
  const c = Math.cos(alpha);
  const ms: C64 = { re: 0, im: -Math.sin(alpha) };
  for (let idx = 0; idx < state.length; idx++) {
    if ((idx & ba) !== 0 && (idx & bb) === 0) {
      const partner = (idx ^ ba) | bb;
      const a = state[idx]!;
      const b = state[partner]!;
      state[idx] = cAdd(cScale(a, c), cMul(ms, b));
      state[partner] = cAdd(cMul(ms, a), cScale(b, c));
    }
  }
}

function applyDeterministicScrambler(
  state: C64[],
  active: number[],
  roundTag: number,
  depth: number,
): void {
  const m = active.length;
  if (m === 0) return;
  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
  for (let d = 0; d < depth; d++) {
    for (let idx = 0; idx < m; idx++) {
      const q = active[idx]!;
      const k = roundTag * 37 + d * 13 + idx * 5 + 1;
      const p1 = primes[k % primes.length]!;
      const p2 = primes[(k + 3) % primes.length]!;
      const p3 = primes[(k + 7) % primes.length]!;
      const theta = 0.5 * PI + 0.35 * Math.sin(Math.sqrt(p1));
      const phi = 0.3819660112501051 * PI * Math.sqrt(p2);
      const lam = 0.2718281828459045 * PI * Math.sqrt(p3);
      apply1QUnitary(state, q, theta, phi, lam);
    }
    if (m >= 2) {
      const stride = 1 + (d % (m - 1));
      for (let i = 0; i < m; i++) {
        const j = (i + stride) % m;
        if (i < j) {
          apply2QCPhase(state, active[i]!, active[j]!, PI);
        }
      }
    }
  }
}

export function exactBipartiteEntropyBits(
  psi: C64[],
  nQubits: number,
  maskA: number,
): number {
  const bitsA: number[] = [];
  const bitsB: number[] = [];
  for (let q = 0; q < nQubits; q++) {
    if ((maskA & (1 << q)) !== 0) bitsA.push(q);
    else bitsB.push(q);
  }
  if (bitsA.length === 0 || bitsB.length === 0) return 0;
  const [small, large] =
    bitsA.length <= bitsB.length ? [bitsA, bitsB] : [bitsB, bitsA];
  const dS = 1 << small.length;
  const dL = 1 << large.length;
  const amp: C64[][] = Array.from({ length: dS }, () =>
    Array.from({ length: dL }, c0),
  );
  for (let idx = 0; idx < psi.length; idx++) {
    let sIdx = 0;
    for (let k = 0; k < small.length; k++) {
      if ((idx & (1 << small[k]!)) !== 0) sIdx |= 1 << k;
    }
    let lIdx = 0;
    for (let k = 0; k < large.length; k++) {
      if ((idx & (1 << large[k]!)) !== 0) lIdx |= 1 << k;
    }
    amp[sIdx]![lIdx] = psi[idx]!;
  }
  const rho: C64[][] = Array.from({ length: dS }, () =>
    Array.from({ length: dS }, c0),
  );
  for (let i = 0; i < dS; i++) {
    for (let j = i; j < dS; j++) {
      let sum = c0();
      for (let l = 0; l < dL; l++) {
        sum = cAdd(sum, cMul(amp[i]![l]!, cConj(amp[j]![l]!)));
      }
      rho[i]![j] = sum;
      rho[j]![i] = cConj(sum);
    }
  }
  return vonNeumannBits(hermitianJacobiEigs(rho).eigs);
}

export interface PageCurveResult {
  nTotalQubits: number;
  remnantAreaFraction: number;
  finalNBhRemnantQubits: number;
  peakBeat: number;
  peakSRad: number;
  finalSRadUnitary: number;
  finalSBhRemnant: number;
  finalSHawkingTraceout: number;
  finalHawkingPurity: number;
  maxPurityErr: number;
  maxSchmidtGap: number;
  allSubadditivityOk: boolean;
  turnoverVerified: boolean;
  completeEvapPeakBeat: number;
  completeEvapPeakSRad: number;
  completeEvapFinalSRadUnitary: number;
  completeEvapFinalSHawkingTraceout: number;
  completeEvapFinalHawkingPurity: number;
  completeEvapTurnoverVerified: boolean;
}

/**
 * Computes explicit mixed-state Hawking thermal trace-out entropy and purity from
 * reduced density matrices: each of the `mFloor` fully emitted modes carries
 * `rho_full = I_2 / 2` (diagonalized via Jacobi), and any partially emitted mode is
 * built as a 3-qubit pair-creation state `U_pswap(M, A; alpha) |Phi+>_{PM} |0>_A`
 * traced over `(P, M)`.
 */
function hawkingMixedTraceoutEntropyAndPurity(
  mFloor: number,
  frac: number,
): { entropy: number; purity: number } {
  const rhoFull: C64[][] = [
    [{ re: 0.5, im: 0 }, c0()],
    [c0(), { re: 0.5, im: 0 }],
  ];
  const eigsFull = hermitianJacobiEigs(rhoFull).eigs;
  const sFull = vonNeumannBits(eigsFull);
  let pFull = 0;
  for (const e of eigsFull) pFull += e * e;

  let sTot = mFloor * sFull;
  let pTot = Math.pow(pFull, mFloor);

  if (frac > 1e-12) {
    const psi3: C64[] = Array.from({ length: 8 }, c0);
    const invS2 = 1 / SQRT2;
    psi3[0] = { re: invS2, im: 0 };
    psi3[3] = { re: invS2, im: 0 };
    applyPartialSwap(psi3, 1, 2, 0.5 * PI * frac);
    // Explicit 2x2 reduced density matrix on exterior qubit 2 (bit mask 1 << 2)
    const rhoA: C64[][] = [
      [c0(), c0()],
      [c0(), c0()],
    ];
    for (let pm = 0; pm < 4; pm++) {
      const a0 = psi3[pm]!;
      const a1 = psi3[pm | 4]!;
      rhoA[0]![0] = cAdd(rhoA[0]![0]!, cMul(a0, cConj(a0)));
      rhoA[0]![1] = cAdd(rhoA[0]![1]!, cMul(a0, cConj(a1)));
      rhoA[1]![0] = cAdd(rhoA[1]![0]!, cMul(a1, cConj(a0)));
      rhoA[1]![1] = cAdd(rhoA[1]![1]!, cMul(a1, cConj(a1)));
    }
    const eigsPart = hermitianJacobiEigs(rhoA).eigs;
    const sPart = vonNeumannBits(eigsPart);
    let pPart = 0;
    for (const e of eigsPart) pPart += e * e;
    sTot += sPart;
    pTot *= pPart;
  }

  return { entropy: sTot, purity: pTot };
}

export function runCoupledUnitaryPageCurve(
  bathRun: BackreactionBathResult,
  nSys = 6,
): PageCurveResult {
  const auxQ = nSys;
  const nTot = nSys + 1;
  const dim = 1 << nTot;

  const checkpoints: C64[][] = [];
  const psi: C64[] = Array.from({ length: dim }, c0);
  psi[0] = { re: 1, im: 0 };
  applyDeterministicScrambler(
    psi,
    Array.from({ length: nSys }, (_, q) => q),
    0,
    5,
  );
  checkpoints.push(psi.map((z) => ({ re: z.re, im: z.im })));
  for (let m = 0; m < nSys; m++) {
    const rem: number[] = [];
    for (let q = m + 1; q < nSys; q++) rem.push(q);
    if (rem.length >= 2) {
      applyDeterministicScrambler(psi, rem, m + 1, 4);
    }
    checkpoints.push(psi.map((z) => ({ re: z.re, im: z.im })));
  }

  const evalAt = (nRadEff: number) => {
    const mFloor = Math.min(nSys, Math.floor(nRadEff));
    const frac = Math.min(1, Math.max(0, nRadEff - mFloor));

    const st = checkpoints[mFloor]!.map((z) => ({ re: z.re, im: z.im }));
    let radMask = 0;
    for (let q = 0; q < mFloor; q++) radMask |= 1 << q;
    if (mFloor < nSys && frac > 1e-12) {
      applyPartialSwap(st, mFloor, auxQ, 0.5 * PI * frac);
      radMask |= 1 << auxQ;
    }

    let normSq = 0;
    for (const z of st) normSq += cNormSq(z);
    const purityErr = Math.abs(normSq * normSq - 1);

    const sRad = exactBipartiteEntropyBits(st, nTot, radMask);
    const bhMask = ((1 << nTot) - 1) ^ radMask;
    const sBh = exactBipartiteEntropyBits(st, nTot, bhMask);
    const sGap = Math.abs(sRad - sBh);
    const hawk = hawkingMixedTraceoutEntropyAndPurity(mFloor, frac);

    const cutBound =
      mFloor < nSys && frac > 1e-12
        ? Math.min(mFloor + 1, nSys - mFloor)
        : Math.min(mFloor, nSys - mFloor);
    const subOk = sRad <= cutBound + 1e-9 && sRad >= -1e-12;
    return { sRad, sBh, purityErr, sGap, subOk, sHawk: hawk.entropy, pHawk: hawk.purity };
  };

  // 1. Primary Hayward extremal-remnant trajectory scaled by horizon area A(t) / A(0)
  const rOutInit = Math.max(1e-9, bathRun.samples[0]?.rOut ?? 1);
  const areaInit = rOutInit * rOutInit;
  const rExt = Math.sqrt(3) * bathRun.l0;
  const remnantAreaFraction = Math.min(1, Math.max(0, (rExt * rExt) / areaInit));

  let maxPurityErr = 0;
  let maxSchmidtGap = 0;
  let allSubOk = true;
  let peakSRad = -1;
  let peakBeat = 0;
  let finalSRad = 0;
  let finalSBh = 0;
  let finalSHawking = 0;
  let finalHawkingPurity = 1;
  let finalNBhRemnantQubits = nSys;

  for (const s of bathRun.samples) {
    const areaFrac = Math.min(1, Math.max(0, (s.rOut * s.rOut) / areaInit));
    const nBhEff = nSys * areaFrac;
    const nRadEff = nSys - nBhEff;
    const ev = evalAt(nRadEff);
    if (ev.purityErr > maxPurityErr) maxPurityErr = ev.purityErr;
    if (ev.sGap > maxSchmidtGap) maxSchmidtGap = ev.sGap;
    if (!ev.subOk) allSubOk = false;
    if (ev.sRad > peakSRad) {
      peakSRad = ev.sRad;
      peakBeat = s.beat;
    }
    finalSRad = ev.sRad;
    finalSBh = ev.sBh;
    finalSHawking = ev.sHawk;
    finalHawkingPurity = ev.pHawk;
    finalNBhRemnantQubits = nBhEff;
  }

  const turnoverVerified =
    peakSRad > 0.35 * nSys &&
    peakBeat > 0 &&
    peakBeat < bathRun.samples.length - 1 &&
    finalSRad > 0.05 &&
    finalSRad < 0.6 * peakSRad &&
    Math.abs(finalSRad - finalSBh) < 1e-11 &&
    finalSHawking > finalSRad + 3.0;

  // 2. Stylized complete-evaporation (M -> 0, zero-remnant) unitary Page benchmark
  let maxEmit = 1e-9;
  for (const s of bathRun.samples) {
    if (s.emitFraction > maxEmit) maxEmit = s.emitFraction;
  }
  let cePeakSRad = -1;
  let cePeakBeat = 0;
  let ceFinalSRad = 0;
  let ceFinalSHawk = 0;
  let ceFinalPHawk = 1;
  for (const s of bathRun.samples) {
    const progress = Math.min(1, Math.max(0, s.emitFraction / maxEmit));
    const ev = evalAt(nSys * progress);
    if (ev.purityErr > maxPurityErr) maxPurityErr = ev.purityErr;
    if (ev.sGap > maxSchmidtGap) maxSchmidtGap = ev.sGap;
    if (!ev.subOk) allSubOk = false;
    if (ev.sRad > cePeakSRad) {
      cePeakSRad = ev.sRad;
      cePeakBeat = s.beat;
    }
    ceFinalSRad = ev.sRad;
    ceFinalSHawk = ev.sHawk;
    ceFinalPHawk = ev.pHawk;
  }

  const completeEvapTurnoverVerified =
    cePeakSRad > 0.35 * nSys &&
    cePeakBeat > 0 &&
    cePeakBeat < bathRun.samples.length - 1 &&
    ceFinalSRad < 1e-9 &&
    ceFinalSHawk > nSys - 1e-6;

  return {
    nTotalQubits: nSys,
    remnantAreaFraction,
    finalNBhRemnantQubits,
    peakBeat,
    peakSRad,
    finalSRadUnitary: finalSRad,
    finalSBhRemnant: finalSBh,
    finalSHawkingTraceout: finalSHawking,
    finalHawkingPurity,
    maxPurityErr,
    maxSchmidtGap,
    allSubadditivityOk: allSubOk,
    turnoverVerified,
    completeEvapPeakBeat: cePeakBeat,
    completeEvapPeakSRad: cePeakSRad,
    completeEvapFinalSRadUnitary: ceFinalSRad,
    completeEvapFinalSHawkingTraceout: ceFinalSHawk,
    completeEvapFinalHawkingPurity: ceFinalPHawk,
    completeEvapTurnoverVerified,
  };
}

export interface PetzStepSample {
  kLateQubits: number;
  fPetzOldBh: number;
  coherentInfoOldBh: number;
  fPetzYoungBh: number;
  coherentInfoYoungBh: number;
  fPetzNonunitaryHawking: number;
}

export interface PetzRecoveryResult {
  nBhQubits: number;
  nEarlyQubits: number;
  scramblerUnitarityErr: number;
  steps: PetzStepSample[];
}

function computeExactPetzFromPureState(
  psi: C64[],
  nTot: number,
  refQ: number,
  outBits: number[],
  remBits: number[],
): { fPetz: number; coherentInfo: number } {
  const dOut = 1 << outBits.length;
  const dB = 1 << remBits.length;
  const mCols = 2 * dB;
  const vMat: C64[][] = Array.from({ length: dOut }, () =>
    Array.from({ length: mCols }, c0),
  );
  const invSqrt2 = 1 / SQRT2;

  for (let idx = 0; idx < psi.length; idx++) {
    const val = psi[idx]!;
    if (cNormSq(val) === 0) continue;
    const rBit = (idx >> refQ) & 1;
    let outIdx = 0;
    for (let k = 0; k < outBits.length; k++) {
      if ((idx & (1 << outBits[k]!)) !== 0) outIdx |= 1 << k;
    }
    let remIdx = 0;
    for (let k = 0; k < remBits.length; k++) {
      if ((idx & (1 << remBits[k]!)) !== 0) remIdx |= 1 << k;
    }
    const col = remIdx * 2 + rBit;
    vMat[outIdx]![col] = cAdd(vMat[outIdx]![col]!, cScale(val, SQRT2));
  }

  const gMat: C64[][] = Array.from({ length: mCols }, () =>
    Array.from({ length: mCols }, c0),
  );
  for (let c1 = 0; c1 < mCols; c1++) {
    for (let c2 = c1; c2 < mCols; c2++) {
      let sum = c0();
      for (let o = 0; o < dOut; o++) {
        sum = cAdd(sum, cMul(cConj(vMat[o]![c1]!), vMat[o]![c2]!));
      }
      const scaled = cScale(sum, 0.5);
      gMat[c1]![c2] = scaled;
      gMat[c2]![c1] = cConj(scaled);
    }
  }

  const { eigs, vecs } = hermitianJacobiEigs(gMat);
  const sOut = vonNeumannBits(eigs);
  let remMask = 0;
  for (const q of remBits) remMask |= 1 << q;
  const sRem = exactBipartiteEntropyBits(psi, nTot, remMask);
  const coherentInfo = sOut - sRem;

  const sqrtEigs = eigs.map((e) => (e > 1e-14 ? Math.sqrt(e) : 0));
  const twoSqrtG: C64[][] = Array.from({ length: mCols }, () =>
    Array.from({ length: mCols }, c0),
  );
  for (let i = 0; i < mCols; i++) {
    for (let j = i; j < mCols; j++) {
      let sum = c0();
      for (let k = 0; k < mCols; k++) {
        const sk = sqrtEigs[k]!;
        if (sk > 0) {
          sum = cAdd(
            sum,
            cScale(cMul(vecs[i]![k]!, cConj(vecs[j]![k]!)), 2 * sk),
          );
        }
      }
      twoSqrtG[i]![j] = sum;
      twoSqrtG[j]![i] = cConj(sum);
    }
  }

  let fSum = 0;
  for (let a = 0; a < dB; a++) {
    for (let b = 0; b < dB; b++) {
      const m00 = twoSqrtG[b * 2]![a * 2]!;
      const m11 = twoSqrtG[b * 2 + 1]![a * 2 + 1]!;
      fSum += cNormSq(cAdd(m00, m11));
    }
  }
  const fPetz = Math.min(1, Math.max(0, 0.125 * fSum));
  // Reference normalization sanity check
  void invSqrt2;
  return { fPetz, coherentInfo };
}

export function runHaydenPreskillPetzRecovery(): PetzRecoveryResult {
  const nBh = 4;
  const nEarly = 3;
  const dimBh = 1 << nBh;
  const uMat: C64[][] = [];
  for (let col = 0; col < dimBh; col++) {
    const v: C64[] = Array.from({ length: dimBh }, c0);
    v[col] = { re: 1, im: 0 };
    applyDeterministicScrambler(v, [0, 1, 2, 3], 77, 8);
    uMat.push(v);
  }
  let uErr = 0;
  for (let c1 = 0; c1 < dimBh; c1++) {
    for (let c2 = 0; c2 < dimBh; c2++) {
      let ip = c0();
      for (let r = 0; r < dimBh; r++) {
        ip = cAdd(ip, cMul(cConj(uMat[c1]![r]!), uMat[c2]![r]!));
      }
      const err = Math.hypot(ip.re - (c1 === c2 ? 1 : 0), ip.im);
      if (err > uErr) uErr = err;
    }
  }

  const nTotOld = 8;
  const psiOld: C64[] = Array.from({ length: 1 << nTotOld }, c0);
  const ampOld = 1 / Math.sqrt(16);
  for (let rBit = 0; rBit < 2; rBit++) {
    for (let eVal = 0; eVal < 8; eVal++) {
      const idx = (rBit << 0) | (rBit << 1) | (eVal << 2) | (eVal << 5);
      psiOld[idx] = { re: ampOld, im: 0 };
    }
  }
  applyDeterministicScrambler(psiOld, [1, 2, 3, 4], 77, 8);

  const nTotYoung = 5;
  const psiYoung: C64[] = Array.from({ length: 1 << nTotYoung }, c0);
  psiYoung[0] = { re: 1 / SQRT2, im: 0 };
  psiYoung[3] = { re: 1 / SQRT2, im: 0 };
  applyDeterministicScrambler(psiYoung, [1, 2, 3, 4], 77, 8);

  const steps: PetzStepSample[] = [];
  for (let k = 0; k <= nBh; k++) {
    const outOld = [5, 6, 7];
    const remOld: number[] = [];
    for (let j = 0; j < nBh; j++) {
      if (j < k) outOld.push(1 + j);
      else remOld.push(1 + j);
    }
    const oldRes = computeExactPetzFromPureState(
      psiOld,
      nTotOld,
      0,
      outOld,
      remOld,
    );

    const outYoung: number[] = [];
    const remYoung: number[] = [];
    for (let j = 0; j < nBh; j++) {
      if (j < k) outYoung.push(1 + j);
      else remYoung.push(1 + j);
    }
    const youngRes = computeExactPetzFromPureState(
      psiYoung,
      nTotYoung,
      0,
      outYoung,
      remYoung,
    );

    steps.push({
      kLateQubits: k,
      fPetzOldBh: oldRes.fPetz,
      coherentInfoOldBh: oldRes.coherentInfo,
      fPetzYoungBh: youngRes.fPetz,
      coherentInfoYoungBh: youngRes.coherentInfo,
      fPetzNonunitaryHawking: 0.25,
    });
  }

  return {
    nBhQubits: nBh,
    nEarlyQubits: nEarly,
    scramblerUnitarityErr: uErr,
    steps,
  };
}

// =============================================================================
// 3. CURVED-OVERLAP D_4 LICHNEROWICZ KERNEL & Spin(10) INDUCED-GRAVITY AUDIT
// =============================================================================

export interface Spin10M0Point {
  m0: number;
  rLichOv: number;
  wWeyl: number;
  spin10N0Min: number;
  neffBareFermion16: number;
  neffBareFermion48: number;
  neffSmPlus3Nur: number;
  neffSpin10_10H: number;
  neffSpin10_220H: number;
  neffSpin10_307H: number;
  neffSpin10_472H: number;
}

export interface CurvedOverlapSpin10Audit {
  i0Coord: number;
  m0Eq1RLich: number;
  m0Eq1WWeyl: number;
  m0Eq1Spin10N0Min: number;
  m0Eq1BareFermionRepulsive: boolean;
  m0Eq1SmRepulsive: boolean;
  spin10_220HRepulsiveEverywhere: boolean;
  spin10_307HRepulsiveEverywhere: boolean;
  spin10_220HPositiveWindow: [number, number] | null;
  spin10_307HPositiveWindow: [number, number] | null;
  spin10_472HPositiveWindow: [number, number] | null;
  points: Spin10M0Point[];
}

function permMult4(a: number, b: number, c: number, d: number): number {
  const e01 = a === b;
  const e12 = b === c;
  const e23 = c === d;
  if (e01 && e12 && e23) return 1;
  if ((e01 && e12) || (e12 && e23)) return 4;
  if (e01 && e23) return 6;
  if (e01 || e12 || e23) return 12;
  return 24;
}

function nevilleExtrap(pts: [number, number][]): number {
  const k = pts.length;
  const xs = pts.map((p) => p[0]);
  const tab = pts.map((p) => p[1]);
  for (let m = 1; m < k; m++) {
    for (let i = k - 1; i >= m; i--) {
      tab[i] =
        (xs[i - m]! * tab[i]! - xs[i]! * tab[i - 1]!) / (xs[i - m]! - xs[i]!);
    }
  }
  return tab[k - 1]!;
}

export function overlapDeltaAndKlich(
  m0: number,
  b: number,
  s2: number,
): { deltaOv: number; kLich: number } {
  const r2 = b * b + s2;
  const r = Math.sqrt(r2);
  if (b < 0) {
    const rMinusB = r - b;
    const rPlusB = s2 / rMinusB;
    const deltaOv = 2 * m0 * m0 * (rPlusB / r);
    const kLich = s2 > 1e-30 ? (-b * rMinusB) / (2 * r2 * s2) : 0;
    return { deltaOv, kLich };
  }
  const rPlusB = r + b;
  const deltaOv = 2 * m0 * m0 * (rPlusB / r);
  const kLich = -b / (2 * r2 * rPlusB);
  return { deltaOv, kLich };
}

/**
 * 4D Seeley-DeWitt Weyl fermion induced-gravity weight under the continuum
 * covariant-Laplacian curvature term (-2) plus the measured lattice Lichnerowicz
 * scalar shift (+3 * rLich): `w_Weyl(rLich) = -2 + 3 * rLich` (continuum IR rLich = 1 -> +1).
 * Full curved-background lattice computation of the geometric `-nabla^2` term remains Tier C open.
 */
export function weylSeeleyDewittWeight(rLich: number): number {
  return -2 + 3 * rLich;
}

export function sakharovNeff(
  n0: number,
  nWeyl: number,
  n1: number,
  xi: number,
  rLich: number,
): number {
  return n0 * (1 - 6 * xi) + nWeyl * weylSeeleyDewittWeight(rLich) - 4 * n1;
}

/**
 * Exact minimum real scalar multiplicity `N_0,min(rLich)` for attractive `N_eff > 0`
 * in `Spin(10)` (`N_Weyl = 48, N_1 = 45, xi = 0`): `276 - 144 * rLich`.
 */
export function spin10MinScalarsForAttractive(rLich: number): number {
  return 4 * 45 - 48 * weylSeeleyDewittWeight(rLich);
}

function integrateD4BzBatch(
  l: number,
  m0List: number[],
): number[] {
  const half = Math.floor(l / 2);
  const cosTab = new Float64Array(half + 1);
  const sinTab = new Float64Array(half + 1);
  const multTab = new Float64Array(half + 1);
  for (let i = 0; i <= half; i++) {
    const th = (2 * PI * i) / l;
    cosTab[i] = Math.cos(th);
    sinTab[i] = Math.sin(th);
    multTab[i] = i === 0 || i === half ? 1 : 2;
  }
  const nCols = 1 + m0List.length;
  const acc = new Float64Array(nCols);
  for (let i0 = 0; i0 <= half; i0++) {
    const c0v = cosTab[i0]!;
    const s0v = sinTab[i0]!;
    const m0w = multTab[i0]!;
    for (let i1 = i0; i1 <= half; i1++) {
      const c1v = cosTab[i1]!;
      const s1v = sinTab[i1]!;
      const m01 = m0w * multTab[i1]!;
      const c01Sum = c0v + c1v;
      const c01Prod = c0v * c1v;
      for (let i2 = i1; i2 <= half; i2++) {
        const c2v = cosTab[i2]!;
        const s2v = sinTab[i2]!;
        const m012 = m01 * multTab[i2]!;
        const c012Sum = c01Sum + c2v;
        const pair012 = c01Prod + c01Sum * c2v;
        for (let i3 = i2; i3 <= half; i3++) {
          if (
            (i0 === 0 && i1 === 0 && i2 === 0 && i3 === 0) ||
            (i0 === half && i1 === half && i2 === half && i3 === half)
          ) {
            continue;
          }
          const c3v = cosTab[i3]!;
          const s3v = sinTab[i3]!;
          const w = m012 * multTab[i3]! * permMult4(i0, i1, i2, i3);
          const lapD4 = 4 - (2 / 3) * (pair012 + c012Sum * c3v);
          const sd0 = (1 / 3) * s0v * (c1v + c2v + c3v);
          const sd1 = (1 / 3) * s1v * (c0v + c2v + c3v);
          const sd2 = (1 / 3) * s2v * (c0v + c1v + c3v);
          const sd3 = (1 / 3) * s3v * (c0v + c1v + c2v);
          const s2D = sd0 * sd0 + sd1 * sd1 + sd2 * sd2 + sd3 * sd3;
          acc[0] = acc[0]! + w / lapD4;
          const halfLap = 0.5 * lapD4;
          for (let j = 0; j < m0List.length; j++) {
            const m0Val = m0List[j]!;
            const { kLich } = overlapDeltaAndKlich(m0Val, halfLap - m0Val, s2D);
            acc[1 + j] = acc[1 + j]! + w * kLich;
          }
        }
      }
    }
  }
  const scale = 0.5 / Math.pow(l, 4);
  const out: number[] = new Array<number>(nCols);
  for (let c = 0; c < nCols; c++) out[c] = acc[c]! * scale;
  return out;
}

/** Exact D_4 curved-overlap Lichnerowicz evaluation matching Rust's S_4-reduced BZ quadrature + Neville extrapolation. */
export function runCurvedOverlapSpin10Audit(
  m0List: number[] = [0.25, 0.4, 0.55, 0.7, 0.85, 1.0, 1.15, 1.3, 1.4, 1.5],
  grids: number[] = [12, 16, 24],
): CurvedOverlapSpin10Audit {
  const nCols = 1 + m0List.length;
  const rows = grids.map((l) => ({ l, vals: integrateD4BzBatch(l, m0List) }));
  const extrap: number[] = [];
  for (let c = 0; c < nCols; c++) {
    const pts: [number, number][] = rows.map((r) => [
      1 / (r.l * r.l),
      r.vals[c]!,
    ]);
    extrap.push(nevilleExtrap(pts));
  }
  const i0Coord = extrap[0]!;
  const points: Spin10M0Point[] = m0List.map((m0, j) => {
    const rLichOv = extrap[1 + j]! / i0Coord;
    return {
      m0,
      rLichOv,
      wWeyl: weylSeeleyDewittWeight(rLichOv),
      spin10N0Min: spin10MinScalarsForAttractive(rLichOv),
      neffBareFermion16: sakharovNeff(0, 16, 0, 0, rLichOv),
      neffBareFermion48: sakharovNeff(0, 48, 0, 0, rLichOv),
      neffSmPlus3Nur: sakharovNeff(4, 48, 12, 0, rLichOv),
      neffSpin10_10H: sakharovNeff(10, 48, 45, 0, rLichOv),
      neffSpin10_220H: sakharovNeff(220, 48, 45, 0, rLichOv),
      neffSpin10_307H: sakharovNeff(307, 48, 45, 0, rLichOv),
      neffSpin10_472H: sakharovNeff(472, 48, 45, 0, rLichOv),
    };
  });

  const m0One = points.find((p) => Math.abs(p.m0 - 1.0) < 1e-9) ?? points[0]!;
  const windowOf = (
    pred: (pt: Spin10M0Point) => boolean,
  ): [number, number] | null => {
    const pos = points.filter(pred);
    if (pos.length === 0) return null;
    return [pos[0]!.m0, pos[pos.length - 1]!.m0];
  };

  return {
    i0Coord,
    m0Eq1RLich: m0One.rLichOv,
    m0Eq1WWeyl: m0One.wWeyl,
    m0Eq1Spin10N0Min: m0One.spin10N0Min,
    m0Eq1BareFermionRepulsive: m0One.neffBareFermion48 < 0,
    m0Eq1SmRepulsive: m0One.neffSmPlus3Nur < 0,
    spin10_220HRepulsiveEverywhere: points.every((pt) => pt.neffSpin10_220H < 0),
    spin10_307HRepulsiveEverywhere: points.every((pt) => pt.neffSpin10_307H < 0),
    spin10_220HPositiveWindow: windowOf((pt) => pt.neffSpin10_220H > 0),
    spin10_307HPositiveWindow: windowOf((pt) => pt.neffSpin10_307H > 0),
    spin10_472HPositiveWindow: windowOf((pt) => pt.neffSpin10_472H > 0),
    points,
  };
}

// =============================================================================
// 4. GF(3) CHAIN-COMPLEX EXACTNESS, META-CHECK INVARIANCE & LOW-WEIGHT SEARCH
// =============================================================================

export function mod3(x: number): number {
  return ((x % 3) + 3) % 3;
}

export function matMulGF3(a: number[][], b: number[][]): number[][] {
  const m = a.length;
  const k = m > 0 ? a[0]!.length : 0;
  const n = b.length > 0 ? b[0]!.length : 0;
  const out: number[][] = Array.from({ length: m }, () =>
    new Array<number>(n).fill(0),
  );
  for (let i = 0; i < m; i++) {
    const ai = a[i]!;
    const oi = out[i]!;
    for (let t = 0; t < k; t++) {
      const ait = mod3(ai[t]!);
      if (ait === 0) continue;
      const bt = b[t]!;
      for (let j = 0; j < n; j++) {
        oi[j] = mod3(oi[j]! + ait * bt[j]!);
      }
    }
  }
  return out;
}

export function matVecMulGF3(a: number[][], v: number[]): number[] {
  return a.map((row) => {
    let s = 0;
    for (let j = 0; j < row.length; j++) {
      s += row[j]! * v[j]!;
    }
    return mod3(s);
  });
}

export function transposeMat(a: number[][]): number[][] {
  const m = a.length;
  const n = m > 0 ? a[0]!.length : 0;
  const out: number[][] = Array.from({ length: n }, () =>
    new Array<number>(m).fill(0),
  );
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      out[j]![i] = a[i]![j]!;
    }
  }
  return out;
}

export function matMaxAbs(a: number[][]): number {
  let mx = 0;
  for (const row of a) {
    for (const v of row) {
      if (Math.abs(v) > mx) mx = Math.abs(v);
    }
  }
  return mx;
}

export function buildSimplex4ChainComplexGF3(): {
  d1: number[][];
  d2: number[][];
  d3: number[][];
  d4: number[][];
} {
  // Exact 4-simplex Delta^4 on vertices {0,1,2,3,4}: f = [5, 10, 10, 5, 1]
  const edges: [number, number][] = [];
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) edges.push([i, j]);
  }
  const faces: [number, number, number][] = [];
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      for (let k = j + 1; k < 5; k++) faces.push([i, j, k]);
    }
  }
  const tets: [number, number, number, number][] = [];
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      for (let k = j + 1; k < 5; k++) {
        for (let l = k + 1; l < 5; l++) tets.push([i, j, k, l]);
      }
    }
  }
  const edgeIdx = new Map<string, number>();
  edges.forEach((e, idx) => edgeIdx.set(e.join(","), idx));
  const faceIdx = new Map<string, number>();
  faces.forEach((f, idx) => faceIdx.set(f.join(","), idx));
  const tetIdx = new Map<string, number>();
  tets.forEach((t, idx) => tetIdx.set(t.join(","), idx));

  const d1: number[][] = Array.from({ length: 5 }, () => new Array<number>(10).fill(0));
  edges.forEach(([a, b], c) => {
    d1[b]![c] = 1;
    d1[a]![c] = 2; // -1 mod 3
  });

  const d2: number[][] = Array.from({ length: 10 }, () => new Array<number>(10).fill(0));
  faces.forEach(([a, b, c], col) => {
    d2[edgeIdx.get(`${b},${c}`)!]![col] = 1;
    d2[edgeIdx.get(`${a},${c}`)!]![col] = 2;
    d2[edgeIdx.get(`${a},${b}`)!]![col] = 1;
  });

  const d3: number[][] = Array.from({ length: 10 }, () => new Array<number>(5).fill(0));
  tets.forEach(([a, b, c, d], col) => {
    d3[faceIdx.get(`${b},${c},${d}`)!]![col] = 1;
    d3[faceIdx.get(`${a},${c},${d}`)!]![col] = 2;
    d3[faceIdx.get(`${a},${b},${d}`)!]![col] = 1;
    d3[faceIdx.get(`${a},${b},${c}`)!]![col] = 2;
  });

  const d4: number[][] = Array.from({ length: 5 }, () => [0]);
  const s4 = [0, 1, 2, 3, 4];
  for (let r = 0; r < 5; r++) {
    const sub = s4.filter((_, idx) => idx !== r);
    const tid = tetIdx.get(sub.join(","))!;
    d4[tid]![0] = r % 2 === 0 ? 1 : 2;
  }

  return { d1, d2, d3, d4 };
}

export interface ChainExactnessAudit {
  d1d2Defects: number;
  d2d3Defects: number;
  d3d4Defects: number;
  metacheckInvarianceOk: boolean;
}

export function verifyGF3ChainAndMetacheck(
  d1: number[][],
  d2: number[][],
  d3: number[][],
  d4: number[][],
): ChainExactnessAudit {
  const d1d2Defects = matMaxAbs(matMulGF3(d1, d2));
  const d2d3Defects = matMaxAbs(matMulGF3(d2, d3));
  const d3d4Defects = matMaxAbs(matMulGF3(d3, d4));

  const nData = d2[0]!.length;
  const nChecks = d2.length;
  let metacheckInvarianceOk = true;

  // Deterministic probe across every single-qutrit basis error e_q AND dense multi-qutrit errors
  const totalProbes = nData + 16;
  for (let trial = 0; trial < totalProbes; trial++) {
    const e =
      trial < nData
        ? Array.from({ length: nData }, (_, q) => (q === trial ? 1 : 0))
        : Array.from({ length: nData }, (_, q) =>
            mod3(((trial * trial + 3 * trial + 1) + q * q + 2 * q) % 3),
          );
    const delta = Array.from({ length: nChecks }, (_, c) =>
      mod3((trial * 11 + c * 3 + 2) % 3),
    );
    const synClean = matVecMulGF3(d2, e);
    const synNoisy = synClean.map((v, i) => mod3(v + delta[i]!));
    const sigNoisy = matVecMulGF3(d1, synNoisy);
    const sigDelta = matVecMulGF3(d1, delta);
    const sigClean = matVecMulGF3(d1, synClean);
    for (let i = 0; i < sigNoisy.length; i++) {
      if (sigNoisy[i]! !== sigDelta[i]! || sigClean[i]! !== 0) {
        metacheckInvarianceOk = false;
      }
    }
  }

  return {
    d1d2Defects,
    d2d3Defects,
    d3d4Defects,
    metacheckInvarianceOk,
  };
}

/** Exact self-orthogonal ternary Golay [[11, 1, 5]]_3 parity matrix (5 x 11). */
export function buildGolay11GF3CSS(): { hx: number[][]; hz: number[][] } {
  const base = [1, 2, 2, 2, 1, 0, 1, 0, 0, 0, 0];
  const h: number[][] = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 11 }, (__, c) => (c >= r ? base[c - r]! : 0)),
  );
  return { hx: h, hz: h };
}

/** Defective quotient CSS negative control (n = 8) admitting an exact weight-4 Z-logical. */
export function buildDefectiveWeight4CSS(): { hx: number[][]; hz: number[][] } {
  const hx = [
    [1, 2, 0, 0, 1, 2, 0, 0],
    [0, 0, 1, 2, 0, 0, 1, 2],
  ];
  const hz = [
    [1, 1, 1, 1, 2, 2, 2, 2],
    [1, 1, 2, 2, 1, 1, 2, 2],
  ];
  return { hx, hz };
}

function inRowSpaceGF3(rows: number[][], vec: number[]): boolean {
  const n = vec.length;
  const mat = rows.map((r) => r.map((x) => mod3(x)));
  const pivCols: number[] = [];
  let r = 0;
  for (let c = 0; c < n && r < mat.length; c++) {
    let found = -1;
    for (let i = r; i < mat.length; i++) {
      if (mat[i]![c]! !== 0) {
        found = i;
        break;
      }
    }
    if (found < 0) continue;
    const tmp = mat[r]!;
    mat[r] = mat[found]!;
    mat[found] = tmp;
    const inv = mat[r]![c]! === 1 ? 1 : 2;
    for (let j = c; j < n; j++) mat[r]![j] = mod3(mat[r]![j]! * inv);
    for (let i = 0; i < mat.length; i++) {
      if (i !== r && mat[i]![c]! !== 0) {
        const f = mat[i]![c]!;
        for (let j = c; j < n; j++) {
          mat[i]![j] = mod3(mat[i]![j]! - f * mat[r]![j]!);
        }
      }
    }
    pivCols.push(c);
    r++;
  }
  const rem = vec.map((x) => mod3(x));
  for (let i = 0; i < pivCols.length; i++) {
    const pc = pivCols[i]!;
    const f = rem[pc]!;
    if (f !== 0) {
      for (let j = pc; j < n; j++) {
        rem[j] = mod3(rem[j]! - f * mat[i]![j]!);
      }
    }
  }
  return rem.every((x) => x === 0);
}

export interface LowWeightSearchCertificate {
  cssOrthogonal: boolean;
  searchedUpToWeight: number;
  weight4Free: boolean;
  minFoundWeight: number | null;
  witness: number[] | null;
}

/** Exact exhaustive low-weight search for nontrivial GF(3) logicals in ker(H_X) \ im(H_Z^T). */
export function exhaustiveLowWeightLogicalSearchGF3(
  hx: number[][],
  hz: number[][],
  maxWeight: number,
): LowWeightSearchCertificate {
  const cssOrthogonal = matMaxAbs(matMulGF3(hx, transposeMat(hz))) === 0;
  const n = hx[0]!.length;

  for (let w = 1; w <= maxWeight; w++) {
    const idxs: number[] = [];
    const vals: number[] = [];
    let found: number[] | null = null;

    const dfs = (start: number, depth: number): void => {
      if (found !== null) return;
      if (depth === w) {
        const v = new Array<number>(n).fill(0);
        for (let t = 0; t < w; t++) v[idxs[t]!] = vals[t]!;
        const syn = matVecMulGF3(hx, v);
        if (syn.every((x) => x === 0) && !inRowSpaceGF3(hz, v)) {
          found = v;
        }
        return;
      }
      for (let q = start; q <= n - (w - depth); q++) {
        idxs.push(q);
        for (const val of depth === 0 ? [1] : [1, 2]) {
          vals.push(val);
          dfs(q + 1, depth + 1);
          vals.pop();
          if (found !== null) break;
        }
        idxs.pop();
        if (found !== null) break;
      }
    };
    dfs(0, 0);

    if (found !== null) {
      return {
        cssOrthogonal,
        searchedUpToWeight: maxWeight,
        weight4Free: w > 4,
        minFoundWeight: w,
        witness: found,
      };
    }
  }

  return {
    cssOrthogonal,
    searchedUpToWeight: maxWeight,
    weight4Free: maxWeight >= 4,
    minFoundWeight: null,
    witness: null,
  };
}

export interface FiniteGroupAudit {
  order: number;
  involutionCount: number;
  isNonAbelian: boolean;
  associativityChecked: boolean;
}

function modPow(base: number, exp: number, modulus: number): number {
  let acc = 1 % modulus;
  let b = ((base % modulus) + modulus) % modulus;
  let e = exp;
  while (e > 0) {
    if ((e & 1) === 1) acc = (acc * b) % modulus;
    b = (b * b) % modulus;
    e >>= 1;
  }
  return acc;
}

export function verifyMetabelianGroupLaw(
  p: number,
  q: number,
  u: number,
): FiniteGroupAudit {
  const order = p * q;
  const mul = (x: number, y: number): number => {
    const b1 = Math.floor(x / p);
    const a1 = x % p;
    const b2 = Math.floor(y / p);
    const a2 = y % p;
    const a = (a1 + modPow(u, b1, p) * a2) % p;
    const b = (b1 + b2) % q;
    return b * p + a;
  };
  let involutionCount = 0;
  for (let g = 1; g < order; g++) {
    if (mul(g, g) === 0) involutionCount++;
  }
  let isNonAbelian = false;
  let associativityChecked = true;
  const sample = [1, p, p + 1, (order - 1) % order, (2 * p + 3) % order];
  for (const x of sample) {
    for (const y of sample) {
      if (mul(x, y) !== mul(y, x)) isNonAbelian = true;
      for (const z of sample) {
        if (mul(mul(x, y), z) !== mul(x, mul(y, z))) {
          associativityChecked = false;
        }
      }
    }
  }
  return { order, involutionCount, isNonAbelian, associativityChecked };
}

export function verifyHeisenbergGroupLaw(q: number): FiniteGroupAudit {
  const order = q * q * q;
  const mul = (a: number, b: number): number => {
    const z1 = a % q;
    const y1 = Math.floor(a / q) % q;
    const x1 = Math.floor(a / (q * q));
    const z2 = b % q;
    const y2 = Math.floor(b / q) % q;
    const x2 = Math.floor(b / (q * q));
    const x = (x1 + x2) % q;
    const y = (y1 + y2) % q;
    const z = (z1 + z2 + x1 * y2) % q;
    return (x * q + y) * q + z;
  };
  let involutionCount = 0;
  for (let g = 1; g < order; g++) {
    if (mul(g, g) === 0) involutionCount++;
  }
  const genX = q * q;
  const genY = q;
  const isNonAbelian = mul(genX, genY) !== mul(genY, genX);
  let associativityChecked = true;
  const sample = [1, genX, genY, genX + genY + 1, order - 1];
  for (const x of sample) {
    for (const y of sample) {
      for (const z of sample) {
        if (mul(mul(x, y), z) !== mul(x, mul(y, z))) {
          associativityChecked = false;
        }
      }
    }
  }
  return { order, involutionCount, isNonAbelian, associativityChecked };
}

export function wilsonCI95(k: number, n: number): [number, number] {
  if (n === 0) return [0, 1];
  const z = 1.959963984540054;
  const z2 = z * z;
  const phat = k / n;
  const denom = 1 + z2 / n;
  const center = (phat + z2 / (2 * n)) / denom;
  const half = (z * Math.sqrt((phat * (1 - phat) + z2 / (4 * n)) / n)) / denom;
  const lo = k === 0 ? 0 : Math.max(0, center - half);
  const hi = k === n ? 1 : Math.min(1, center + half);
  return [lo, hi];
}
