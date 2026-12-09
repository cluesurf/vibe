// =================================================================================================
// VIBE THEORY: 4D D_4 YANG-MILLS STRONG-COUPLING PURE-INTERVAL PUSH, TIGHT CHORDAL-COMMUTATOR
//              BALABAN UV COMPRESSION, AND LIVE D_4 CROSSOVER / DELTA(27) PHYSICS ENGINE
// =================================================================================================
//
// Zero external dependencies, strict TypeScript (--strict --noUncheckedIndexedAccess
// --noUnusedLocals --noUnusedParameters), 100% outward-rounded IEEE-754 interval arithmetic for
// Parts 1 & 2, and exact BigInt SplitMix64 deterministic lattice gauge cross-checks for Part 3.

export const V215_SU2_BETA_C_B17 = 0.332;
export const V215_SU2_BETA_C_B25 = 0.330;
export const V215_SU3_BETA_C_B17 = 0.611;
export const V215_SU3_BETA_C_B25 = 0.610;
export const V215_SU2_BETA_UV = 1_295_542.0;
export const V215_SU3_BETA_UV = 2_512_024.0;

// =================================================================================================
// 1. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (Iv)
// =================================================================================================

const OUTWARD_EPS2 = 4.440892098500626e-16;
const OUTWARD_TINY = Number.MIN_VALUE * 1e16; // >= f64::MIN_POSITIVE (~2.225e-308)

export function fastUp(x: number): number {
  return x + Math.abs(x) * OUTWARD_EPS2 + OUTWARD_TINY;
}

export function fastDown(x: number): number {
  return x - Math.abs(x) * OUTWARD_EPS2 - OUTWARD_TINY;
}

export interface Iv {
  readonly lo: number;
  readonly hi: number;
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 };
export const IV_ONE: Iv = { lo: 1, hi: 1 };

export function ivPoint(x: number): Iv {
  if (!Number.isFinite(x)) {
    throw new Error(`non-finite interval point: ${x}`);
  }
  return { lo: x, hi: x };
}

export function ivNew(lo: number, hi: number): Iv {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
    throw new Error(`invalid interval [${lo}, ${hi}]`);
  }
  return { lo, hi };
}

export function ivNeg(a: Iv): Iv {
  return { lo: -a.hi, hi: -a.lo };
}

export function ivAbsHi(a: Iv): number {
  return Math.max(Math.abs(a.lo), Math.abs(a.hi));
}

export function ivAdd(a: Iv, b: Iv): Iv {
  let lo = fastDown(a.lo + b.lo);
  if (a.lo >= 0 && b.lo >= 0 && lo < 0) lo = 0;
  return { lo, hi: fastUp(a.hi + b.hi) };
}

export function ivSub(a: Iv, b: Iv): Iv {
  return { lo: fastDown(a.lo - b.hi), hi: fastUp(a.hi - b.lo) };
}

export function ivMul(a: Iv, b: Iv): Iv {
  if (a.lo >= 0 && b.lo >= 0) {
    let lo = fastDown(a.lo * b.lo);
    if (lo < 0) lo = 0;
    return { lo, hi: fastUp(a.hi * b.hi) };
  }
  const p0 = a.lo * b.lo;
  const p1 = a.lo * b.hi;
  const p2 = a.hi * b.lo;
  const p3 = a.hi * b.hi;
  return {
    lo: fastDown(Math.min(p0, p1, p2, p3)),
    hi: fastUp(Math.max(p0, p1, p2, p3)),
  };
}

export function ivScalePow2(a: Iv, k: number): Iv {
  return k >= 0 ? { lo: a.lo * k, hi: a.hi * k } : { lo: a.hi * k, hi: a.lo * k };
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (!(b.lo > 0 || b.hi < 0)) {
    throw new Error(`interval division straddles zero: [${b.lo}, ${b.hi}]`);
  }
  const p0 = a.lo / b.lo;
  const p1 = a.lo / b.hi;
  const p2 = a.hi / b.lo;
  const p3 = a.hi / b.hi;
  let lo = fastDown(Math.min(p0, p1, p2, p3));
  if (a.lo >= 0 && b.lo > 0 && lo < 0) lo = 0;
  return { lo, hi: fastUp(Math.max(p0, p1, p2, p3)) };
}

export function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPoint(num), ivPoint(den));
}

export function ivSq(a: Iv): Iv {
  if (a.lo <= 0 && a.hi >= 0) {
    const m = Math.max(Math.abs(a.lo), Math.abs(a.hi));
    return { lo: 0, hi: fastUp(m * m) };
  }
  const mn = Math.min(Math.abs(a.lo), Math.abs(a.hi));
  const mx = Math.max(Math.abs(a.lo), Math.abs(a.hi));
  return { lo: Math.max(0, fastDown(mn * mn)), hi: fastUp(mx * mx) };
}

export function ivSqrt(a: Iv): Iv {
  if (a.lo < 0) {
    throw new Error(`interval sqrt on negative domain: ${a.lo}`);
  }
  return {
    lo: a.lo === 0 ? 0 : Math.max(0, fastDown(Math.sqrt(a.lo))),
    hi: fastUp(Math.sqrt(a.hi)),
  };
}

export function ivHypot(a: Iv, b: Iv): Iv {
  return ivSqrt(ivAdd(ivSq(a), ivSq(b)));
}

export function ivClampNonneg(a: Iv): Iv {
  return { lo: Math.max(0, a.lo), hi: Math.max(0, a.hi) };
}

export function ivPowU32(a: Iv, nIn: number): Iv {
  let n = nIn >>> 0;
  let res = IV_ONE;
  let base = a;
  while (n > 0) {
    if ((n & 1) === 1) res = ivMul(res, base);
    n >>>= 1;
    if (n > 0) base = ivMul(base, base);
  }
  return res;
}

export function piIv(): Iv {
  return ivNew(fastDown(Math.PI), fastUp(Math.PI));
}

export function expM1IvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expM1IvNonneg requires x >= 0');
  if (x.hi === 0) return IV_ZERO;
  let term = x;
  let sum = term;
  const maxK = 44;
  for (let k = 2; k <= maxK; k++) {
    term = ivDiv(ivMul(term, x), ivPoint(k));
    sum = ivAdd(sum, term);
  }
  const rIv = ivDiv(x, ivPoint(maxK + 1));
  if (rIv.hi >= 0.5) throw new Error(`exp Taylor ratio too large: ${rIv.hi}`);
  const rem = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv));
  return ivNew(sum.lo, ivAdd(sum, rem).hi);
}

export function expIvNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error('expIvNonneg requires x >= 0');
  if (x.hi <= 2.0) return ivAdd(IV_ONE, expM1IvNonneg(x));
  let shifts = 0;
  let y = x;
  while (y.hi > 2.0) {
    y = ivScalePow2(y, 0.5);
    shifts++;
  }
  let r = ivAdd(IV_ONE, expM1IvNonneg(y));
  for (let i = 0; i < shifts; i++) r = ivSq(r);
  return r;
}

export function lnIvScalar(x: number): Iv {
  if (!Number.isFinite(x) || x <= 0) throw new Error(`lnIvScalar requires x > 0: ${x}`);
  const two = ivPoint(2.0);
  const u2 = ivRat(1, 3);
  const u2Sq = ivMul(u2, u2);
  let ln2Sum = IV_ZERO;
  let u2Pow = u2;
  for (let m = 0; m < 24; m++) {
    ln2Sum = ivAdd(ln2Sum, ivDiv(u2Pow, ivPoint(2 * m + 1)));
    u2Pow = ivMul(u2Pow, u2Sq);
  }
  const ln2Rem = ivDiv(ivMul(two, u2Pow), ivMul(ivPoint(49), ivSub(IV_ONE, u2Sq)));
  const ln2 = ivAdd(ivMul(two, ln2Sum), ivNew(0, ln2Rem.hi));

  let y = x;
  let k = 0;
  while (y >= 1.5) {
    y *= 0.5;
    k++;
  }
  while (y < 0.75) {
    y *= 2.0;
    k--;
  }
  const yIv = ivPoint(y);
  const u = ivDiv(ivSub(yIv, IV_ONE), ivAdd(yIv, IV_ONE));
  const uSq = ivMul(u, u);
  let sum = IV_ZERO;
  let uPow = u;
  for (let m = 0; m < 17; m++) {
    sum = ivAdd(sum, ivDiv(uPow, ivPoint(2 * m + 1)));
    uPow = ivMul(uPow, uSq);
  }
  const uAbs = ivPoint(ivAbsHi(u));
  const remHi = ivDiv(
    ivMul(two, ivPowU32(uAbs, 35)),
    ivMul(ivPoint(35), ivSub(IV_ONE, ivMul(uAbs, uAbs))),
  ).hi;
  const lnY = ivAdd(ivMul(two, sum), ivNew(-remHi, remHi));
  return ivAdd(lnY, ivMul(ivPoint(k), ln2));
}

export function lnIvPos(x: Iv): Iv {
  if (x.lo <= 0) throw new Error(`lnIvPos requires x.lo > 0: ${x.lo}`);
  return ivNew(lnIvScalar(x.lo).lo, lnIvScalar(x.hi).hi);
}

export function sinIvPoint0Pi(x: number): Iv {
  const xv = ivPoint(x);
  const x2 = ivSq(xv);
  let sum = xv;
  let term = xv;
  for (let k = 1; k <= 15; k++) {
    term = ivDiv(ivMul(term, x2), ivPoint(2 * k * (2 * k + 1)));
    sum = k % 2 === 1 ? ivSub(sum, term) : ivAdd(sum, term);
  }
  const rem = ivDiv(ivMul(term, x2), ivPoint(32 * 33)).hi;
  return ivNew(Math.max(0, fastDown(sum.lo - rem)), Math.min(1, fastUp(sum.hi + rem)));
}

export function sinIvOn0Pi(x: Iv): Iv {
  const halfPi = ivScalePow2(piIv(), 0.5);
  const sA = sinIvPoint0Pi(x.lo);
  const sB = sinIvPoint0Pi(x.hi);
  const lo = Math.max(0, Math.min(sA.lo, sB.lo));
  const hi = x.lo <= halfPi.hi && x.hi >= halfPi.lo ? 1.0 : Math.min(1, Math.max(sA.hi, sB.hi));
  return ivNew(lo, hi);
}

export function besselIIv(n: number, x: Iv): Iv {
  if (x.lo < 0) throw new Error('besselIIv requires x >= 0');
  const half = ivScalePow2(x, 0.5);
  const h2 = ivMul(half, half);
  let factN = IV_ONE;
  for (let k = 2; k <= n; k++) factN = ivMul(factN, ivPoint(k));
  let term = ivDiv(ivPowU32(half, n), factN);
  let sum = term;
  const maxK = 42;
  for (let k = 1; k <= maxK; k++) {
    term = ivDiv(ivMul(term, h2), ivPoint(k * (n + k)));
    sum = ivAdd(sum, term);
  }
  const rIv = ivDiv(h2, ivPoint((maxK + 1) * (n + maxK + 1)));
  if (rIv.hi >= 0.5) throw new Error('Bessel truncation ratio too large');
  const rem = ivDiv(ivMul(term, rIv), ivSub(IV_ONE, rIv));
  return ivNew(sum.lo, ivAdd(sum, rem).hi);
}

export function besselRatioIv(n: number, x: Iv): Iv {
  if (n === 1) return IV_ONE;
  return ivDiv(besselIIv(n, x), besselIIv(1, x));
}

export function su3BarsGreenCoeffIv(p: number, q: number, x: Iv): Iv {
  const lam = [p + q, q, 0] as const;
  const det3 = (n: number): Iv => {
    const m: Iv[][] = [];
    for (let i = 0; i < 3; i++) {
      const row: Iv[] = [];
      for (let j = 0; j < 3; j++) {
        const idx = (lam[i] ?? 0) - i + j + n;
        row.push(besselIIv(Math.abs(idx), x));
      }
      m.push(row);
    }
    const r0 = m[0]!;
    const r1 = m[1]!;
    const r2 = m[2]!;
    const c0 = ivMul(r0[0]!, ivSub(ivMul(r1[1]!, r2[2]!), ivMul(r1[2]!, r2[1]!)));
    const c1 = ivMul(r0[1]!, ivSub(ivMul(r1[0]!, r2[2]!), ivMul(r1[2]!, r2[0]!)));
    const c2 = ivMul(r0[2]!, ivSub(ivMul(r1[0]!, r2[1]!), ivMul(r1[1]!, r2[0]!)));
    return ivAdd(ivSub(c0, c1), c2);
  };
  let sum = IV_ZERO;
  for (let n = -10; n <= 10; n++) sum = ivAdd(sum, det3(n));
  const i0 = besselIIv(0, x);
  const halfX = ivScalePow2(x, 0.5);
  const singleRowUb = ivMul(ivDiv(ivPowU32(halfX, 7), ivPoint(5040)), i0);
  const tailUb = ivMul(ivPoint(24), ivPowU32(singleRowUb, 3)).hi;
  return ivNew(fastDown(sum.lo - tailUb), fastUp(sum.hi + tailUb));
}

export function collatzWielandt2x2Iv(
  m00: Iv,
  m01: Iv,
  m10: Iv,
  m11: Iv,
): { rho: Iv; wU: number } {
  const tr = m00.hi + m11.hi;
  const disc = Math.max(0, (m00.hi - m11.hi) ** 2 + 4 * m01.hi * m10.hi);
  const lam = 0.5 * (tr + Math.sqrt(disc));
  const rawW = m01.hi > 1e-15 && lam > m00.hi ? m01.hi / (lam - m00.hi) : 1.0;
  const wU = Math.round(rawW * 1e5) / 1e5;
  const wIv = ivRat(Math.round(wU * 1e5), 1e5);
  const r0 = ivAdd(m00, ivDiv(m01, wIv));
  const r1 = ivAdd(ivMul(m10, wIv), m11);
  return { rho: ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi)), wU };
}

// =================================================================================================
// 2. PART 1 MIRROR: PURE-INTERVAL STRONG-COUPLING PUSH (SU(2), SU(3), CHARACTER-EXPANSION KP)
// =================================================================================================

export interface CharacterExpansionKpResult {
  readonly muD4Haar: Iv;
  readonly muD4All: Iv;
  readonly lnMuD4All: Iv;
  readonly su2KpBetaC: number;
  readonly su2KpBetaFail: number;
  readonly su3KpBetaC: number;
  readonly su3KpBetaFail: number;
}

export function certifyCharacterExpansionKpIv(): CharacterExpansionKpResult {
  let lo = 1.13;
  let hi = 1.15;
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (lo + hi);
    const mIv = ivPoint(mid);
    const fIv = ivSub(ivSub(ivPowU32(mIv, 7), ivPowU32(mIv, 3)), IV_ONE);
    if (fIv.hi <= 0) lo = mid;
    else if (fIv.lo >= 0) hi = mid;
    else break;
  }
  const uHaar = ivNew(lo, hi);
  const hHaar = ivPowU32(uHaar, 3);
  const zHaar = ivDiv(ivSub(uHaar, IV_ONE), ivSq(hHaar));
  const muHaar = ivDiv(IV_ONE, zHaar);
  const muAll = ivDiv(ivPowU32(ivPoint(14), 14), ivPowU32(ivPoint(13), 13));
  const lnMuAll = lnIvPos(muAll);

  const aIv = ivPoint(0.25);
  const dIv = ivPoint(0.05);
  const expAd = expIvNonneg(ivAdd(aIv, dIv));
  const h3Haar = ivPowU32(hHaar, 3);
  const b8Su2 = ivSqrt(ivSqrt(ivSqrt(ivRat(7, 128))));
  const kpOk = (mIv: Iv): boolean => {
    const q = ivMul(mIv, muHaar);
    if (q.hi >= 0.99) return false;
    const rStar = ivDiv(ivMul(ivMul(h3Haar, ivPowU32(mIv, 4)), ivPowU32(muHaar, 3)), ivSub(IV_ONE, q));
    return ivMul(ivPoint(6), rStar).hi < aIv.lo;
  };

  let su2C = 0;
  let su2F = 0;
  for (let k = 1; k <= 200; k++) {
    const b = k * 0.001;
    const bIv = ivRat(k, 1000);
    const z1Su2 = ivDiv(ivMul(ivPoint(2), besselIIv(1, bIv)), bIv);
    if (z1Su2.lo < 1.0) throw new Error(`SU(2) Z_1(beta) < 1 at beta=${b}`);
    const wL8Su2 = ivDiv(
      ivAdd(ivMul(b8Su2, expM1IvNonneg(bIv)), ivClampNonneg(ivSub(z1Su2, IV_ONE))),
      z1Su2,
    );
    if (kpOk(ivMul(expAd, wL8Su2))) su2C = b;
    else {
      su2F = b;
      break;
    }
  }

  const b8Su3 = ivSqrt(ivSqrt(ivSqrt(ivRat(1, 18))));
  let su3C = 0;
  let su3F = 0;
  for (let k = 1; k <= 250; k++) {
    const b = k * 0.001;
    const bIv = ivRat(k, 1000);
    const xIv = ivDiv(bIv, ivPoint(3));
    const z1Su3 = su3BarsGreenCoeffIv(0, 0, xIv);
    if (z1Su3.lo < 1.0) throw new Error(`SU(3) Z_1(beta) < 1 at beta=${b}`);
    const wL8Su3 = ivDiv(
      ivAdd(ivMul(b8Su3, expM1IvNonneg(bIv)), ivClampNonneg(ivSub(z1Su3, IV_ONE))),
      z1Su3,
    );
    if (kpOk(ivMul(expAd, wL8Su3))) su3C = b;
    else {
      su3F = b;
      break;
    }
  }

  return {
    muD4Haar: muHaar,
    muD4All: muAll,
    lnMuD4All: lnMuAll,
    su2KpBetaC: su2C,
    su2KpBetaFail: su2F,
    su3KpBetaC: su3C,
    su3KpBetaFail: su3F,
  };
}

export interface S3K3SharpSupResult {
  readonly certified: boolean;
  readonly rMax: number;
  readonly subdivisions: number;
  readonly k3SupHi: number;
  readonly v215PolyUb: number;
  readonly reductionFactor: number;
}

export function certifyS3K3SharpSupIv(rMax: number, nSub: number): S3K3SharpSupResult {
  const rNear = 0.25;
  const evalSeries = (xIv: Iv): [Iv, Iv, Iv, Iv, Iv, Iv] => {
    const maxM = 22;
    const qIv = ivScalePow2(xIv, 0.25);
    let f1a = IV_ZERO;
    let f2a = IV_ZERO;
    let da = IV_ZERO;
    let qPow = IV_ONE;
    let factM = IV_ONE;
    let lastF1 = IV_ZERO;
    let lastF2 = IV_ZERO;
    let lastDa = IV_ZERO;
    for (let m = 1; m <= maxM; m++) {
      factM = ivMul(factM, ivPoint(m));
      const fMp1 = ivMul(factM, ivPoint(m + 1));
      const fMp2 = ivMul(fMp1, ivPoint(m + 2));
      const cb = ivMul(ivPoint(0.25), qPow);
      const tF1 = ivDiv(cb, ivMul(factM, fMp1));
      const tF2 = ivDiv(ivScalePow2(cb, 2), ivMul(factM, fMp2));
      f1a = ivAdd(f1a, tF1);
      f2a = ivAdd(f2a, tF2);
      lastF1 = tF1;
      lastF2 = tF2;
      qPow = ivMul(qPow, qIv);
    }
    let qk = IV_ONE;
    let fKp2 = ivPoint(2);
    for (let k = 0; k <= maxM - 2; k++) {
      const m = k + 2;
      if (k > 0) fKp2 = ivMul(fKp2, ivPoint(m));
      const fKp4 = ivMul(ivMul(fKp2, ivPoint(m + 1)), ivPoint(m + 2));
      const tDa = ivDiv(ivMul(ivPoint(m), qk), ivMul(ivMul(ivPoint(16), fKp2), fKp4));
      da = ivAdd(da, tDa);
      lastDa = tDa;
      qk = ivMul(qk, qIv);
    }
    const ratio = ivDiv(qIv, ivPoint((maxM + 1) * (maxM + 2)));
    const tailFac = ivDiv(ratio, ivSub(IV_ONE, ratio));
    const ratioDa = ivDiv(qIv, ivPoint(maxM * (maxM + 3)));
    const tailFacDa = ivDiv(ratioDa, ivSub(IV_ONE, ratioDa));
    const f1aFull = ivNew(f1a.lo, ivAdd(f1a, ivMul(lastF1, tailFac)).hi);
    const f2aFull = ivNew(f2a.lo, ivAdd(f2a, ivMul(lastF2, tailFac)).hi);
    const daFull = ivNew(da.lo, ivAdd(da, ivMul(lastDa, tailFacDa)).hi);
    const f1 = ivAdd(IV_ONE, ivMul(xIv, f1aFull));
    const f2 = ivAdd(IV_ONE, ivMul(xIv, f2aFull));
    const dVal = ivAdd(ivRat(1, 24), ivMul(xIv, daFull));
    return [f1, f2, dVal, f1aFull, f2aFull, daFull];
  };

  const xNear = ivSq(ivNew(0, rNear));
  const [f1N, f2N, dN, f1aN, f2aN, daN] = evalSeries(xNear);
  const psiR2Num = ivAdd(
    ivSub(ivAdd(ivMul(ivPoint(48), daN), ivMul(ivPoint(4), f1aN)), ivMul(ivPoint(6), f2aN)),
    ivMul(
      xNear,
      ivAdd(ivSub(ivMul(ivMul(ivPoint(48), daN), f1aN), ivMul(ivPoint(3), ivSq(f2aN))), ivSq(f1aN)),
    ),
  );
  const psiR2Coeff = ivDiv(psiR2Num, ivMul(ivPoint(48), ivSq(f1N)));
  const phiT1 = ivDiv(
    ivAdd(ivMul(ivMul(ivMul(ivPoint(4), f1N), dN), ivSub(f1N, ivMul(ivPoint(3), f2N))), ivPowU32(f2N, 3)),
    ivMul(ivPoint(32), ivPowU32(f1N, 3)),
  );
  const phiR2Coeff = ivSub(phiT1, ivMul(ivPoint(3), psiR2Coeff));
  const psiNearHi = ivAdd(ivRat(-1, 48), ivMul(xNear, psiR2Coeff)).hi;
  const phiNearHi = ivAdd(ivRat(-1, 16), ivMul(xNear, phiR2Coeff)).hi;
  const nearOk = psiR2Coeff.lo > 0 && phiR2Coeff.lo > 0 && psiNearHi < 0 && phiNearHi < 0;

  let k3SupHi = ivDiv(ivPoint(rNear), ivPoint(16)).hi;
  const spanIv = ivSub(ivPoint(rMax), ivPoint(rNear));
  const nIv = ivPoint(nSub);
  for (let k = 0; k < nSub; k++) {
    const rkLo = k === 0 ? rNear : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k)), nIv)).lo;
    const rkHi = k + 1 === nSub ? rMax : ivAdd(ivPoint(rNear), ivDiv(ivMul(spanIv, ivPoint(k + 1)), nIv)).hi;
    const rIv = ivNew(rkLo, rkHi);
    const xIv = ivSq(rIv);
    const [f1, f2, dVal] = evalSeries(xIv);
    const q = ivDiv(ivScalePow2(f2, 0.25), f1);
    const g2 = ivSub(ivSub(IV_ONE, ivMul(ivPoint(3), q)), ivMul(xIv, ivSq(q)));
    const psi = ivSub(ivDiv(dVal, f1), ivSq(q));
    const threePsi = ivMul(ivPoint(3), psi);
    const phi = ivSub(ivNeg(threePsi), ivMul(ivMul(ivPoint(2), q), g2));
    const localHi = Math.max(
      ivMul(rIv, ivNew(0, ivAbsHi(phi))).hi,
      ivMul(rIv, ivNew(0, ivAbsHi(threePsi))).hi,
    );
    if (localHi > k3SupHi) k3SupHi = localHi;
  }
  const rMaxIv = ivPoint(rMax);
  const v215PolyUb = ivAdd(ivDiv(rMaxIv, ivPoint(16)), ivDiv(ivPowU32(rMaxIv, 3), ivPoint(192))).hi;
  return {
    certified: nearOk && k3SupHi < v215PolyUb,
    rMax,
    subdivisions: nSub,
    k3SupHi,
    v215PolyUb,
    reductionFactor: v215PolyUb / k3SupHi,
  };
}

function logZ1Su2Iv(z: Iv): Iv {
  const evalPt = (zp: number): Iv => {
    if (zp === 0) return IV_ZERO;
    const zIv = ivPoint(zp);
    if (zp < 1e-4) {
      const z2 = ivSq(zIv);
      const loZ1 = ivAdd(IV_ONE, ivDiv(z2, ivPoint(8)));
      const hiZ1 = ivAdd(loZ1, ivDiv(ivSq(z2), ivPoint(180)));
      return lnIvPos(ivNew(loZ1.lo, hiZ1.hi));
    }
    return lnIvPos(ivDiv(ivMul(ivPoint(2), besselIIv(1, zIv)), zIv));
  };
  return ivNew(Math.max(0, evalPt(z.lo).lo), evalPt(z.hi).hi);
}

function phiSu2PointIv(bIv: Iv, r: number): Iv {
  const rIv = ivPoint(r);
  const br = ivMul(bIv, rIv);
  if (br.hi < 1e-5) {
    const t1 = ivDiv(bIv, ivPoint(4));
    const t2 = ivDiv(ivMul(ivPowU32(bIv, 3), ivSq(rIv)), ivPoint(96));
    return ivNew(ivSub(t1, t2).lo, t1.hi);
  }
  return ivDiv(ivDiv(besselIIv(2, br), besselIIv(1, br)), rIv);
}

function phi1CovFactorIv(omegaIv: Iv, muIv: Iv): Iv {
  const eta = expM1IvNonneg(omegaIv);
  const expOm = ivAdd(IV_ONE, eta);
  const fourSqrtMu = ivMul(ivPoint(4), ivSqrt(muIv));
  if (ivDiv(eta, fourSqrtMu).hi > ivDiv(ivAdd(expOm, IV_ONE), ivPoint(8)).lo) {
    throw new Error('Phi(1) monotonicity condition failed');
  }
  return ivAdd(ivPoint(0.25), ivMul(eta, ivAdd(ivPoint(0.125), ivDiv(IV_ONE, fourSqrtMu))));
}

export function certifiedAlpha13Su2SphericalIv(bIv: Iv, rMax: number, nBins: number): Iv {
  const two = ivPoint(2);
  const three = ivPoint(3);
  const nIv = ivPoint(nBins);
  const rmaxIv = ivPoint(rMax);
  const nT = 32;
  const nTIv = ivPoint(nT);
  let maxUb = 0;

  for (let i = 0; i < nBins; i++) {
    const rA = ivDiv(ivMul(rmaxIv, ivPoint(i)), nIv);
    const rB = ivDiv(ivMul(rmaxIv, ivPoint(i + 1)), nIv);
    const pLo = phiSu2PointIv(bIv, Math.max(0, ivSub(rA, IV_ONE).lo));
    const pHi = phiSu2PointIv(bIv, ivAdd(rB, IV_ONE).hi);

    let sigmaIv: Iv;
    if (i === 0 || rA.lo <= 1e-12) {
      sigmaIv = ivNew(pHi.lo, pLo.hi);
    } else {
      const rBin = ivNew(rA.lo, rB.hi);
      const zPlus = ivMul(bIv, ivAdd(rBin, IV_ONE));
      const sA = ivSub(rA, IV_ONE);
      const sB = ivSub(rB, IV_ONE);
      const dLo = rA.lo <= 1 && rB.hi >= 1
        ? 0
        : Math.min(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi));
      const dHi = Math.max(Math.abs(sA.lo), Math.abs(sA.hi), Math.abs(sB.lo), Math.abs(sB.hi));
      const zMinus = ivMul(bIv, ivNew(dLo, dHi));
      const rawSig = ivDiv(ivSub(logZ1Su2Iv(zPlus), logZ1Su2Iv(zMinus)), ivMul(ivMul(two, bIv), rBin));
      const lo = Math.min(pLo.hi, Math.max(pHi.lo, rawSig.lo));
      const hi = Math.max(lo, Math.min(pLo.hi, rawSig.hi));
      sigmaIv = ivNew(lo, hi);
    }

    const m1Hi = Math.max(0, ivSub(ivPoint(pLo.hi), ivPoint(sigmaIv.lo)).hi);
    const m2Hi = Math.max(0, ivSub(ivPoint(sigmaIv.hi), ivPoint(pHi.lo)).hi);
    const halfDiffHi = Math.max(0, ivScalePow2(ivSub(ivPoint(pLo.hi), ivPoint(pHi.lo)), 0.5).hi);
    const triOscSlopeHi = m1Hi + m2Hi > 1e-15
      ? Math.min(
          halfDiffHi,
          ivDiv(ivMul(ivMul(two, ivPoint(m1Hi)), ivPoint(m2Hi)), ivAdd(ivPoint(m1Hi), ivPoint(m2Hi))).hi,
        )
      : 0;
    const omegaIv = ivMul(ivMul(bIv, ivPoint(rB.hi)), ivPoint(triOscSlopeHi));
    const etaIv = expM1IvNonneg(omegaIv);
    const linFactorIv = phi1CovFactorIv(omegaIv, three);
    const linTermIv = ivMul(ivMul(ivMul(bIv, ivPoint(sigmaIv.hi)), ivPoint(rB.hi)), linFactorIv);

    let gradSlopeHi = 0;
    for (let j = 0; j < nT; j++) {
      const tA = j === 0 ? -1.0 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j)), nTIv)).lo;
      const tB = j + 1 === nT ? 1.0 : ivAdd(ivPoint(-1), ivDiv(ivMul(two, ivPoint(j + 1)), nTIv)).hi;
      const rStarMin = Math.max(rA.lo, Math.min(rB.hi, -tA));
      const rMinIv = ivPoint(rStarMin);
      const rho2Lo = Math.max(
        0,
        ivAdd(ivAdd(ivSq(rMinIv), IV_ONE), ivMul(ivMul(two, rMinIv), ivPoint(tA))).lo,
      );
      const rho2HiA = ivAdd(ivAdd(ivSq(ivPoint(rA.lo)), IV_ONE), ivMul(ivMul(two, ivPoint(rA.lo)), ivPoint(tB))).hi;
      const rho2HiB = ivAdd(ivAdd(ivSq(ivPoint(rB.hi)), IV_ONE), ivMul(ivMul(two, ivPoint(rB.hi)), ivPoint(tB))).hi;
      const rhoLo = ivSqrt(ivPoint(rho2Lo)).lo;
      const rhoHi = ivSqrt(ivPoint(Math.max(rho2HiA, rho2HiB))).hi;
      const phiSubLo = phiSu2PointIv(bIv, rhoHi).lo;
      const phiSubHi = phiSu2PointIv(bIv, rhoLo).hi;
      const devAbsHi = ivAbsHi(ivSub(ivNew(phiSubLo, phiSubHi), sigmaIv));
      const tMinAbs = tA <= 0 && tB >= 0 ? 0 : Math.min(Math.abs(tA), Math.abs(tB));
      const sinHi = ivSqrt(ivClampNonneg(ivSub(IV_ONE, ivSq(ivPoint(tMinAbs))))).hi;
      const localG = ivMul(ivPoint(devAbsHi), ivPoint(sinHi)).hi;
      if (localG > gradSlopeHi) gradSlopeHi = localG;
    }
    const sqIv = ivSqrt(ivDiv(ivAdd(IV_ONE, etaIv), three));
    const remTermIv = ivMul(ivMul(ivMul(bIv, ivPoint(gradSlopeHi)), ivPoint(rB.hi)), sqIv);
    const ub = ivAdd(linTermIv, remTermIv).hi;
    if (ub > maxUb) maxUb = ub;
  }
  return ivNew(0, maxUb);
}

export interface Su2PushedPointResult {
  readonly beta: number;
  readonly m00B17: number;
  readonly m01B17: number;
  readonly m00B25: number;
  readonly m01B25: number;
  readonly m10S13: number;
  readonly m11S13: number;
  readonly rhoB17S13Hi: number;
  readonly b17S13Certified: boolean;
  readonly rhoB25S13Hi: number;
  readonly b25S13Certified: boolean;
  readonly massGapB17S13Lower: number;
}

export function evaluateSu2PushedIv(
  beta: number,
  s3MuFloor: number,
  k3SupHi: number,
  a13Bins: number,
): Su2PushedPointResult {
  const bNum = Math.round(beta * 1000);
  const bIv = ivRat(bNum, 1000);
  const cIv = ivRat(bNum, 4000);
  const half = ivPoint(0.5);
  const two = ivPoint(2);
  const three = ivPoint(3);
  const four = ivPoint(4);
  const six = ivPoint(6);
  const eight = ivPoint(8);
  const b7Iv = ivMul(bIv, ivPoint(7));

  const r2B = besselRatioIv(2, bIv);
  const r27B = besselRatioIv(2, b7Iv);
  const r28B = besselRatioIv(2, ivMul(eight, bIv));
  const a1Iv = ivMul(ivMul(ivMul(four, r2B), r27B), r27B);
  const da1Iv = ivMul(ivMul(bIv, r2B), r27B);

  let rNlIv = IV_ZERO;
  let drNlIv = IV_ZERO;
  for (let n = 3; n <= 15; n++) {
    const rnB = besselRatioIv(n, bIv);
    const rn7B = besselRatioIv(n, b7Iv);
    const rnm17B = besselRatioIv(n - 1, b7Iv);
    const nBase = ivMul(ivMul(rnB, rn7B), rn7B);
    const dnBase = ivMul(ivMul(ivMul(bIv, rnB), rn7B), rnm17B);
    rNlIv = ivAdd(rNlIv, ivMul(ivPoint(n * n), nBase));
    drNlIv = ivAdd(drNlIv, ivMul(ivHypot(ivPoint(n * n), ivPoint((n * (n * n - 1)) / 6)), dnBase));
  }
  const halfB = ivMul(bIv, half);
  const half7B = ivMul(b7Iv, half);
  let fact16 = IV_ONE;
  for (let k = 2; k <= 16; k++) fact16 = ivMul(fact16, ivPoint(k));
  const tailBase = ivDiv(ivMul(ivPowU32(halfB, 15), ivPowU32(half7B, 30)), ivPowU32(fact16, 3));
  rNlIv = ivAdd(rNlIv, ivNew(0, ivMul(ivPoint(512), tailBase).hi));
  const tailDn = ivDiv(ivMul(ivMul(bIv, tailBase), ivPoint(16)), half7B);
  drNlIv = ivAdd(drNlIv, ivNew(0, ivMul(ivPoint(2048), tailDn).hi));

  const denom1 = ivSub(IV_ONE, a1Iv);
  const denom2 = ivSub(IV_ONE, ivAdd(a1Iv, rNlIv));
  const omegaArm = ivAdd(
    ivDiv(ivMul(ivMul(half, a1Iv), a1Iv), denom1),
    ivDiv(ivMul(two, rNlIv), denom2),
  );
  const dlogNl = ivAdd(
    ivDiv(ivMul(ivMul(half, da1Iv), a1Iv), denom1),
    ivDiv(ivAdd(ivMul(da1Iv, rNlIv), drNlIv), denom2),
  );
  const a137 = certifiedAlpha13Su2SphericalIv(bIv, 7.0, a13Bins);

  const amp12 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(three, cIv)));
  const amp16 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(four, cIv)));
  const den24 = ivSub(ivSub(IV_ONE, ivMul(four, cIv)), ivMul(ivMul(eight, cIv), cIv));
  const amp24 = ivDiv(ivSub(IV_ONE, cIv), den24);

  const muLinIv = ivPoint(s3MuFloor);
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(IV_ONE, ivSq(cIv))), bIv), ivAdd(r28B, cIv));
  const lC0 = ivMul(bIv, cIv);
  const k3Iv = ivNew(0, k3SupHi);

  const omB17 = ivAdd(ivMul(eight, omegaArm), ivMul(ivMul(ivMul(ivPoint(48), amp16), a137), lPhi));
  const effB17 = ivDiv(muLinIv, expIvNonneg(omB17));
  const linB17 = phi1CovFactorIv(omB17, muLinIv);
  const lDh17 = ivAdd(
    ivMul(ivMul(ivMul(three, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivPoint(12), bIv), k3Iv), da1Iv),
  );
  const d0aB17 = ivAdd(
    ivAdd(
      ivAdd(ivMul(da1Iv, linB17), ivDiv(dlogNl, ivSqrt(effB17))),
      ivDiv(ivMul(ivMul(ivMul(three, lC0), amp16), a137), effB17),
    ),
    ivDiv(ivMul(ivMul(lDh17, amp16), a137), ivSqrt(effB17)),
  );
  const m00B17 = ivMul(ivPoint(80), d0aB17);
  const m01B17 = ivMul(ivPoint(64), d0aB17);

  const inter25 = ivAdd(ivPoint(48), ivMul(ivPoint(128), cIv));
  const omB25 = ivAdd(ivMul(eight, omegaArm), ivMul(ivMul(ivMul(inter25, amp24), a137), lPhi));
  const effB25 = ivDiv(muLinIv, expIvNonneg(omB25));
  const linB25 = phi1CovFactorIv(omB25, muLinIv);
  const wt25 = ivAdd(three, ivMul(eight, cIv));
  const lDh25 = ivAdd(
    ivMul(ivMul(ivMul(wt25, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivMul(four, wt25), bIv), k3Iv), da1Iv),
  );
  const d0aB25 = ivAdd(
    ivAdd(
      ivAdd(ivMul(da1Iv, linB25), ivDiv(dlogNl, ivSqrt(effB25))),
      ivDiv(ivMul(ivMul(ivMul(wt25, lC0), amp24), a137), effB25),
    ),
    ivDiv(ivMul(ivMul(lDh25, amp24), a137), ivSqrt(effB25)),
  );
  const dSpUm = ivAdd(ivDiv(cIv, den24), ivMul(ivMul(amp24, a137), ivMul(four, d0aB25)));
  const cUEff = ivDiv(cIv, ivSub(IV_ONE, ivMul(ivMul(four, cIv), dSpUm)));
  const d0Cube = ivMul(ivMul(four, d0aB25), cUEff);
  const m00B25 = ivMul(ivPoint(48), d0aB25);
  const m01B25 = ivAdd(ivMul(ivPoint(64), d0aB25), ivMul(ivPoint(96), d0Cube));

  const omS13 = ivAdd(ivMul(six, omegaArm), ivMul(ivMul(ivMul(ivPoint(24), amp12), a137), lPhi));
  const effS13 = ivDiv(muLinIv, expIvNonneg(omS13));
  const linS13 = phi1CovFactorIv(omS13, muLinIv);
  const d00S13 = ivMul(bIv, linS13);
  const lDh13 = ivAdd(
    ivMul(ivMul(ivMul(two, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(eight, bIv), k3Iv), da1Iv),
  );
  const d0aS13 = ivAdd(
    ivAdd(
      ivAdd(ivMul(da1Iv, linS13), ivDiv(dlogNl, ivSqrt(effS13))),
      ivDiv(ivMul(ivMul(ivMul(two, lC0), amp12), a137), effS13),
    ),
    ivDiv(ivMul(ivMul(lDh13, amp12), a137), ivSqrt(effS13)),
  );
  const m10S13 = ivMul(ivPoint(18), d0aS13);
  const m11S13 = ivAdd(ivMul(two, d00S13), ivMul(ivPoint(114), d0aS13));

  const cw17 = collatzWielandt2x2Iv(m00B17, m01B17, m10S13, m11S13);
  const cw25 = collatzWielandt2x2Iv(m00B25, m01B25, m10S13, m11S13);
  const b17Ok = cw17.rho.hi < 1.0;
  const b25Ok = cw25.rho.hi < 1.0;
  const gap17 = b17Ok ? ivDiv(ivSub(IV_ZERO, lnIvPos(ivPoint(cw17.rho.hi))), two).lo : 0;

  return {
    beta,
    m00B17: m00B17.hi,
    m01B17: m01B17.hi,
    m00B25: m00B25.hi,
    m01B25: m01B25.hi,
    m10S13: m10S13.hi,
    m11S13: m11S13.hi,
    rhoB17S13Hi: cw17.rho.hi,
    b17S13Certified: b17Ok,
    rhoB25S13Hi: cw25.rho.hi,
    b25S13Certified: b25Ok,
    massGapB17S13Lower: gap17,
  };
}

export function certifySu3Det1ProjBoundIv(): { ub: number; boxes: number; exactAnalytic: number } {
  const piV = piIv();
  const twoPi = ivScalePow2(piV, 2);
  const sinAny = (x: Iv): Iv => {
    let lo = 1.0;
    let hi = -1.0;
    for (let k = 0; k <= 2; k++) {
      const pStart = ivMul(ivPoint(k), twoPi);
      const pMid = ivAdd(pStart, piV);
      const pEnd = ivAdd(pStart, twoPi);
      const a1 = Math.max(x.lo, pStart.lo);
      const b1 = Math.min(x.hi, pMid.hi);
      if (a1 <= b1) {
        const uLo = Math.max(0, ivSub(ivPoint(a1), pStart).lo);
        const uHi = Math.min(piV.hi, ivSub(ivPoint(b1), pStart).hi);
        if (uLo <= uHi) {
          const s = sinIvOn0Pi(ivNew(uLo, uHi));
          lo = Math.min(lo, s.lo);
          hi = Math.max(hi, s.hi);
        }
      }
      const a2 = Math.max(x.lo, pMid.lo);
      const b2 = Math.min(x.hi, pEnd.hi);
      if (a2 <= b2) {
        const uLo = Math.max(0, ivSub(ivPoint(a2), pMid).lo);
        const uHi = Math.min(piV.hi, ivSub(ivPoint(b2), pMid).hi);
        if (uLo <= uHi) {
          const s = ivNeg(sinIvOn0Pi(ivNew(uLo, uHi)));
          lo = Math.min(lo, s.lo);
          hi = Math.max(hi, s.hi);
        }
      }
    }
    return ivNew(Math.max(-1, lo), Math.min(1, hi));
  };

  const targetSqHi = 2.0665;
  const inv3 = ivRat(1, 3);
  const stack: Array<[number, number, number, number, number]> = [[0, twoPi.hi, 0, twoPi.hi, 0]];
  let maxSqHi = 0;
  let boxes = 0;
  while (stack.length > 0) {
    const [a1, b1, a2, b2, depth] = stack.pop()!;
    boxes++;
    const t1 = ivNew(a1, b1);
    const t2 = ivNew(a2, b2);
    const s1 = sinAny(t1);
    const s2 = sinAny(t2);
    const s3 = ivNeg(sinAny(ivAdd(t1, t2)));
    const fSq = ivMul(inv3, ivAdd(ivAdd(ivSq(ivSub(s1, s2)), ivSq(ivSub(s1, s3))), ivSq(ivSub(s2, s3))));
    if (fSq.hi <= targetSqHi || depth >= 20) {
      if (fSq.hi > maxSqHi) maxSqHi = fSq.hi;
      continue;
    }
    const m1 = 0.5 * (a1 + b1);
    const m2 = 0.5 * (a2 + b2);
    if (b1 - a1 >= b2 - a2) {
      stack.push([a1, m1, a2, b2, depth + 1], [m1, b1, a2, b2, depth + 1]);
    } else {
      stack.push([a1, b1, a2, m2, depth + 1], [a1, b1, m2, b2, depth + 1]);
    }
  }
  const exactAnalytic = Math.sqrt((69 + 11 * Math.sqrt(33)) / 64);
  return { ub: ivSqrt(ivPoint(maxSqHi)).hi, boxes, exactAnalytic };
}

export function verifyCwFromMatrixEntries(
  m00: number,
  m01: number,
  m10: number,
  m11: number,
): { rhoHi: number; certified: boolean; spectralRadiusExact: number } {
  const cw = collatzWielandt2x2Iv(ivPoint(m00), ivPoint(m01), ivPoint(m10), ivPoint(m11));
  const disc = Math.max(0, (m00 - m11) ** 2 + 4 * m01 * m10);
  const spec = 0.5 * (m00 + m11 + Math.sqrt(disc));
  return { rhoHi: cw.rho.hi, certified: cw.rho.hi < 1.0, spectralRadiusExact: spec };
}

// =================================================================================================
// 3. PART 2 MIRROR: TIGHT CHORDAL-COMMUTATOR BCH & BALABAN UV COMPRESSION
// =================================================================================================

interface C64 {
  readonly re: number;
  readonly im: number;
}
const C_ZERO: C64 = { re: 0, im: 0 };
const C_ONE: C64 = { re: 1, im: 0 };
const cAdd = (a: C64, b: C64): C64 => ({ re: a.re + b.re, im: a.im + b.im });
const cSub = (a: C64, b: C64): C64 => ({ re: a.re - b.re, im: a.im - b.im });
const cMul = (a: C64, b: C64): C64 => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
const cScale = (a: C64, s: number): C64 => ({ re: a.re * s, im: a.im * s });
const cConj = (a: C64): C64 => ({ re: a.re, im: -a.im });
const cNormSq = (a: C64): number => a.re * a.re + a.im * a.im;
const cExpI = (th: number): C64 => ({ re: Math.cos(th), im: Math.sin(th) });

function matMulC(n: number, a: readonly C64[], b: readonly C64[]): C64[] {
  const out: C64[] = new Array(n * n).fill(C_ZERO);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let acc = C_ZERO;
      for (let k = 0; k < n; k++) acc = cAdd(acc, cMul(a[i * n + k]!, b[k * n + j]!));
      out[i * n + j] = acc;
    }
  }
  return out;
}

function matExpC(n: number, a: readonly C64[]): C64[] {
  const sum: C64[] = new Array(n * n).fill(C_ZERO);
  let term: C64[] = new Array(n * n).fill(C_ZERO);
  for (let i = 0; i < n; i++) {
    sum[i * n + i] = C_ONE;
    term[i * n + i] = C_ONE;
  }
  for (let k = 1; k <= 28; k++) {
    term = matMulC(n, term, a).map((v) => cScale(v, 1 / k));
    for (let i = 0; i < n * n; i++) sum[i] = cAdd(sum[i]!, term[i]!);
  }
  return sum;
}

function matReTr(n: number, a: readonly C64[]): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += a[i * n + i]!.re;
  return s;
}

function matFrobSq(a: readonly C64[]): number {
  let s = 0;
  for (const v of a) s += cNormSq(v);
  return s;
}

function su2Gen(v: readonly [number, number, number]): C64[] {
  return [
    { re: 0, im: v[2] },
    { re: v[1], im: v[0] },
    { re: -v[1], im: v[0] },
    { re: 0, im: -v[2] },
  ];
}

function su3Gen(v: readonly number[]): C64[] {
  const s3 = 1 / Math.sqrt(3);
  const h = 0.5;
  return [
    { re: 0, im: h * (v[2]! + v[7]! * s3) },
    { re: h * v[1]!, im: h * v[0]! },
    { re: h * v[4]!, im: h * v[3]! },
    { re: -h * v[1]!, im: h * v[0]! },
    { re: 0, im: h * (-v[2]! + v[7]! * s3) },
    { re: h * v[6]!, im: h * v[5]! },
    { re: -h * v[4]!, im: h * v[3]! },
    { re: -h * v[6]!, im: h * v[5]! },
    { re: 0, im: h * (-2 * v[7]! * s3) },
  ];
}

export interface TightBchSampleResult {
  readonly delta: number;
  readonly exactAction: number;
  readonly chordalIdentityErr: number;
  readonly quadAction: number;
  readonly antiHermAction: number;
  readonly eaKillingNorm: number;
  readonly eaKillingUb: number;
  readonly boundHolds: boolean;
}

export function auditTightChordalBchSamples(n: number): TightBchSampleResult[] {
  const deltas = [0.01, 0.05, 0.10, 0.14, 0.17];
  const opRatio = n === 2 ? 1.0 : 2.0 / Math.sqrt(3);
  return deltas.map((delta) => {
    let a1: C64[];
    let a2: C64[];
    let a3: C64[];
    if (n === 2) {
      a1 = su2Gen([delta, 0, 0]);
      a2 = su2Gen([0, delta, 0]);
      a3 = su2Gen([0.6 * delta, 0, 0.8 * delta]);
    } else {
      const normK = (m: C64[]): C64[] => {
        const s = delta / Math.sqrt(0.5 * matFrobSq(m));
        return m.map((c) => cScale(c, s));
      };
      a1 = normK(su3Gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2]));
      a2 = normK(su3Gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1]));
      a3 = normK(su3Gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]));
    }
    const up = matMulC(n, matMulC(n, matExpC(n, a1), matExpC(n, a2)), matExpC(n, a3));
    const exactAction = 1 - matReTr(n, up) / n;
    const upMI = up.map((c, idx) => (idx % (n + 1) === 0 ? cSub(c, C_ONE) : c));
    const chordalAction = matFrobSq(upMI) / (2 * n);
    const chordalIdentityErr = Math.abs(exactAction - chordalAction);
    const upA: C64[] = new Array(n * n).fill(C_ZERO);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        upA[i * n + j] = cScale(cSub(up[i * n + j]!, cConj(up[j * n + i]!)), 0.5);
      }
    }
    const antiHermAction = matFrobSq(upA) / (2 * n);
    const f1 = a1.map((_, idx) => cAdd(cAdd(a1[idx]!, a2[idx]!), a3[idx]!));
    const quadAction = matFrobSq(f1) / (2 * n);
    const ea = upA.map((c, idx) => cSub(c, f1[idx]!));
    const eaKillingNorm = Math.sqrt(0.5 * matFrobSq(ea));
    const sumAk =
      Math.sqrt(0.5 * matFrobSq(a1)) +
      Math.sqrt(0.5 * matFrobSq(a2)) +
      Math.sqrt(0.5 * matFrobSq(a3));
    const x = 3 * opRatio * delta;
    const gX = (x * x / 6) / (1 - x / 4);
    const eaKillingUb = (delta + gX) * sumAk;
    const boundHolds =
      chordalIdentityErr < 1e-13 && exactAction + 1e-15 >= antiHermAction && eaKillingNorm <= eaKillingUb;
    return {
      delta,
      exactAction,
      chordalIdentityErr,
      quadAction,
      antiHermAction,
      eaKillingNorm,
      eaKillingUb,
      boundHolds,
    };
  });
}

export interface Torus4BalabanSpectrum {
  readonly lam0Phys: number;
  readonly lam0PhysCertLo: number;
  readonly lam0PhysIvCholeskyPassed: number;
  readonly lam0PhysMinIvPivotLo: number;
  readonly lam0PhysIvCertified: boolean;
  readonly lam0Opt: number;
  readonly lam1Phys: number;
  readonly lam1Opt: number;
  readonly lam2Opt: number;
  readonly step2NAcousticModes: number;
  readonly step2NOpticalModes: number;
  readonly maxAliasingErr: number;
}

function herm12CholeskyPdIv(mre: readonly Iv[], mim: readonly Iv[]): number | null {
  const lre: Iv[] = new Array(144).fill(IV_ZERO);
  const lim: Iv[] = new Array(144).fill(IV_ZERO);
  let minPivLo = Infinity;
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= i; j++) {
      if (i === j) {
        let sr = mre[i * 12 + i]!;
        for (let k = 0; k < i; k++) {
          const r1 = lre[i * 12 + k]!;
          const i1 = lim[i * 12 + k]!;
          sr = ivSub(sr, ivAdd(ivSq(r1), ivSq(i1)));
        }
        if (!(sr.lo > 0) || !Number.isFinite(sr.hi)) return null;
        if (sr.lo < minPivLo) minPivLo = sr.lo;
        lre[i * 12 + i] = ivSqrt(sr);
        lim[i * 12 + i] = IV_ZERO;
      } else {
        let sr = mre[i * 12 + j]!;
        let si = mim[i * 12 + j]!;
        for (let k = 0; k < j; k++) {
          const r1 = lre[i * 12 + k]!;
          const i1 = lim[i * 12 + k]!;
          const r2 = lre[j * 12 + k]!;
          const i2 = ivNeg(lim[j * 12 + k]!);
          sr = ivSub(sr, ivSub(ivMul(r1, r2), ivMul(i1, i2)));
          si = ivSub(si, ivAdd(ivMul(r1, i2), ivMul(i1, r2)));
        }
        const diagJ = lre[j * 12 + j]!;
        lre[i * 12 + j] = ivDiv(sr, diagJ);
        lim[i * 12 + j] = ivDiv(si, diagJ);
      }
    }
  }
  return minPivLo;
}

export function buildTorus4TwoStepBalabanEigs(): Torus4BalabanSpectrum {
  type V4 = readonly [number, number, number, number];
  const dot4 = (a: V4, b: V4): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const d4Prim = (v: V4): V4 => [
    (v[0] + v[1] + v[2] + v[3]) / 2,
    (v[0] - v[1] - v[2] - v[3]) / 2,
    -(v[2] + v[3]),
    -v[3],
  ];
  const roots24: V4[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const si of [-1, 1]) {
        for (const sj of [-1, 1]) {
          const v = [0, 0, 0, 0];
          v[i] = si;
          v[j] = sj;
          roots24.push([v[0]!, v[1]!, v[2]!, v[3]!]);
        }
      }
    }
  }
  const pos12: V4[] = [];
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      for (const sj of [-1, 1]) {
        const v = [0, 0, 0, 0];
        v[i] = 1;
        v[j] = sj;
        pos12.push([v[0]!, v[1]!, v[2]!, v[3]!]);
      }
    }
  }
  const shell2: V4[] = [];
  for (let a = 0; a < 4; a++) {
    for (const s of [-2, 2]) {
      const v = [0, 0, 0, 0];
      v[a] = s;
      shell2.push([v[0]!, v[1]!, v[2]!, v[3]!]);
    }
  }
  for (let m = 0; m < 16; m++) {
    shell2.push([
      (m & 1) !== 0 ? -1 : 1,
      (m & 2) !== 0 ? -1 : 1,
      (m & 4) !== 0 ? -1 : 1,
      (m & 8) !== 0 ? -1 : 1,
    ]);
  }
  const tris32: Array<[number, number, number, number]> = [];
  for (let a = 0; a < 12; a++) {
    for (let b = a + 1; b < 12; b++) {
      const pa = pos12[a]!;
      const pb = pos12[b]!;
      if (dot4(pa, pb) === 1) {
        const diff: V4 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2], pb[3] - pa[3]];
        for (let c = 0; c < 12; c++) {
          const pc = pos12[c]!;
          if (pc[0] === diff[0] && pc[1] === diff[1] && pc[2] === diff[2] && pc[3] === diff[3]) {
            tris32.push([a, b, c, 1]);
          } else if (pc[0] === -diff[0] && pc[1] === -diff[1] && pc[2] === -diff[2] && pc[3] === -diff[3]) {
            tris32.push([a, b, c, -1]);
          }
        }
      }
    }
  }
  const mod4 = (d: number): number => ((d % 4) + 4) % 4;
  const cosQuarterExact = (d: number): number => {
    const r = mod4(d);
    return r === 0 ? 1 : r === 2 ? -1 : 0;
  };
  const expIQuarterExact = (d: number): readonly [number, number] => {
    const r = mod4(d);
    if (r === 0) return [1, 0];
    if (r === 1) return [0, 1];
    if (r === 2) return [-1, 0];
    return [0, -1];
  };
  const phaseRad = (k: V4, v: V4): number => {
    const nv = d4Prim(v);
    return 0.5 * Math.PI * (k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3]);
  };
  const q0At = (k: V4): number => {
    let s1 = 0;
    for (const r of roots24) s1 += Math.cos(phaseRad(k, r));
    let s2 = 0;
    for (const v of shell2) s2 += Math.cos(phaseRad(k, v));
    return (1 + 0.5 * s1 + 0.125 * s2) / 16;
  };
  const q0AtIv = (k: V4): Iv => {
    let s1Int = 0;
    for (const r of roots24) {
      const nv = d4Prim(r);
      s1Int += cosQuarterExact(k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3]);
    }
    let s2Int = 0;
    for (const v of shell2) {
      const nv = d4Prim(v);
      s2Int += cosQuarterExact(k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3]);
    }
    return ivScalePow2(ivPoint(8 + 4 * s1Int + s2Int), 1 / 128);
  };
  const qLinkAt = (k: V4): C64[] => {
    const q0 = q0At(k);
    return pos12.map((r) => cScale(cAdd(C_ONE, cExpI(phaseRad(k, r))), 0.5 * q0));
  };
  const d0At = (k: V4): C64[] => pos12.map((r) => cSub(cExpI(phaseRad(k, r)), C_ONE));
  const h0At = (k: V4): C64[] => {
    const h: C64[] = new Array(144).fill(C_ZERO);
    for (const [a, b, c, sgn] of tris32) {
      const row: C64[] = new Array(12).fill(C_ZERO);
      row[a] = C_ONE;
      row[b] = { re: -1, im: 0 };
      row[c] = sgn === 1 ? cExpI(phaseRad(k, pos12[a]!)) : cScale(cExpI(phaseRad(k, pos12[b]!)), -1);
      for (let i = 0; i < 12; i++) {
        if (cNormSq(row[i]!) === 0) continue;
        for (let j = 0; j < 12; j++) {
          if (cNormSq(row[j]!) === 0) continue;
          h[i * 12 + j] = cAdd(h[i * 12 + j]!, cMul(cConj(row[i]!), row[j]!));
        }
      }
    }
    return h;
  };
  const herm12Eigs = (h: readonly C64[]): number[] => {
    const n = 24;
    const a = new Float64Array(n * n);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) {
        const z = h[i * 12 + j]!;
        a[i * n + j] = z.re;
        a[i * n + j + 12] = -z.im;
        a[(i + 12) * n + j] = z.im;
        a[(i + 12) * n + j + 12] = z.re;
      }
    }
    for (let sweep = 0; sweep < 80; sweep++) {
      let maxOff = 0;
      for (let p = 0; p < n; p++) {
        for (let q = p + 1; q < n; q++) {
          const apq = a[p * n + q]!;
          if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq);
          if (Math.abs(apq) < 1e-14) continue;
          const app = a[p * n + p]!;
          const aqq = a[q * n + q]!;
          const tau = (aqq - app) / (2 * apq);
          const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau));
          const c = 1 / Math.hypot(1, t);
          const s = t * c;
          a[p * n + p] = app - t * apq;
          a[q * n + q] = aqq + t * apq;
          a[p * n + q] = 0;
          a[q * n + p] = 0;
          for (let r = 0; r < n; r++) {
            if (r === p || r === q) continue;
            const arp = a[r * n + p]!;
            const arq = a[r * n + q]!;
            a[r * n + p] = c * arp - s * arq;
            a[p * n + r] = a[r * n + p]!;
            a[r * n + q] = s * arp + c * arq;
            a[q * n + r] = a[r * n + q]!;
          }
        }
      }
      if (maxOff < 1e-13) break;
    }
    const eigs: number[] = [];
    for (let i = 0; i < n; i++) eigs.push(a[i * n + i]!);
    eigs.sort((x, y) => x - y);
    const out: number[] = [];
    for (let i = 0; i < 12; i++) out.push(0.5 * (eigs[2 * i]! + eigs[2 * i + 1]!));
    return out;
  };
  const invertHerm12Pd = (h: readonly C64[]): C64[] => {
    const l: C64[] = new Array(144).fill(C_ZERO);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j <= i; j++) {
        let s = h[i * 12 + j]!;
        for (let k = 0; k < j; k++) s = cSub(s, cMul(l[i * 12 + k]!, cConj(l[j * 12 + k]!)));
        if (i === j) l[i * 12 + i] = { re: Math.sqrt(s.re), im: 0 };
        else l[i * 12 + j] = cScale(s, 1 / l[j * 12 + j]!.re);
      }
    }
    const inv: C64[] = new Array(144).fill(C_ZERO);
    for (let col = 0; col < 12; col++) {
      const y: C64[] = new Array(12).fill(C_ZERO);
      for (let i = 0; i < 12; i++) {
        let s = i === col ? C_ONE : C_ZERO;
        for (let k = 0; k < i; k++) s = cSub(s, cMul(l[i * 12 + k]!, y[k]!));
        y[i] = cScale(s, 1 / l[i * 12 + i]!.re);
      }
      const x: C64[] = new Array(12).fill(C_ZERO);
      for (let i = 11; i >= 0; i--) {
        let s = y[i]!;
        for (let k = i + 1; k < 12; k++) s = cSub(s, cMul(cConj(l[k * 12 + i]!), x[k]!));
        x[i] = cScale(s, 1 / l[i * 12 + i]!.re);
      }
      for (let i = 0; i < 12; i++) inv[i * 12 + col] = x[i]!;
    }
    return inv;
  };

  let maxAliasingErr = 0;
  for (let s = 1; s < 16; s++) {
    const ks: V4 = [(s & 1) * 2, ((s >> 1) & 1) * 2, ((s >> 2) & 1) * 2, ((s >> 3) & 1) * 2];
    maxAliasingErr = Math.max(maxAliasingErr, Math.abs(q0At(ks)));
    const qIv = q0AtIv(ks);
    if (qIv.lo !== 0 || qIv.hi !== 0) throw new Error(`Nonzero coset aliasing at s=${s}`);
  }
  const q0ZeroIv = q0AtIv([0, 0, 0, 0]);
  if (q0ZeroIv.lo !== 1 || q0ZeroIv.hi !== 1) throw new Error('q0(0) != 1 in exact Iv');

  const h0Zero = h0At([0, 0, 0, 0]);
  const lam0Opt = herm12Eigs(h0Zero)[4]!;

  // Pure outward-rounded Iv Hermitian Cholesky certification across all 255 nonzero k in (Z/4Z)^4
  const lam0CertVal = 1.527864;
  const lam0CertIv = ivRat(1_527_864, 1_000_000);
  let lam0Phys = Infinity;
  let lam0PhysIvCholeskyPassed = 0;
  let lam0PhysMinIvPivotLo = Infinity;
  let lam0PhysIvCertified = true;

  for (let k0 = 0; k0 < 4; k0++) {
    for (let k1 = 0; k1 < 4; k1++) {
      for (let k2 = 0; k2 < 4; k2++) {
        for (let k3 = 0; k3 < 4; k3++) {
          if (k0 === 0 && k1 === 0 && k2 === 0 && k3 === 0) continue;
          const kv: V4 = [k0, k1, k2, k3];
          const e = herm12Eigs(h0At(kv));
          if (e[1]! < lam0Phys) lam0Phys = e[1]!;

          const d0Re = new Int32Array(12);
          const d0Im = new Int32Array(12);
          let d0N2 = 0;
          for (let a = 0; a < 12; a++) {
            const nv = d4Prim(pos12[a]!);
            const [er, ei] = expIQuarterExact(k0 * nv[0] + k1 * nv[1] + k2 * nv[2] + k3 * nv[3]);
            d0Re[a] = er - 1;
            d0Im[a] = ei;
            d0N2 += d0Re[a]! * d0Re[a]! + d0Im[a]! * d0Im[a]!;
          }
          const hReInt = new Int32Array(144);
          const hImInt = new Int32Array(144);
          for (const [a, b, c, sgn] of tris32) {
            const rr = new Int32Array(12);
            const ri = new Int32Array(12);
            rr[a] = 1;
            rr[b] = -1;
            const nv = d4Prim(pos12[sgn === 1 ? a : b]!);
            const [er, ei] = expIQuarterExact(k0 * nv[0] + k1 * nv[1] + k2 * nv[2] + k3 * nv[3]);
            rr[c] = sgn === 1 ? er : -er;
            ri[c] = sgn === 1 ? ei : -ei;
            for (let i = 0; i < 12; i++) {
              if (rr[i] === 0 && ri[i] === 0) continue;
              for (let j = 0; j < 12; j++) {
                if (rr[j] === 0 && ri[j] === 0) continue;
                hReInt[i * 12 + j] = hReInt[i * 12 + j]! + rr[i]! * rr[j]! + ri[i]! * ri[j]!;
                hImInt[i * 12 + j] = hImInt[i * 12 + j]! + rr[i]! * ri[j]! - ri[i]! * rr[j]!;
              }
            }
          }
          for (let i = 0; i < 12; i++) {
            let zr = 0;
            let zi = 0;
            for (let j = 0; j < 12; j++) {
              zr += hReInt[i * 12 + j]! * d0Re[j]! - hImInt[i * 12 + j]! * d0Im[j]!;
              zi += hReInt[i * 12 + j]! * d0Im[j]! + hImInt[i * 12 + j]! * d0Re[j]!;
            }
            if (zr !== 0 || zi !== 0) {
              throw new Error(`Exact integer H_0(k) d_0(k) != 0 at k=${kv.join(',')}`);
            }
          }

          const invD0N2 = ivDiv(ivPoint(2), ivPoint(d0N2));
          const mre: Iv[] = new Array(144).fill(IV_ZERO);
          const mim: Iv[] = new Array(144).fill(IV_ZERO);
          for (let i = 0; i < 12; i++) {
            for (let j = 0; j <= i; j++) {
              const pgReInt = d0Re[i]! * d0Re[j]! + d0Im[i]! * d0Im[j]!;
              const pgImInt = d0Im[i]! * d0Re[j]! - d0Re[i]! * d0Im[j]!;
              let reIv = ivAdd(ivPoint(hReInt[i * 12 + j]!), ivMul(ivPoint(pgReInt), invD0N2));
              const imIv = ivAdd(ivPoint(hImInt[i * 12 + j]!), ivMul(ivPoint(pgImInt), invD0N2));
              if (i === j) reIv = ivSub(reIv, lam0CertIv);
              mre[i * 12 + j] = reIv;
              mim[i * 12 + j] = i === j ? IV_ZERO : imIv;
            }
          }
          const pivLo = herm12CholeskyPdIv(mre, mim);
          if (pivLo !== null) {
            lam0PhysIvCholeskyPassed++;
            if (pivLo < lam0PhysMinIvPivotLo) lam0PhysMinIvPivotLo = pivLo;
          } else {
            lam0PhysIvCertified = false;
          }
        }
      }
    }
  }

  let lam1Phys = Infinity;
  const gamma1 = 8;
  const gamma2 = 8;
  const heff1ByCoarse: C64[][] = [];
  for (let cIdx = 0; cIdx < 16; cIdx++) {
    const bk: V4 = [cIdx & 1, (cIdx >> 1) & 1, (cIdx >> 2) & 1, (cIdx >> 3) & 1];
    if (cIdx === 0) {
      const factor = gamma1 / (lam0Opt + gamma1);
      heff1ByCoarse.push(h0Zero.map((z) => cScale(z, factor)));
      continue;
    }
    const d0C = d0At([(2 * bk[0]) % 4, (2 * bk[1]) % 4, (2 * bk[2]) % 4, (2 * bk[3]) % 4]);
    const d0Cn2 = d0C.reduce((acc, z) => acc + cNormSq(z), 0);
    const sMat: C64[] = new Array(144).fill(C_ZERO);
    for (let i = 0; i < 12; i++) sMat[i * 12 + i] = { re: 1 / gamma1, im: 0 };
    for (let s = 0; s < 16; s++) {
      const ks: V4 = [
        (bk[0] + (s & 1) * 2) % 4,
        (bk[1] + ((s >> 1) & 1) * 2) % 4,
        (bk[2] + ((s >> 2) & 1) * 2) % 4,
        (bk[3] + ((s >> 3) & 1) * 2) % 4,
      ];
      const hReg = h0At(ks);
      const d0S = d0At(ks);
      const d0Sn2 = d0S.reduce((acc, z) => acc + cNormSq(z), 0);
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j < 12; j++) {
          hReg[i * 12 + j] = cAdd(hReg[i * 12 + j]!, cScale(cMul(d0S[i]!, cConj(d0S[j]!)), 1 / d0Sn2));
        }
      }
      const hPinv = invertHerm12Pd(hReg);
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j < 12; j++) {
          hPinv[i * 12 + j] = cSub(hPinv[i * 12 + j]!, cScale(cMul(d0S[i]!, cConj(d0S[j]!)), 1 / d0Sn2));
        }
      }
      const qS = qLinkAt(ks);
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j < 12; j++) {
          sMat[i * 12 + j] = cAdd(sMat[i * 12 + j]!, cMul(cMul(qS[i]!, hPinv[i * 12 + j]!), cConj(qS[j]!)));
        }
      }
    }
    const pW: C64[] = new Array(144).fill(C_ZERO);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) {
        pW[i * 12 + j] = cSub(i === j ? C_ONE : C_ZERO, cScale(cMul(d0C[i]!, cConj(d0C[j]!)), 1 / d0Cn2));
      }
    }
    const sReg = matMulC(12, matMulC(12, pW, sMat), pW);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) {
        sReg[i * 12 + j] = cAdd(sReg[i * 12 + j]!, cScale(cMul(d0C[i]!, cConj(d0C[j]!)), 1 / d0Cn2));
      }
    }
    const hEff = invertHerm12Pd(sReg);
    for (let i = 0; i < 12; i++) {
      for (let j = 0; j < 12; j++) {
        hEff[i * 12 + j] = cSub(hEff[i * 12 + j]!, cScale(cMul(d0C[i]!, cConj(d0C[j]!)), 1 / d0Cn2));
      }
    }
    const eigs = herm12Eigs(hEff);
    if (eigs[1]! < lam1Phys) lam1Phys = eigs[1]!;
    heff1ByCoarse.push(hEff);
  }
  const lam1Opt = herm12Eigs(heff1ByCoarse[0]!)[4]!;

  // Step 2 (2^4 -> 1^4, gamma_2 = 8) genuine Schur complement matrix computation
  const s2Mat: C64[] = new Array(144).fill(C_ZERO);
  for (let i = 0; i < 12; i++) s2Mat[i * 12 + i] = { re: 1 / gamma2, im: 0 };
  for (let cIdx = 0; cIdx < 16; cIdx++) {
    const bk2x: V4 = [(cIdx & 1) * 2, ((cIdx >> 1) & 1) * 2, ((cIdx >> 2) & 1) * 2, ((cIdx >> 3) & 1) * 2];
    const q2K = qLinkAt(bk2x);
    if (cIdx === 0) {
      const invSq = 1 / (lam1Opt * lam1Opt);
      const h1Zero = heff1ByCoarse[0]!;
      for (let i = 0; i < 12; i++) {
        for (let j = 0; j < 12; j++) {
          const pinvIj = cScale(h1Zero[i * 12 + j]!, invSq);
          s2Mat[i * 12 + j] = cAdd(s2Mat[i * 12 + j]!, cMul(cMul(q2K[i]!, pinvIj), cConj(q2K[j]!)));
        }
      }
    } else {
      const q2NormSq = q2K.reduce((acc, z) => acc + cNormSq(z), 0);
      if (q2NormSq >= 1e-24) {
        throw new Error(`Step 2 aliasing failed on coset cIdx=${cIdx}: ||q2||^2=${q2NormSq}`);
      }
    }
  }
  const pOpt: C64[] = new Array(144).fill(C_ZERO);
  const pAco: C64[] = new Array(144).fill(C_ZERO);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      const rr = dot4(pos12[i]!, pos12[j]!) / 6;
      pAco[i * 12 + j] = { re: rr, im: 0 };
      pOpt[i * 12 + j] = { re: (i === j ? 1 : 0) - rr, im: 0 };
    }
  }
  const s2Reg = matMulC(12, matMulC(12, pOpt, s2Mat), pOpt);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      s2Reg[i * 12 + j] = cAdd(s2Reg[i * 12 + j]!, pAco[i * 12 + j]!);
    }
  }
  const heff2 = invertHerm12Pd(s2Reg);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j < 12; j++) {
      heff2[i * 12 + j] = cSub(heff2[i * 12 + j]!, pAco[i * 12 + j]!);
    }
  }
  const eigs2 = herm12Eigs(heff2);
  const step2NAcousticModes = eigs2.filter((e) => Math.abs(e) < 1e-10).length;
  const lam2Opt = eigs2[4]!;
  const step2NOpticalModes = eigs2.filter((e) => Math.abs(e - lam2Opt) < 1e-10 && e > 1.0).length;

  return {
    lam0Phys,
    lam0PhysCertLo: lam0CertVal,
    lam0PhysIvCholeskyPassed,
    lam0PhysMinIvPivotLo,
    lam0PhysIvCertified,
    lam0Opt,
    lam1Phys,
    lam1Opt,
    lam2Opt,
    step2NAcousticModes,
    step2NOpticalModes,
    maxAliasingErr,
  };
}

export interface TightBalabanPointResult {
  readonly deltaStar: number;
  readonly epsStar: number;
  readonly gTailUb: number;
  readonly c0Quad: number;
  readonly c0NlLo: number;
  readonly coercivityRatioLo: number;
  readonly c2NlLo: number;
  readonly curvFactorLo: number;
  readonly betaUv: number;
  readonly lfPeierlsRateLo: number;
  readonly compressionVsV215: number;
}

export function evaluateTightBalabanIv(
  nColors: number,
  lam0Lo: number,
  deltaStar: number,
  lnMuAllHi: number,
  v215BetaUv: number,
): TightBalabanPointResult {
  const nIv = ivPoint(nColors);
  const lam0Iv = ivPoint(lam0Lo);
  const dIv = ivPoint(deltaStar);
  const three = ivPoint(3);
  const opRatio = nColors === 2 ? IV_ONE : ivDiv(ivPoint(2), ivSqrt(three));
  const xIv = ivMul(ivMul(three, opRatio), dIv);
  const gIv = ivDiv(ivDiv(ivSq(xIv), ivPoint(6)), ivSub(IV_ONE, ivDiv(xIv, ivPoint(4))));
  const cEIv = ivAdd(dIv, gIv);
  const sqrtMIv = ivMul(ivSqrt(ivPoint(24)), cEIv);
  const sqrtLam0Iv = ivSqrt(lam0Iv);
  const marginIv = ivSub(sqrtLam0Iv, sqrtMIv);
  if (marginIv.lo <= 0) {
    throw new Error(`Tight Balaban coercivity violated at delta=${deltaStar}: margin=${marginIv.lo}`);
  }
  const epsStar = ivDiv(sqrtMIv, sqrtLam0Iv).hi;
  const c0Quad = ivDiv(lam0Iv, nIv).lo;
  const c0NlIv = ivDiv(ivSq(marginIv), nIv);
  const gammaAct = ivDiv(ivPoint(8), nIv);
  const c2NlIv = ivDiv(IV_ONE, ivAdd(ivDiv(IV_ONE, c0NlIv), ivDiv(ivPoint(2), gammaAct)));

  const cCurv = ivPoint(nColors === 2 ? 12 : 9);
  const curvIv = ivSub(IV_ONE, ivDiv(ivSq(dIv), cCurv));
  const effD2 = ivMul(ivSq(dIv), curvIv);
  const rhs = ivDiv(ivMul(nIv, ivAdd(ivPoint(lnMuAllHi), IV_ONE)), effD2).hi;

  let lo = 10.0;
  let hi = Math.max(100.0, rhs * 25.0);
  while (hi / Math.log(hi) < rhs * 1.01) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    const mIv = ivPoint(mid);
    if (ivDiv(mIv, lnIvPos(mIv)).lo >= rhs) hi = mid;
    else lo = mid;
  }
  let betaUv = Math.ceil(hi);
  while (ivDiv(ivPoint(betaUv), lnIvPos(ivPoint(betaUv))).lo < rhs) betaUv += 1;
  const bIv = ivPoint(betaUv);
  const lfRateLo = ivSub(ivDiv(ivMul(bIv, effD2), nIv), ivPoint(lnMuAllHi)).lo;
  return {
    deltaStar,
    epsStar,
    gTailUb: gIv.hi,
    c0Quad,
    c0NlLo: c0NlIv.lo,
    coercivityRatioLo: c0NlIv.lo / c0Quad,
    c2NlLo: c2NlIv.lo,
    curvFactorLo: curvIv.lo,
    betaUv,
    lfPeierlsRateLo: lfRateLo,
    compressionVsV215: v215BetaUv / betaUv,
  };
}

// =================================================================================================
// 4. PART 3 MIRROR: EXACT BIGINT SPLITMIX64, DELTA(27) GAP, AND DETAILED-BALANCE CROSS-CHECKS
// =================================================================================================

export class SplitMix64 {
  private state: bigint;
  private static readonly MASK = (1n << 64n) - 1n;

  constructor(seed: bigint) {
    this.state = seed & SplitMix64.MASK;
  }

  nextU64(): bigint {
    this.state = (this.state + 0x9e3779b97f4a7c15n) & SplitMix64.MASK;
    let z = this.state;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & SplitMix64.MASK;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & SplitMix64.MASK;
    return (z ^ (z >> 31n)) & SplitMix64.MASK;
  }

  uniformOpen(): number {
    const u = Number(this.nextU64() >> 11n) / 9007199254740992; // 2^53
    return u <= 1e-15 ? 1e-15 : u >= 1 - 1e-15 ? 1 - 1e-15 : u;
  }
}

export function auditDelta27ActionGap(): {
  readonly order: number;
  readonly nIdentity: number;
  readonly nCenter: number;
  readonly nZeroTrace: number;
  readonly minNonzeroActionGap: number;
} {
  const om = cExpI((2 * Math.PI) / 3);
  const omPow: readonly [C64, C64, C64] = [C_ONE, om, cMul(om, om)];
  let nIdentity = 0;
  let nCenter = 0;
  let nZeroTrace = 0;
  let minNonzero = Infinity;

  for (let p = 0; p < 3; p++) {
    for (let q = 0; q < 3; q++) {
      for (let r = 0; r < 3; r++) {
        let trRe = 0;
        for (let i = 0; i < 3; i++) {
          const j = (i + r) % 3;
          if (i === j) {
            trRe += omPow[(p + i * q) % 3]!.re;
          }
        }
        const reTr3 = trRe / 3;
        const action = 1 - reTr3;
        if (Math.abs(reTr3 - 1) < 1e-12) {
          nIdentity++;
        } else {
          if (action < minNonzero) minNonzero = action;
          if (Math.abs(reTr3 + 0.5) < 1e-12) nCenter++;
          else if (Math.abs(reTr3) < 1e-12) nZeroTrace++;
          else throw new Error(`unexpected Delta(27) normalized trace: ${reTr3}`);
        }
      }
    }
  }
  return { order: 27, nIdentity, nCenter, nZeroTrace, minNonzeroActionGap: minNonzero };
}

export function checkSinglePlaquetteDetailedBalance(beta: number): {
  readonly mcMean: number;
  readonly exactMean: number;
  readonly diff: number;
} {
  const rng = new SplitMix64(0xcafebabe12345678n);
  // Start from fixed cold state u = (1, 0, 0, 0) and evolve the single persistent quaternion
  // strictly via the symmetrized Metropolis kernel q(M) = q(M^dag) across burn-in + measurement.
  let u0 = 1.0;
  let u1 = 0.0;
  let u2 = 0.0;
  let u3 = 0.0;
  let acc = 0;
  const nBurn = 1_000;
  const nSamples = 25_000;
  const eps = 0.45;
  for (let step = 0; step < nBurn + nSamples; step++) {
    const mx = eps * (2 * rng.uniformOpen() - 1);
    const my = eps * (2 * rng.uniformOpen() - 1);
    const mz = eps * (2 * rng.uniformOpen() - 1);
    const mn = Math.sqrt(1 + mx * mx + my * my + mz * mz);
    const m0 = 1 / mn;
    const m1 = mx / mn;
    const m2 = my / mn;
    const m3 = mz / mn;
    let c0 = m0 * u0 - m1 * u1 - m2 * u2 - m3 * u3;
    let c1 = m0 * u1 + m1 * u0 + m2 * u3 - m3 * u2;
    let c2 = m0 * u2 - m1 * u3 + m2 * u0 + m3 * u1;
    let c3 = m0 * u3 + m1 * u2 - m2 * u1 + m3 * u0;
    const cn = Math.sqrt(c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3);
    c0 /= cn;
    c1 /= cn;
    c2 /= cn;
    c3 /= cn;
    const ds = beta * (c0 - u0);
    if (ds >= 0 || rng.uniformOpen() < Math.exp(ds)) {
      u0 = c0;
      u1 = c1;
      u2 = c2;
      u3 = c3;
    }
    if (step >= nBurn) acc += u0;
  }
  const mcMean = acc / nSamples;
  const exactIv = besselRatioIv(2, ivPoint(beta));
  const exactMean = 0.5 * (exactIv.lo + exactIv.hi);
  return { mcMean, exactMean, diff: Math.abs(mcMean - exactMean) };
}

export function checkCreutzAreaLawCancellation(
  aConst: number,
  bPerim: number,
  sigma: number,
  r: number,
  t: number,
): { readonly chi: number; readonly err: number } {
  const w = (rr: number, tt: number): number => aConst * Math.exp(-bPerim * (rr + tt) - sigma * rr * tt);
  const chi = -Math.log((w(r, t) * w(r - 1, t - 1)) / (w(r, t - 1) * w(r - 1, t)));
  return { chi, err: Math.abs(chi - sigma) };
}
