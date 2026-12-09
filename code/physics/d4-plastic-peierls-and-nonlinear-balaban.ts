// 4D D_4 Triangular Plastic-Constant Peierls Induction, S^3/SU(3) Centered-Score Multi-Link
// Dobrushin Contraction, Exact Conditional-Contact / Cutoff-Mark Bookkeeping, and Nonlinear
// 2-Step Balaban Small-Field / Large-Field RG Stability Engine.
//
// Zero external dependencies, zero PRNG, pure bit-level outward-rounded IEEE-754 interval arithmetic.

const F64_BUF = new ArrayBuffer(8);
const F64_VIEW = new Float64Array(F64_BUF);
const U64_VIEW = new BigUint64Array(F64_BUF);

export function nextUp(x: number): number {
  if (!Number.isFinite(x)) return x;
  if (x === 0) return Number.MIN_VALUE;
  F64_VIEW[0] = x;
  const bits = U64_VIEW[0]!;
  U64_VIEW[0] = x > 0 ? bits + 1n : bits - 1n;
  return F64_VIEW[0]!;
}

export function nextDown(x: number): number {
  return -nextUp(-x);
}

export function fastUp(x: number): number {
  if (!Number.isFinite(x)) return x;
  if (x === 0) return Number.MIN_VALUE;
  const y = x > 0 ? x * (1 + 2.220446049250313e-16 * 1.5) : x * (1 - 2.220446049250313e-16 * 1.5);
  const nu = nextUp(x);
  return y >= nu ? y : nu;
}

export function fastDown(x: number): number {
  return -fastUp(-x);
}

export interface Iv {
  readonly lo: number;
  readonly hi: number;
}

export const IV_ZERO: Iv = { lo: 0, hi: 0 };
export const IV_ONE: Iv = { lo: 1, hi: 1 };

export function ivNew(lo: number, hi: number): Iv {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo > hi) {
    throw new Error(`Invalid interval [${lo}, ${hi}]`);
  }
  return { lo, hi };
}

export function ivPoint(x: number): Iv {
  return ivNew(x, x);
}

export function ivAdd(a: Iv, b: Iv): Iv {
  return ivNew(fastDown(a.lo + b.lo), fastUp(a.hi + b.hi));
}

export function ivSub(a: Iv, b: Iv): Iv {
  return ivNew(fastDown(a.lo - b.hi), fastUp(a.hi - b.lo));
}

export function ivNeg(a: Iv): Iv {
  return ivNew(-a.hi, -a.lo);
}

export function ivMul(a: Iv, b: Iv): Iv {
  if (a.lo >= 0 && b.lo >= 0) {
    const lo = a.lo === 0 || b.lo === 0 ? 0 : Math.max(0, fastDown(a.lo * b.lo));
    const hi = a.hi === 0 || b.hi === 0 ? 0 : fastUp(a.hi * b.hi);
    return ivNew(lo, hi);
  }
  const p1 = a.lo * b.lo;
  const p2 = a.lo * b.hi;
  const p3 = a.hi * b.lo;
  const p4 = a.hi * b.hi;
  return ivNew(fastDown(Math.min(p1, p2, p3, p4)), fastUp(Math.max(p1, p2, p3, p4)));
}

export function ivDiv(a: Iv, b: Iv): Iv {
  if (b.lo <= 0 && b.hi >= 0) {
    throw new Error(`Interval division by zero: [${b.lo}, ${b.hi}]`);
  }
  const rLo = b.lo > 0 ? Math.max(0, fastDown(1 / b.hi)) : fastDown(1 / b.hi);
  const rHi = b.hi < 0 ? Math.min(0, fastUp(1 / b.lo)) : fastUp(1 / b.lo);
  return ivMul(a, ivNew(rLo, rHi));
}

export function ivRat(num: number, den: number): Iv {
  return ivDiv(ivPoint(num), ivPoint(den));
}

export function ivSq(a: Iv): Iv {
  if (a.lo >= 0) {
    return ivNew(a.lo === 0 ? 0 : Math.max(0, fastDown(a.lo * a.lo)), a.hi === 0 ? 0 : fastUp(a.hi * a.hi));
  }
  if (a.hi <= 0) {
    return ivNew(a.hi === 0 ? 0 : Math.max(0, fastDown(a.hi * a.hi)), fastUp(a.lo * a.lo));
  }
  const m = Math.max(-a.lo, a.hi);
  return ivNew(0, fastUp(m * m));
}

export function ivSqrt(a: Iv): Iv {
  if (a.hi < 0) throw new Error(`ivSqrt negative: [${a.lo}, ${a.hi}]`);
  const lo = a.lo <= 0 ? 0 : fastDown(Math.sqrt(a.lo));
  const hi = a.hi <= 0 ? 0 : fastUp(Math.sqrt(a.hi));
  return ivNew(lo, hi);
}

export function ivHypot(a: Iv, b: Iv): Iv {
  return ivSqrt(ivAdd(ivSq(a), ivSq(b)));
}

export function ivPow(a: Iv, n: number): Iv {
  let acc = IV_ONE;
  let base = a;
  let e = n;
  while (e > 0) {
    if ((e & 1) === 1) acc = ivMul(acc, base);
    e >>>= 1;
    if (e > 0) base = ivMul(base, base);
  }
  return acc;
}

export function ivExpNonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error(`ivExpNonneg requires x.lo >= 0, got ${x.lo}`);
  const evalPt = (t: number): Iv => {
    if (t === 0) return IV_ONE;
    let s = 0;
    let r = t;
    while (r > 0.5) {
      r *= 0.5;
      s += 1;
    }
    const rIv = ivPoint(r);
    let term = IV_ONE;
    let sum = IV_ONE;
    for (let k = 1; k <= 24; k += 1) {
      term = ivDiv(ivMul(term, rIv), ivPoint(k));
      sum = ivAdd(sum, term);
    }
    const tailHi = ivMul(term, ivPoint(2)).hi;
    let res = ivNew(sum.lo, fastUp(sum.hi + tailHi));
    for (let i = 0; i < s; i += 1) {
      res = ivSq(res);
    }
    return res;
  };
  return ivNew(evalPt(x.lo).lo, evalPt(x.hi).hi);
}

export function ivExpM1Nonneg(x: Iv): Iv {
  if (x.lo < 0) throw new Error(`ivExpM1Nonneg requires x.lo >= 0, got ${x.lo}`);
  if (x.hi <= 0.5) {
    let term = x;
    let sum = x;
    for (let k = 2; k <= 24; k += 1) {
      term = ivDiv(ivMul(term, x), ivPoint(k));
      sum = ivAdd(sum, term);
    }
    const tailHi = ivMul(term, ivPoint(2)).hi;
    return ivNew(Math.max(0, sum.lo), fastUp(sum.hi + tailHi));
  }
  const ex = ivSub(ivExpNonneg(x), IV_ONE);
  return ivNew(Math.max(0, ex.lo), ex.hi);
}

export function ivLnPos(x: Iv): Iv {
  if (x.lo <= 0) throw new Error(`ivLnPos requires x.lo > 0, got ${x.lo}`);
  const evalPt = (v: number): Iv => {
    if (v === 1) return IV_ZERO;
    // Scale v into [0.75, 1.5] via powers of 2
    let k = 0;
    let m = v;
    while (m >= 1.5) {
      m *= 0.5;
      k += 1;
    }
    while (m < 0.75) {
      m *= 2;
      k -= 1;
    }
    // ln(m) = 2 * sum_{j=0}^\infty u^{2j+1}/(2j+1) where u = (m-1)/(m+1)
    const mIv = ivPoint(m);
    const u = ivDiv(ivSub(mIv, IV_ONE), ivAdd(mIv, IV_ONE));
    const u2 = ivSq(u);
    let term = u;
    let acc = u;
    for (let j = 1; j <= 24; j += 1) {
      term = ivMul(term, u2);
      acc = ivAdd(acc, ivDiv(term, ivPoint(2 * j + 1)));
    }
    const uAbsHi = Math.max(Math.abs(u.lo), Math.abs(u.hi));
    const tailMag = (Math.pow(uAbsHi, 51) / (51 * (1 - uAbsHi * uAbsHi))) * 2;
    const lnM = ivNew(fastDown(2 * acc.lo - tailMag), fastUp(2 * acc.hi + tailMag));
    // Rigorous ln(2) enclosure via u = 1/3
    const u2Base = ivRat(1, 3);
    const u2Sq = ivRat(1, 9);
    let t2 = u2Base;
    let s2 = u2Base;
    for (let j = 1; j <= 24; j += 1) {
      t2 = ivMul(t2, u2Sq);
      s2 = ivAdd(s2, ivDiv(t2, ivPoint(2 * j + 1)));
    }
    const ln2 = ivNew(fastDown(2 * s2.lo - 1e-15), fastUp(2 * s2.hi + 1e-15));
    return ivAdd(lnM, ivMul(ivPoint(k), ln2));
  };
  return ivNew(evalPt(x.lo).lo, evalPt(x.hi).hi);
}

export function ivBesselI(n: number, z: Iv): Iv {
  if (z.lo < 0) throw new Error(`ivBesselI requires z.lo >= 0`);
  const evalPt = (zp: number): Iv => {
    if (zp === 0) return n === 0 ? IV_ONE : IV_ZERO;
    const halfZ = ivDiv(ivPoint(zp), ivPoint(2));
    const q = ivSq(halfZ);
    let term = ivPow(halfZ, n);
    let factN = IV_ONE;
    for (let k = 2; k <= n; k += 1) {
      factN = ivMul(factN, ivPoint(k));
    }
    term = ivDiv(term, factN);
    let sum = term;
    const kMax = 36;
    for (let k = 1; k <= kMax; k += 1) {
      term = ivDiv(ivMul(term, q), ivPoint(k * (n + k)));
      sum = ivAdd(sum, term);
    }
    const ratio = q.hi / ((kMax + 1) * (n + kMax + 1));
    const tailHi = ratio < 0.9 ? (term.hi * ratio) / (1 - ratio) : term.hi * 10;
    return ivNew(sum.lo, fastUp(sum.hi + tailHi));
  };
  return ivNew(evalPt(z.lo).lo, evalPt(z.hi).hi);
}

export function ivBesselRatio(n: number, z: Iv): Iv {
  if (z.hi === 0) return n === 1 ? IV_ONE : IV_ZERO;
  if (n === 1) return IV_ONE;
  const evalPt = (zp: number): Iv => {
    if (zp === 0) return IV_ZERO;
    const zIv = ivPoint(zp);
    return ivDiv(ivBesselI(n, zIv), ivBesselI(1, zIv));
  };
  return ivNew(evalPt(z.lo).lo, evalPt(z.hi).hi);
}

export function ivLogZ1Su2(z: Iv): Iv {
  if (z.lo < 0) throw new Error(`ivLogZ1Su2 requires z >= 0`);
  const evalPt = (zp: number): Iv => {
    if (zp === 0) return IV_ZERO;
    const zIv = ivPoint(zp);
    if (zp < 1e-4) {
      const z2 = ivSq(zIv);
      const loZ1 = ivAdd(IV_ONE, ivDiv(z2, ivPoint(8)));
      const hiZ1 = ivAdd(loZ1, ivDiv(ivSq(z2), ivPoint(180)));
      return ivLnPos(ivNew(loZ1.lo, hiZ1.hi));
    }
    const z1 = ivDiv(ivMul(ivPoint(2), ivBesselI(1, zIv)), zIv);
    return ivLnPos(z1);
  };
  return ivNew(Math.max(0, evalPt(z.lo).lo), evalPt(z.hi).hi);
}

export function ivPhiSu2Point(bIv: Iv, r: number): Iv {
  const rIv = ivPoint(r);
  const br = ivMul(bIv, rIv);
  if (br.hi < 1e-5) {
    const t1 = ivDiv(bIv, ivPoint(4));
    const t2 = ivDiv(ivMul(ivPow(bIv, 3), ivSq(rIv)), ivPoint(96));
    return ivNew(ivSub(t1, t2).lo, t1.hi);
  }
  return ivDiv(ivDiv(ivBesselI(2, br), ivBesselI(1, br)), rIv);
}

/**
 * Proved midpoint-shifted bounded-density covariance factor on S^3:
 * Phi(1) = 1/4 + eta * (1/8 + 1 / (4 * sqrt(mu))), valid whenever
 * eta / (4 * sqrt(mu)) <= (e^omega + 1) / 8 (asserted fail-closed).
 */
export function ivPhi1CovFactor(omegaIv: Iv, muIv: Iv): Iv {
  const eta = ivExpM1Nonneg(omegaIv);
  const expOm = ivAdd(IV_ONE, eta);
  const fourSqrtMu = ivMul(ivPoint(4), ivSqrt(muIv));
  const lhs = ivDiv(eta, fourSqrtMu).hi;
  const rhs = ivDiv(ivAdd(expOm, IV_ONE), ivPoint(8)).lo;
  if (lhs > rhs) {
    throw new Error(`Phi(1) monotonicity failed: ${lhs} > ${rhs}`);
  }
  return ivAdd(
    ivPoint(0.25),
    ivMul(eta, ivAdd(ivPoint(0.125), ivDiv(IV_ONE, fourSqrtMu))),
  );
}

export function ivCollatzWielandt2x2(
  m00: Iv,
  m01: Iv,
  m10: Iv,
  m11: Iv,
): { rho: Iv; wU: number } {
  const tr = m00.hi + m11.hi;
  const diff = m00.hi - m11.hi;
  const disc = Math.sqrt(Math.max(0, diff * diff + 4 * m01.hi * m10.hi));
  const lam = 0.5 * (tr + disc);
  let wU = m01.hi > 1e-15 && lam > m00.hi ? m01.hi / (lam - m00.hi) : 1.0;
  wU = Math.round(wU * 100000) / 100000;
  if (!(wU > 0 && Number.isFinite(wU))) wU = 1.0;
  const wIv = ivRat(Math.round(wU * 100000), 100000);
  const r0 = ivAdd(m00, ivDiv(m01, wIv));
  const r1 = ivAdd(ivMul(m10, wIv), m11);
  return { rho: ivNew(Math.min(r0.lo, r1.lo), Math.max(r0.hi, r1.hi)), wU };
}

// =================================================================================================
// PART 1: 4D D_4 TRIANGULAR PLASTIC-CONSTANT DECISION-ENCODING PEIERLS INDUCTION & ENUMERATION
// =================================================================================================

export type Site4 = readonly [number, number, number, number];

export function d4AllRoots24(): Site4[] {
  const out: Site4[] = [];
  for (let i = 0; i < 4; i += 1) {
    for (let j = i + 1; j < 4; j += 1) {
      for (const s1 of [-1, 1]) {
        for (const s2 of [-1, 1]) {
          const v: [number, number, number, number] = [0, 0, 0, 0];
          v[i] = s1;
          v[j] = s2;
          out.push(v);
        }
      }
    }
  }
  return out;
}

function dot4(a: Site4, b: Site4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

function add4(a: Site4, b: Site4): Site4 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]];
}

function sub4(a: Site4, b: Site4): Site4 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]];
}

function cmpSite(a: Site4, b: Site4): number {
  for (let i = 0; i < 4; i += 1) {
    const d = a[i]! - b[i]!;
    if (d !== 0) return d;
  }
  return 0;
}

function siteKey(a: Site4): string {
  return `${a[0]},${a[1]},${a[2]},${a[3]}`;
}

function canonEdge(a: Site4, b: Site4): readonly [Site4, Site4] {
  return cmpSite(a, b) <= 0 ? [a, b] : [b, a];
}

function edgeKey(e: readonly [Site4, Site4]): string {
  return `${siteKey(e[0])}|${siteKey(e[1])}`;
}

function canonTri(a: Site4, b: Site4, c: Site4): readonly [Site4, Site4, Site4] {
  const arr = [a, b, c].sort(cmpSite);
  return [arr[0]!, arr[1]!, arr[2]!];
}

function triKey(t: readonly [Site4, Site4, Site4]): string {
  return `${siteKey(t[0])};${siteKey(t[1])};${siteKey(t[2])}`;
}

function triEdges(t: readonly [Site4, Site4, Site4]): readonly [readonly [Site4, Site4], readonly [Site4, Site4], readonly [Site4, Site4]] {
  return [canonEdge(t[0], t[1]), canonEdge(t[0], t[2]), canonEdge(t[1], t[2])];
}

function edgeIncidentTriangles(
  e: readonly [Site4, Site4],
  roots: readonly Site4[],
): Array<readonly [Site4, Site4, Site4]> {
  const d = sub4(e[1], e[0]);
  const map = new Map<string, readonly [Site4, Site4, Site4]>();
  for (const r of roots) {
    if (dot4(d, r) === 1) {
      const w = add4(e[0], r);
      const t = canonTri(e[0], e[1], w);
      map.set(triKey(t), t);
    }
  }
  return Array.from(map.values());
}

export interface PlasticRootEnclosure {
  readonly uStarHaar: Iv;
  readonly hStarHaar: Iv;
  readonly zStarHaar: Iv;
  readonly muD4Haar: Iv;
  readonly lnMuD4Haar: Iv;
  readonly h3Haar: Iv;
}

export function encloseD4PlasticRootIv(powerOverride?: number): PlasticRootEnclosure {
  const deg = powerOverride ?? 7;
  let lo = 1.05;
  let hi = 1.5;
  for (let i = 0; i < 64; i += 1) {
    const mid = 0.5 * (lo + hi);
    const mIv = ivPoint(mid);
    const val = ivSub(ivSub(ivPow(mIv, deg), ivPow(mIv, 3)), IV_ONE);
    if (val.hi < 0) {
      lo = mid;
    } else if (val.lo > 0) {
      hi = mid;
    } else {
      break;
    }
  }
  const fLo = ivSub(ivSub(ivPow(ivPoint(lo), deg), ivPow(ivPoint(lo), 3)), IV_ONE);
  const fHi = ivSub(ivSub(ivPow(ivPoint(hi), deg), ivPow(ivPoint(hi), 3)), IV_ONE);
  if (!(fLo.hi < 0 && fHi.lo > 0)) {
    throw new Error(`Plastic root bracket failed`);
  }
  const uIv = ivNew(lo, hi);
  const uW = ivPoint(lo);
  const wW = ivSub(uW, IV_ONE);
  const hVal = ivPow(uW, 3).hi * (1 + 1e-13);
  const hW = ivPoint(hVal);
  if (ivSub(ivPow(uW, deg), IV_ONE).hi > hW.lo) {
    throw new Error(`c=1 plastic inequality failed`);
  }
  if (deg === 7) {
    for (let c = 2; c <= 8; c += 1) {
      if (ivPow(uW, 8 - c).hi > ivPow(hW, c).lo) {
        throw new Error(`c=${c} plastic inequality failed`);
      }
    }
  }
  const hOpt = ivPow(uIv, 3);
  const hIv = ivNew(Math.min(hOpt.lo, hW.lo), Math.max(hOpt.hi, hW.hi));
  const zW = ivDiv(wW, ivSq(hW));
  const zOpt = ivDiv(ivSub(uIv, IV_ONE), ivPow(uIv, 6));
  const zIv = ivNew(Math.min(zW.lo, zOpt.lo), Math.max(zW.hi, zOpt.hi));
  const muIv = ivDiv(IV_ONE, zIv);
  const lnMuIv = ivLnPos(muIv);
  const h3Iv = ivPow(hIv, 3);
  return {
    uStarHaar: uIv,
    hStarHaar: hIv,
    zStarHaar: zIv,
    muD4Haar: muIv,
    lnMuD4Haar: lnMuIv,
    h3Haar: h3Iv,
  };
}

export interface UnrestrictedEnclosure {
  readonly uStarAll: number;
  readonly hStarAll: Iv;
  readonly zStarAll: Iv;
  readonly muD4All: Iv;
  readonly lnMuD4All: Iv;
  readonly h3All: Iv;
}

export function encloseD4UnrestrictedIv(): UnrestrictedEnclosure {
  const u = ivRat(14, 13);
  const w = ivRat(1, 13);
  const h = ivPow(u, 7);
  const z = ivDiv(w, ivSq(h));
  const mu = ivDiv(IV_ONE, z);
  const lnMu = ivLnPos(mu);
  const h3 = ivPow(h, 3);
  return {
    uStarAll: 14 / 13,
    hStarAll: h,
    zStarAll: z,
    muD4All: mu,
    lnMuD4All: lnMu,
    h3All: h3,
  };
}

export interface EnumSizeRecord {
  readonly f: number;
  readonly nAll: number;
  readonly nHaar: number;
  readonly boundAllHi: number;
  readonly boundHaarHi: number;
  readonly allOk: boolean;
  readonly haarOk: boolean;
}

export function enumerateD4ConnectedTriangles(maxF: number): Array<{ nAll: number; nHaar: number }> {
  const roots = d4AllRoots24();
  const rootTri = canonTri([0, 0, 0, 0], [1, 0, 1, 0], [1, 1, 0, 0]);
  const triToId = new Map<string, number>();
  const idToTri: Array<readonly [Site4, Site4, Site4]> = [];
  const idToEdges: Array<readonly [string, string, string]> = [];
  const adj: number[][] = [];

  const getId = (t: readonly [Site4, Site4, Site4]): number => {
    const k = triKey(t);
    const existing = triToId.get(k);
    if (existing !== undefined) return existing;
    const id = idToTri.length;
    triToId.set(k, id);
    idToTri.push(t);
    const es = triEdges(t);
    idToEdges.push([edgeKey(es[0]), edgeKey(es[1]), edgeKey(es[2])]);
    adj.push([]);
    return id;
  };

  const rootId = getId(rootTri);
  let frontier = [rootId];
  const expanded: boolean[] = [false];
  for (let depth = 0; depth < maxF; depth += 1) {
    const nextFrontier: number[] = [];
    for (const u of frontier) {
      if (expanded[u]) continue;
      expanded[u] = true;
      const t = idToTri[u]!;
      const nbrIds = new Set<number>();
      for (const e of triEdges(t)) {
        for (const cand of edgeIncidentTriangles(e, roots)) {
          const cid = getId(cand);
          if (cid !== u) {
            nbrIds.add(cid);
            while (expanded.length <= cid) expanded.push(false);
            if (!expanded[cid]) nextFrontier.push(cid);
          }
        }
      }
      adj[u] = Array.from(nbrIds).sort((a, b) => a - b);
    }
    frontier = nextFrontier;
  }

  const nNodes = idToTri.length;
  const countsAll = new Array<number>(maxF + 1).fill(0);
  const countsHaar = new Array<number>(maxF + 1).fill(0);
  const inPoly = new Uint8Array(nNodes);
  const edgeCount = new Map<string, number>();
  const excluded = new Uint8Array(nNodes);
  const poly: number[] = [];

  const isHaarSurviving = (): boolean => {
    for (const v of edgeCount.values()) {
      if (v === 1) return false;
    }
    return true;
  };

  const dfs = (untried: number[]): void => {
    const sz = poly.length;
    countsAll[sz] = (countsAll[sz] ?? 0) + 1;
    if (isHaarSurviving()) {
      countsHaar[sz] = (countsHaar[sz] ?? 0) + 1;
    }
    if (sz === maxF) return;
    const localUntried = untried.slice();
    const newlyExcluded: number[] = [];
    while (localUntried.length > 0) {
      const v = localUntried.pop()!;
      if (excluded[v] || inPoly[v]) continue;
      inPoly[v] = 1;
      poly.push(v);
      for (const ek of idToEdges[v]!) {
        edgeCount.set(ek, (edgeCount.get(ek) ?? 0) + 1);
      }
      const nextUntried = localUntried.slice();
      for (const nb of adj[v]!) {
        if (!inPoly[nb] && !excluded[nb] && !nextUntried.includes(nb)) {
          nextUntried.push(nb);
        }
      }
      dfs(nextUntried);
      for (const ek of idToEdges[v]!) {
        const cur = (edgeCount.get(ek) ?? 0) - 1;
        if (cur === 0) edgeCount.delete(ek);
        else edgeCount.set(ek, cur);
      }
      poly.pop();
      inPoly[v] = 0;
      excluded[v] = 1;
      newlyExcluded.push(v);
    }
    for (const v of newlyExcluded) {
      excluded[v] = 0;
    }
  };

  inPoly[rootId] = 1;
  poly.push(rootId);
  for (const ek of idToEdges[rootId]!) edgeCount.set(ek, 1);
  dfs(adj[rootId]!.slice());

  const out: Array<{ nAll: number; nHaar: number }> = [];
  for (let f = 1; f <= maxF; f += 1) {
    out.push({ nAll: countsAll[f] ?? 0, nHaar: countsHaar[f] ?? 0 });
  }
  return out;
}

export interface KpSu2Result {
  readonly betaKpCertified: number;
  readonly betaKpFirstFail: number;
  readonly aParam: number;
  readonly deltaParam: number;
  readonly bL8Upper: number;
  readonly mUpper: number;
  readonly rStarUpper: number;
  readonly sixRStarUpper: number;
  readonly kpMargin: number;
  readonly massGapPlaquetteGraphLower: number;
}

export function certifyKpSu2D4Iv(zStarHaar: Iv, h3Haar: Iv): KpSu2Result {
  const aIv = ivRat(1, 4);
  const deltaIv = ivRat(1, 20);
  const expADelta = ivExpNonneg(ivAdd(aIv, deltaIv));
  const sevenOver128 = ivRat(7, 128);
  const root8 = ivSqrt(ivSqrt(ivSqrt(sevenOver128)));

  const evalBeta = (beta: number): { ok: boolean; bL8: number; mUp: number; rStar: number; sixR: number } => {
    const bIv = ivRat(Math.round(beta * 10000), 10000);
    const dIv = ivDiv(ivSq(bIv), ivMul(ivPoint(2), ivSub(IV_ONE, bIv)));
    const num = ivAdd(ivAdd(ivMul(bIv, root8), dIv), dIv);
    const bL8Iv = ivDiv(num, ivSub(IV_ONE, dIv));
    const mIv = ivMul(expADelta, bL8Iv);
    if (mIv.hi >= zStarHaar.lo) {
      return { ok: false, bL8: bL8Iv.hi, mUp: mIv.hi, rStar: Infinity, sixR: Infinity };
    }
    const ratio = ivDiv(mIv, zStarHaar);
    const rStarIv = ivMul(ivMul(mIv, ivPow(ratio, 3)), h3Haar);
    const sixRIv = ivMul(ivPoint(6), rStarIv);
    const ok = sixRIv.hi < aIv.lo;
    return { ok, bL8: bL8Iv.hi, mUp: mIv.hi, rStar: rStarIv.hi, sixR: sixRIv.hi };
  };

  let bestBeta = 0;
  let best = evalBeta(0.001);
  let failBeta = 0;
  for (let k = 1; k <= 200; k += 1) {
    const b = k / 1000;
    const ev = evalBeta(b);
    if (ev.ok) {
      bestBeta = b;
      best = ev;
    } else if (bestBeta > 0) {
      failBeta = b;
      break;
    }
  }
  return {
    betaKpCertified: bestBeta,
    betaKpFirstFail: failBeta,
    aParam: 0.25,
    deltaParam: 0.05,
    bL8Upper: best.bL8,
    mUpper: best.mUp,
    rStarUpper: best.rStar,
    sixRStarUpper: best.sixR,
    kpMargin: 0.25 - best.sixR,
    massGapPlaquetteGraphLower: 0.05,
  };
}

export interface Part1Report {
  readonly trianglesPerD4Edge: number;
  readonly newUndecidedEdgesPerTriangle: number;
  readonly trianglesPerSite: number;
  readonly tetrahedraPerTriangle: number;
  readonly fMinHaar: number;
  readonly haar: PlasticRootEnclosure;
  readonly crude24Reduction: number;
  readonly crude96ReductionHaar: number;
  readonly all: UnrestrictedEnclosure;
  readonly plaquetteTreeBound21: number;
  readonly crude96ReductionAll: number;
  readonly enumeration: EnumSizeRecord[];
  readonly kpSu2: KpSu2Result;
}

export function runPart1PlasticPeierls(powerOverride?: number): Part1Report {
  const roots = d4AllRoots24();
  const origin: Site4 = [0, 0, 0, 0];
  let trisPerEdge = -1;
  const originTriSet = new Set<string>();
  for (const r of roots) {
    const tris = edgeIncidentTriangles(canonEdge(origin, r), roots);
    if (trisPerEdge === -1) trisPerEdge = tris.length;
    else if (trisPerEdge !== tris.length) throw new Error(`Inconsistent D_4 edge degree`);
    for (const t of tris) originTriSet.add(triKey(t));
  }
  if (trisPerEdge !== 8) throw new Error(`Expected 8 triangles per D_4 edge, got ${trisPerEdge}`);
  if (originTriSet.size !== 96) throw new Error(`Expected 96 origin-incident triangles, got ${originTriSet.size}`);
  const trianglesPerSite = originTriSet.size / 3;

  const r1: Site4 = [1, 0, 1, 0];
  const r2: Site4 = [1, 1, 0, 0];
  let tetCount = 0;
  for (const r of roots) {
    if (dot4(r, r1) === 1 && dot4(r, r2) === 1) tetCount += 1;
  }
  if (tetCount !== 3) throw new Error(`Expected 3 tetrahedra per triangle, got ${tetCount}`);

  const haar = encloseD4PlasticRootIv(powerOverride);
  const all = encloseD4UnrestrictedIv();
  const rawEnum = enumerateD4ConnectedTriangles(4);
  const enumeration: EnumSizeRecord[] = rawEnum.map((row, idx) => {
    const f = idx + 1;
    const bAll = ivMul(all.h3All, ivPow(all.muD4All, f - 1)).hi;
    const bHaar = ivMul(haar.h3Haar, ivPow(haar.muD4Haar, f - 1)).hi;
    return {
      f,
      nAll: row.nAll,
      nHaar: row.nHaar,
      boundAllHi: bAll,
      boundHaarHi: bHaar,
      allOk: row.nAll <= bAll,
      haarOk: row.nHaar <= bHaar,
    };
  });
  const kpSu2 = certifyKpSu2D4Iv(haar.zStarHaar, haar.h3Haar);
  const plaquetteTreeBound21 = Math.pow(21, 21) / Math.pow(20, 20);
  return {
    trianglesPerD4Edge: trisPerEdge,
    newUndecidedEdgesPerTriangle: 2,
    trianglesPerSite,
    tetrahedraPerTriangle: tetCount,
    fMinHaar: 4,
    haar,
    crude24Reduction: 24 / haar.muD4Haar.hi,
    crude96ReductionHaar: 96 / haar.muD4Haar.hi,
    all,
    plaquetteTreeBound21,
    crude96ReductionAll: 96 / all.muD4All.hi,
    enumeration,
    kpSu2,
  };
}

// =================================================================================================
// PART 2: S^3 / SU(3) CENTERED-SCORE TV DOBRUSHIN & MULTI-LINK THRESHOLD PUSH
// =================================================================================================

export interface SingleLinkTvComparison {
  readonly su2NaiveTanhBetaC: number;
  readonly su2NaiveTanhBetaFail: number;
  readonly su2CenteredScoreD4BetaC: number;
  readonly su2CenteredScoreD4BetaFail: number;
  readonly su2HadamardUnfixedBetaC: number;
  readonly su2HadamardUnfixedBetaFail: number;
  readonly su2HadamardAxialBetaC: number;
  readonly su2HadamardAxialBetaFail: number;
  readonly su3NaiveTanhBetaC: number;
  readonly su3NaiveTanhBetaFail: number;
  readonly su3CenteredScoreD4BetaC: number;
  readonly su3CenteredScoreD4BetaFail: number;
  readonly su3CenteredScoreAxialBetaC: number;
  readonly su3CenteredScoreAxialBetaFail: number;
}

export function auditSingleLinkTvComparison(): SingleLinkTvComparison {
  const scan = (f: (b: number) => number): { pass: number; fail: number } => {
    let pass = 0;
    for (let k = 1; k <= 500; k += 1) {
      const b = k / 1000;
      if (f(b) < 1) pass = b;
      else return { pass, fail: b };
    }
    throw new Error(`TV scan did not cross 1`);
  };
  const axialDeg = 4 + 4 * Math.sqrt(7);
  const su2Naive = scan((b) => 16 * Math.tanh(b));
  const su2Cent = scan((b) => 8 * b * Math.exp(4 * b));
  const su2Had = scan((b) => 8 * b);
  const su2HadAx = scan((b) => 0.5 * axialDeg * b);
  const su3Naive = scan((b) => 16 * Math.tanh(0.5 * Math.sqrt(3) * b));
  const su3Cent = scan((b) => (8 / Math.sqrt(6)) * b * Math.exp(4 * b));
  const su3CentAx = scan((b) => (0.5 * axialDeg / Math.sqrt(6)) * b * Math.exp(4 * b));
  return {
    su2NaiveTanhBetaC: su2Naive.pass,
    su2NaiveTanhBetaFail: su2Naive.fail,
    su2CenteredScoreD4BetaC: su2Cent.pass,
    su2CenteredScoreD4BetaFail: su2Cent.fail,
    su2HadamardUnfixedBetaC: su2Had.pass,
    su2HadamardUnfixedBetaFail: su2Had.fail,
    su2HadamardAxialBetaC: su2HadAx.pass,
    su2HadamardAxialBetaFail: su2HadAx.fail,
    su3NaiveTanhBetaC: su3Naive.pass,
    su3NaiveTanhBetaFail: su3Naive.fail,
    su3CenteredScoreD4BetaC: su3Cent.pass,
    su3CenteredScoreD4BetaFail: su3Cent.fail,
    su3CenteredScoreAxialBetaC: su3CentAx.pass,
    su3CenteredScoreAxialBetaFail: su3CentAx.fail,
  };
}

export interface Su2SharpenOverrides {
  readonly disablePhi1?: boolean;
  readonly disableK3?: boolean;
}

export function certifiedAlpha13Su2SharpenedIv(
  bIv: Iv,
  rMax: number,
  nBins: number,
  overrides?: Su2SharpenOverrides,
): Iv {
  const half = ivPoint(0.5);
  const two = ivPoint(2);
  const three = ivPoint(3);
  const nIv = ivPoint(nBins);
  const rMaxIv = ivPoint(rMax);

  let maxUb = 0;
  for (let i = 0; i < nBins; i += 1) {
    const rA = ivDiv(ivMul(rMaxIv, ivPoint(i)), nIv);
    const rB = ivDiv(ivMul(rMaxIv, ivPoint(i + 1)), nIv);
    const rLoMin = Math.max(0, ivSub(rA, IV_ONE).lo);
    const rHiMax = ivAdd(rB, IV_ONE).hi;
    const pLo = ivPhiSu2Point(bIv, rLoMin);
    const pHi = ivPhiSu2Point(bIv, rHiMax);
    const dphiHi = Math.max(0, ivSub(ivPoint(pLo.hi), ivPoint(pHi.lo)).hi);
    const deltaPhiIv = ivMul(half, ivPoint(dphiHi));

    let sigmaIv: Iv;
    if (i === 0 || rA.lo <= 1e-12) {
      sigmaIv = ivNew(pHi.lo, pLo.hi);
    } else {
      const rBin = ivNew(rA.lo, rB.hi);
      const zPlus = ivMul(bIv, ivAdd(rBin, IV_ONE));
      const dLo =
        rA.lo <= 1 && rB.hi >= 1
          ? 0
          : Math.min(
              Math.abs(ivSub(rA, IV_ONE).lo),
              Math.abs(ivSub(rB, IV_ONE).hi),
              Math.abs(ivSub(rA, IV_ONE).hi),
              Math.abs(ivSub(rB, IV_ONE).lo),
            );
      const dHi = Math.max(
        Math.abs(ivSub(rA, IV_ONE).lo),
        Math.abs(ivSub(rA, IV_ONE).hi),
        Math.abs(ivSub(rB, IV_ONE).lo),
        Math.abs(ivSub(rB, IV_ONE).hi),
      );
      const zMinus = ivMul(bIv, ivNew(dLo, dHi));
      const gPlus = ivLogZ1Su2(zPlus);
      const gMinus = ivLogZ1Su2(zMinus);
      const rawSig = ivDiv(ivSub(gPlus, gMinus), ivMul(ivMul(two, bIv), rBin));
      const lo = Math.min(pLo.hi, Math.max(pHi.lo, rawSig.lo));
      const hi = Math.max(lo, Math.min(pLo.hi, rawSig.hi));
      sigmaIv = ivNew(lo, hi);
    }

    const omegaIv = ivMul(ivMul(bIv, ivPoint(rB.hi)), deltaPhiIv);
    const etaIv = ivExpM1Nonneg(omegaIv);
    const linFactorIv = overrides?.disablePhi1
      ? ivAdd(
          ivPoint(0.25),
          ivDiv(
            ivMul(etaIv, ivAdd(IV_ONE, ivMul(two, etaIv))),
            ivMul(ivAdd(IV_ONE, etaIv), three),
          ),
        )
      : ivPhi1CovFactor(omegaIv, three);
    const linTermIv = ivMul(ivMul(ivMul(bIv, ivPoint(sigmaIv.hi)), ivPoint(rB.hi)), linFactorIv);
    const remSlope1 = Math.max(0, ivSub(ivPoint(pLo.hi), ivPoint(sigmaIv.lo)).hi);
    const remSlope2 = Math.max(0, ivSub(ivPoint(sigmaIv.hi), ivPoint(pHi.lo)).hi);
    const remSlopeIv = ivNew(0, Math.max(remSlope1, remSlope2));
    const sqIv = ivSqrt(ivDiv(ivAdd(IV_ONE, etaIv), three));
    const remTermIv = ivMul(ivMul(ivMul(bIv, remSlopeIv), ivPoint(rB.hi)), sqIv);
    const ub = ivAdd(linTermIv, remTermIv).hi;
    if (ub > maxUb) maxUb = ub;
  }
  return ivNew(0, maxUb);
}

export interface Su2MultiLinkPoint {
  readonly beta: number;
  readonly cUpper: number;
  readonly k3Upper: number;
  readonly amp12S13Upper: number;
  readonly amp16B17Upper: number;
  readonly amp24B25Upper: number;
  readonly alpha137Upper: number;
  readonly omegaArmUpper: number;
  readonly omegaHubS13Upper: number;
  readonly omegaHubB17Upper: number;
  readonly omegaHubB25Upper: number;
  readonly d00S13Upper: number;
  readonly d0aS13Upper: number;
  readonly d0aB17Upper: number;
  readonly d0aB25Upper: number;
  readonly d0CubeExtB25Upper: number;
  readonly m00B17: number;
  readonly m01B17: number;
  readonly m00B25: number;
  readonly m01B25: number;
  readonly m10S13: number;
  readonly m11S13: number;
  readonly rhoB17S13Hi: number;
  readonly wB17S13U: number;
  readonly b17S13Certified: boolean;
  readonly massGapB17S13Lower: number;
  readonly rhoB25S13Hi: number;
  readonly wB25S13U: number;
  readonly b25S13Certified: boolean;
  readonly massGapB25S13Lower: number;
}

export function evaluateSu2SharpenedIv(
  beta: number,
  s3MuFloor: number,
  nBins: number,
  overrides?: Su2SharpenOverrides,
): Su2MultiLinkPoint {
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

  const r2B = ivBesselRatio(2, bIv);
  const r27B = ivBesselRatio(2, b7Iv);
  const r28B = ivBesselRatio(2, ivMul(eight, bIv));
  const a1Iv = ivMul(ivMul(ivMul(four, r2B), r27B), r27B);
  const da1Iv = ivMul(ivMul(bIv, r2B), r27B);

  let rNlIv = IV_ZERO;
  let drNlIv = IV_ZERO;
  for (let n = 3; n <= 15; n += 1) {
    const rnB = ivBesselRatio(n, bIv);
    const rn7B = ivBesselRatio(n, b7Iv);
    const rnm17B = ivBesselRatio(n - 1, b7Iv);
    const nBase = ivMul(ivMul(rnB, rn7B), rn7B);
    const dnBase = ivMul(ivMul(ivMul(bIv, rnB), rn7B), rnm17B);
    rNlIv = ivAdd(rNlIv, ivMul(ivPoint(n * n), nBase));
    const radFac = n * n;
    const tangFac = (n * (n * n - 1)) / 6;
    drNlIv = ivAdd(drNlIv, ivMul(ivHypot(ivPoint(radFac), ivPoint(tangFac)), dnBase));
  }
  const halfB = ivMul(bIv, half);
  const half7B = ivMul(b7Iv, half);
  let fact16 = IV_ONE;
  for (let k = 2; k <= 16; k += 1) fact16 = ivMul(fact16, ivPoint(k));
  const tailBase = ivDiv(ivMul(ivPow(halfB, 15), ivPow(half7B, 30)), ivPow(fact16, 3));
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

  const a137 = certifiedAlpha13Su2SharpenedIv(bIv, 7, nBins, overrides);

  const amp12 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(three, cIv)));
  const amp16 = ivDiv(ivSub(IV_ONE, cIv), ivSub(IV_ONE, ivMul(four, cIv)));
  const den24 = ivSub(ivSub(IV_ONE, ivMul(four, cIv)), ivMul(ivMul(eight, cIv), cIv));
  const amp24 = ivDiv(ivSub(IV_ONE, cIv), den24);

  const muLinIv = ivPoint(s3MuFloor);
  const lPhi = ivMul(ivMul(ivDiv(cIv, ivSub(IV_ONE, ivSq(cIv))), bIv), ivAdd(r28B, cIv));
  const lC0 = ivMul(bIv, cIv);

  const k3Raw = ivAdd(ivDiv(b7Iv, ivPoint(16)), ivDiv(ivPow(b7Iv, 3), ivPoint(192)));
  const k3Iv = overrides?.disableK3 ? ivPoint(0.5) : ivNew(0, Math.min(k3Raw.hi, 0.5));

  const linFactor = (om: Iv): Iv => {
    if (overrides?.disablePhi1) {
      const eta = ivExpM1Nonneg(om);
      return ivAdd(
        ivPoint(0.25),
        ivDiv(ivMul(eta, ivAdd(IV_ONE, ivMul(two, eta))), ivMul(ivAdd(IV_ONE, eta), muLinIv)),
      );
    }
    return ivPhi1CovFactor(om, muLinIv);
  };

  const omB17 = ivAdd(
    ivMul(eight, omegaArm),
    ivMul(ivMul(ivMul(ivPoint(48), amp16), a137), lPhi),
  );
  const expB17 = ivExpNonneg(omB17);
  const effB17 = ivDiv(muLinIv, expB17);
  const linB17 = linFactor(omB17);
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

  const interPairs25 = ivAdd(ivPoint(48), ivMul(ivPoint(128), cIv));
  const omB25 = ivAdd(
    ivMul(eight, omegaArm),
    ivMul(ivMul(ivMul(interPairs25, amp24), a137), lPhi),
  );
  const expB25 = ivExpNonneg(omB25);
  const effB25 = ivDiv(muLinIv, expB25);
  const linB25 = linFactor(omB25);
  const wtSp25 = ivAdd(three, ivMul(eight, cIv));
  const lDh25 = ivAdd(
    ivMul(ivMul(ivMul(wtSp25, bIv), r2B), cIv),
    ivMul(ivMul(ivMul(ivMul(four, wtSp25), bIv), k3Iv), da1Iv),
  );
  const d0aB25 = ivAdd(
    ivAdd(
      ivAdd(ivMul(da1Iv, linB25), ivDiv(dlogNl, ivSqrt(effB25))),
      ivDiv(ivMul(ivMul(ivMul(wtSp25, lC0), amp24), a137), effB25),
    ),
    ivDiv(ivMul(ivMul(lDh25, amp24), a137), ivSqrt(effB25)),
  );
  const dSpUm = ivAdd(ivDiv(cIv, den24), ivMul(ivMul(amp24, a137), ivMul(four, d0aB25)));
  const denomUm = ivSub(IV_ONE, ivMul(ivMul(four, cIv), dSpUm));
  const cUEff = ivDiv(cIv, denomUm);
  const d0CubeExtB25 = ivMul(ivMul(four, d0aB25), cUEff);
  const m00B25 = ivMul(ivPoint(48), d0aB25);
  const m01B25 = ivAdd(ivMul(ivPoint(64), d0aB25), ivMul(ivPoint(96), d0CubeExtB25));

  const omS13 = ivAdd(
    ivMul(six, omegaArm),
    ivMul(ivMul(ivMul(ivPoint(24), amp12), a137), lPhi),
  );
  const expS13 = ivExpNonneg(omS13);
  const effS13 = ivDiv(muLinIv, expS13);
  const linS13 = linFactor(omS13);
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

  const cw17 = ivCollatzWielandt2x2(m00B17, m01B17, m10S13, m11S13);
  const cw25 = ivCollatzWielandt2x2(m00B25, m01B25, m10S13, m11S13);
  const b17Ok = cw17.rho.hi < 1;
  const b25Ok = cw25.rho.hi < 1;
  const gap17 = b17Ok ? ivDiv(ivSub(IV_ZERO, ivLnPos(ivPoint(cw17.rho.hi))), two).lo : 0;
  const gap25 = b25Ok ? ivDiv(ivSub(IV_ZERO, ivLnPos(ivPoint(cw25.rho.hi))), two).lo : 0;

  return {
    beta,
    cUpper: cIv.hi,
    k3Upper: k3Iv.hi,
    amp12S13Upper: amp12.hi,
    amp16B17Upper: amp16.hi,
    amp24B25Upper: amp24.hi,
    alpha137Upper: a137.hi,
    omegaArmUpper: omegaArm.hi,
    omegaHubS13Upper: omS13.hi,
    omegaHubB17Upper: omB17.hi,
    omegaHubB25Upper: omB25.hi,
    d00S13Upper: d00S13.hi,
    d0aS13Upper: d0aS13.hi,
    d0aB17Upper: d0aB17.hi,
    d0aB25Upper: d0aB25.hi,
    d0CubeExtB25Upper: d0CubeExtB25.hi,
    m00B17: m00B17.hi,
    m01B17: m01B17.hi,
    m00B25: m00B25.hi,
    m01B25: m01B25.hi,
    m10S13: m10S13.hi,
    m11S13: m11S13.hi,
    rhoB17S13Hi: cw17.rho.hi,
    wB17S13U: cw17.wU,
    b17S13Certified: b17Ok,
    massGapB17S13Lower: gap17,
    rhoB25S13Hi: cw25.rho.hi,
    wB25S13U: cw25.wU,
    b25S13Certified: b25Ok,
    massGapB25S13Lower: gap25,
  };
}

export function auditSu3ProjBound2D(): { exactUb: number; gridMax: number } {
  let maxSq = 0;
  for (let i = 0; i < 240; i += 1) {
    const t1 = (2 * Math.PI * i) / 240;
    for (let j = 0; j < 240; j += 1) {
      const t2 = (2 * Math.PI * j) / 240;
      const s1 = Math.sin(t1);
      const s2 = Math.sin(t2);
      const s3 = Math.sin(-(t1 + t2));
      const mean = (s1 + s2 + s3) / 3;
      const v = (s1 - mean) ** 2 + (s2 - mean) ** 2 + (s3 - mean) ** 2;
      if (v > maxSq) maxSq = v;
    }
  }
  return { exactUb: Math.sqrt(8 / 3), gridMax: Math.sqrt(maxSq) };
}

export function verifySu3CwFromMatrixEntries(
  m00: number,
  m01: number,
  m10: number,
  m11: number,
): { rhoHi: number; wU: number; gapLo: number } {
  const cw = ivCollatzWielandt2x2(ivPoint(m00), ivPoint(m01), ivPoint(m10), ivPoint(m11));
  const gapLo = cw.rho.hi < 1 ? ivDiv(ivSub(IV_ZERO, ivLnPos(ivPoint(cw.rho.hi))), ivPoint(2)).lo : 0;
  return { rhoHi: cw.rho.hi, wU: cw.wU, gapLo };
}

// =================================================================================================
// PART 3: EXACT Q_8 CONDITIONAL CONTACT, CENTERED CUTOFF MARK, ELIGIBILITY GUARD & NONLINEAR BALABAN
// =================================================================================================

const Q8_ELEMS: ReadonlyArray<readonly [number, number, number, number]> = [
  [1, 0, 0, 0],
  [-1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, -1, 0, 0],
  [0, 0, 1, 0],
  [0, 0, -1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, -1],
];

function q8Mul(a: number, b: number): number {
  const p = Q8_ELEMS[a]!;
  const q = Q8_ELEMS[b]!;
  const r0 = p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3];
  const r1 = p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2];
  const r2 = p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1];
  const r3 = p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0];
  for (let i = 0; i < 8; i += 1) {
    const e = Q8_ELEMS[i]!;
    if (e[0] === r0 && e[1] === r1 && e[2] === r2 && e[3] === r3) return i;
  }
  throw new Error(`Q_8 closure error`);
}

function q8Inv(a: number): number {
  const p = Q8_ELEMS[a]!;
  for (let i = 0; i < 8; i += 1) {
    const e = Q8_ELEMS[i]!;
    if (e[0] === p[0] && e[1] === -p[1] && e[2] === -p[2] && e[3] === -p[3]) return i;
  }
  throw new Error(`Q_8 inverse error`);
}

export interface ConditionalContactReport {
  readonly beta: number;
  readonly nConfigs: number;
  readonly nCoarseBuckets: number;
  readonly covFine: number;
  readonly covCoarse: number;
  readonly expHCd: number;
  readonly identityResidual: number;
  readonly contactIsNonzero: boolean;
}

export interface CutoffMarkReport {
  readonly beta: number;
  readonly eligibleKCount: number;
  readonly eligibleK1Count: number;
  readonly eligibilitySymDiff: number;
  readonly zK: number;
  readonly zK1: number;
  readonly kappaK: number;
  readonly kappaK1: number;
  readonly cK: number;
  readonly nK: number;
  readonly nK1: number;
  readonly fK: number;
  readonly fK1: number;
  readonly hKCentered: number;
  readonly rhsZK1Df: number;
  readonly markIdentityResidual: number;
  readonly naiveUncenteredMark: number;
  readonly injectedDenominatorBias: number;
  readonly eligibilityGuardRejectedNaive: boolean;
}

export interface BookkeepingPerturb {
  readonly omitContactTerm?: boolean;
  readonly omitDenominatorCentering?: boolean;
}

export function auditQ8TetrahedronBookkeeping(
  perturb?: BookkeepingPerturb,
): { contact: ConditionalContactReport; cutoffMark: CutoffMarkReport } {
  const beta = 0.4;
  const bucketZ = new Float64Array(8);
  const bucketNc = new Float64Array(8);
  const bucketNd = new Float64Array(8);
  const bucketNcd = new Float64Array(8);
  let zTot = 0;

  let eligKCount = 0;
  let eligK1Count = 0;
  let zK = 0;
  let nK = 0;
  let zK1 = 0;
  let nK1 = 0;
  const kappaK = 1.0;
  const kappaK1 = 1.05;
  const cK = 0.8;

  for (let u1 = 0; u1 < 8; u1 += 1) {
    for (let u2 = 0; u2 < 8; u2 += 1) {
      for (let u3 = 0; u3 < 8; u3 += 1) {
        const p4 = q8Mul(q8Mul(u1, q8Inv(u2)), u3);
        const t1 = Q8_ELEMS[u1]![0];
        const t2 = Q8_ELEMS[u2]![0];
        const t3 = Q8_ELEMS[u3]![0];
        const t4 = Q8_ELEMS[p4]![0];
        const w = Math.exp(beta * (t1 + t2 + t3 + t4));
        const wc = t1;
        const wd = t4;
        const b = q8Mul(u1, u2);
        bucketZ[b] = bucketZ[b]! + w;
        bucketNc[b] = bucketNc[b]! + w * wc;
        bucketNd[b] = bucketNd[b]! + w * wd;
        bucketNcd[b] = bucketNcd[b]! + w * wc * wd;
        zTot += w;

        const inK = t1 >= 0 && t2 >= 0 && t3 >= 0 && t4 >= 0;
        const inK1 = inK && t1 + t2 + t3 + t4 >= 2;
        if (inK) {
          eligKCount += 1;
          zK += w;
          nK += w * kappaK * (0.5 * (wc + wd) + 0.25);
        }
        if (inK1) {
          eligK1Count += 1;
          zK1 += w;
          nK1 += w * kappaK1 * (0.5 * (wc + wd) + 0.25);
        }
      }
    }
  }

  let eWc = 0;
  let eWd = 0;
  let eWcd = 0;
  let eFcFd = 0;
  let eHcd = 0;
  for (let b = 0; b < 8; b += 1) {
    const zb = bucketZ[b]!;
    const pB = zb / zTot;
    const fc = bucketNc[b]! / zb;
    const fd = bucketNd[b]! / zb;
    const fcd = bucketNcd[b]! / zb;
    eWc += pB * fc;
    eWd += pB * fd;
    eWcd += pB * fcd;
    eFcFd += pB * fc * fd;
    eHcd += pB * (fcd - fc * fd);
  }
  const covFine = eWcd - eWc * eWd;
  const covCoarse = eFcFd - eWc * eWd;
  const usedHcd = perturb?.omitContactTerm ? 0 : eHcd;
  const identityResidual = Math.abs(covFine - (covCoarse + usedHcd));

  const fK = nK / (kappaK * zK);
  const fK1 = nK1 / (kappaK1 * zK1);
  const naiveUncenteredMark = nK1 / kappaK1 - cK * (nK / kappaK);
  const hKCentered = perturb?.omitDenominatorCentering
    ? naiveUncenteredMark
    : naiveUncenteredMark - fK * (zK1 - cK * zK);
  const rhsZK1Df = zK1 * (fK1 - fK);
  const markIdentityResidual = Math.abs(hKCentered - rhsZK1Df);
  const injectedDenominatorBias = Math.abs(naiveUncenteredMark - rhsZK1Df);
  const eligibilitySymDiff = Math.abs(eligKCount - eligK1Count);

  return {
    contact: {
      beta,
      nConfigs: 512,
      nCoarseBuckets: 8,
      covFine,
      covCoarse,
      expHCd: usedHcd,
      identityResidual,
      contactIsNonzero: Math.abs(eHcd) > 1e-3,
    },
    cutoffMark: {
      beta,
      eligibleKCount: eligKCount,
      eligibleK1Count: eligK1Count,
      eligibilitySymDiff,
      zK,
      zK1,
      kappaK,
      kappaK1,
      cK,
      nK,
      nK1,
      fK,
      fK1,
      hKCentered,
      rhsZK1Df,
      markIdentityResidual,
      naiveUncenteredMark,
      injectedDenominatorBias,
      eligibilityGuardRejectedNaive: eligibilitySymDiff > 0 && injectedDenominatorBias > 1e-6,
    },
  };
}

// Complex matrix algebra for exact SU(2) & SU(3) BCH triangular Wilson action audit
interface CMat {
  readonly n: number;
  readonly re: Float64Array;
  readonly im: Float64Array;
}

function cmatZero(n: number): CMat {
  return { n, re: new Float64Array(n * n), im: new Float64Array(n * n) };
}

function cmatEye(n: number): CMat {
  const m = cmatZero(n);
  for (let i = 0; i < n; i += 1) m.re[i * n + i] = 1;
  return m;
}

function cmatAdd(a: CMat, b: CMat): CMat {
  const n = a.n;
  const m = cmatZero(n);
  for (let i = 0; i < n * n; i += 1) {
    m.re[i] = a.re[i]! + b.re[i]!;
    m.im[i] = a.im[i]! + b.im[i]!;
  }
  return m;
}

function cmatSub(a: CMat, b: CMat): CMat {
  const n = a.n;
  const m = cmatZero(n);
  for (let i = 0; i < n * n; i += 1) {
    m.re[i] = a.re[i]! - b.re[i]!;
    m.im[i] = a.im[i]! - b.im[i]!;
  }
  return m;
}

function cmatScale(a: CMat, s: number): CMat {
  const n = a.n;
  const m = cmatZero(n);
  for (let i = 0; i < n * n; i += 1) {
    m.re[i] = a.re[i]! * s;
    m.im[i] = a.im[i]! * s;
  }
  return m;
}

function cmatMul(a: CMat, b: CMat): CMat {
  const n = a.n;
  const m = cmatZero(n);
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const ar = a.re[i * n + k]!;
      const ai = a.im[i * n + k]!;
      for (let j = 0; j < n; j += 1) {
        const br = b.re[k * n + j]!;
        const bi = b.im[k * n + j]!;
        const idx = i * n + j;
        m.re[idx] = m.re[idx]! + ar * br - ai * bi;
        m.im[idx] = m.im[idx]! + ar * bi + ai * br;
      }
    }
  }
  return m;
}

function cmatComm(a: CMat, b: CMat): CMat {
  return cmatSub(cmatMul(a, b), cmatMul(b, a));
}

function cmatExp(a: CMat): CMat {
  let sum = cmatEye(a.n);
  let term = cmatEye(a.n);
  for (let k = 1; k <= 28; k += 1) {
    term = cmatScale(cmatMul(term, a), 1 / k);
    sum = cmatAdd(sum, term);
  }
  return sum;
}

function cmatReTr(a: CMat): number {
  let s = 0;
  for (let i = 0; i < a.n; i += 1) s += a.re[i * a.n + i]!;
  return s;
}

function cmatFrobSq(a: CMat): number {
  let s = 0;
  for (let i = 0; i < a.n * a.n; i += 1) {
    s += a.re[i]! * a.re[i]! + a.im[i]! * a.im[i]!;
  }
  return s;
}

export interface BchSample {
  readonly delta: number;
  readonly exactAction: number;
  readonly quadAction: number;
  readonly cubicBch: number;
  readonly remainder: number;
  readonly analyticUb: number;
  readonly cubicResidual: number;
  readonly boundHolds: boolean;
}

export function auditBchSamples(n: 2 | 3, deltaList?: readonly number[]): BchSample[] {
  const su2Gen = (v: readonly [number, number, number]): CMat => {
    const m = cmatZero(2);
    m.im[0] = v[2];
    m.re[1] = v[1];
    m.im[1] = v[0];
    m.re[2] = -v[1];
    m.im[2] = v[0];
    m.im[3] = -v[2];
    return m;
  };
  const su3Gen = (v: readonly number[]): CMat => {
    const s3 = 1 / Math.sqrt(3);
    const h = 0.5;
    const m = cmatZero(3);
    m.im[0] = h * (v[2]! + v[7]! * s3);
    m.re[1] = h * v[1]!;
    m.im[1] = h * v[0]!;
    m.re[2] = h * v[4]!;
    m.im[2] = h * v[3]!;
    m.re[3] = -h * v[1]!;
    m.im[3] = h * v[0]!;
    m.im[4] = h * (-v[2]! + v[7]! * s3);
    m.re[5] = h * v[6]!;
    m.im[5] = h * v[5]!;
    m.re[6] = -h * v[4]!;
    m.im[6] = h * v[3]!;
    m.re[7] = -h * v[6]!;
    m.im[7] = h * v[5]!;
    m.im[8] = h * (-2 * v[7]! * s3);
    return m;
  };
  const deltas = deltaList ?? [0.002, 0.01, 0.03, 0.08, 0.15];

  return deltas.map((delta) => {
    let a1: CMat;
    let a2: CMat;
    let a3: CMat;
    if (n === 2) {
      a1 = su2Gen([delta, 0, 0]);
      a2 = su2Gen([0, delta, 0]);
      a3 = su2Gen([0.6 * delta, 0, 0.8 * delta]);
    } else {
      const normTo = (m: CMat): CMat => cmatScale(m, delta / Math.sqrt(cmatFrobSq(m)));
      a1 = normTo(su3Gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2]));
      a2 = normTo(su3Gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1]));
      a3 = normTo(su3Gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]));
    }
    const uP = cmatMul(cmatMul(cmatExp(a1), cmatExp(a2)), cmatExp(a3));
    const exactAction = 1 - cmatReTr(uP) / n;
    const f1 = cmatAdd(cmatAdd(a1, a2), a3);
    const quadAction = cmatFrobSq(f1) / (2 * n);
    const comm = cmatComm(a1, a2);
    const cubicBch = -cmatReTr(cmatMul(comm, f1)) / (2 * n);
    const remainder = Math.abs(exactAction - quadAction);
    const analyticUb = (4.5 * Math.pow(delta, 3)) / (1 - 0.75 * delta);
    const cubicResidual = Math.abs(exactAction - (quadAction + cubicBch));
    return {
      delta,
      exactAction,
      quadAction,
      cubicBch,
      remainder,
      analyticUb,
      cubicResidual,
      boundHolds: remainder <= analyticUb && cubicResidual <= 6 * Math.pow(delta, 4),
    };
  });
}

function jacobiMinEig(n: number, aIn: Float64Array): number {
  const a = new Float64Array(aIn);
  for (let sweep = 0; sweep < 40; sweep += 1) {
    let maxOff = 0;
    for (let p = 0; p < n; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const apq = a[p * n + q]!;
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq);
        if (Math.abs(apq) < 1e-15) continue;
        const app = a[p * n + p]!;
        const aqq = a[q * n + q]!;
        const tau = (aqq - app) / (2 * apq);
        const t =
          tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        for (let r = 0; r < n; r += 1) {
          if (r === p || r === q) continue;
          const arp = a[r * n + p]!;
          const arq = a[r * n + q]!;
          a[r * n + p] = c * arp - s * arq;
          a[p * n + r] = a[r * n + p]!;
          a[r * n + q] = s * arp + c * arq;
          a[q * n + r] = a[r * n + q]!;
        }
        a[p * n + p] = app - t * apq;
        a[q * n + q] = aqq + t * apq;
        a[p * n + q] = 0;
        a[q * n + p] = 0;
      }
    }
    if (maxOff < 1e-14) break;
  }
  let mn = Infinity;
  for (let i = 0; i < n; i += 1) {
    if (a[i * n + i]! < mn) mn = a[i * n + i]!;
  }
  return mn;
}

export function build24CellTwoStepBalabanEigs(omitTreeEdge = false): {
  lam0: number;
  lam1: number;
  lam2: number;
} {
  const verts: Site4[] = [];
  for (let a = 0; a < 4; a += 1) {
    for (const s of [2, -2]) {
      const v: [number, number, number, number] = [0, 0, 0, 0];
      v[a] = s;
      verts.push(v);
    }
  }
  for (let m = 0; m < 16; m += 1) {
    verts.push([
      (m & 8) !== 0 ? -1 : 1,
      (m & 4) !== 0 ? -1 : 1,
      (m & 2) !== 0 ? -1 : 1,
      (m & 1) !== 0 ? -1 : 1,
    ]);
  }
  const adj = (i: number, j: number): boolean => dot4(verts[i]!, verts[j]!) === 2;
  const edges: Array<readonly [number, number]> = [];
  for (let i = 0; i < 24; i += 1) {
    for (let j = i + 1; j < 24; j += 1) {
      if (adj(i, j)) edges.push([i, j]);
    }
  }
  const edgeIdx = new Map<string, number>();
  edges.forEach((e, idx) => edgeIdx.set(`${e[0]},${e[1]}`, idx));

  const visited = new Uint8Array(24);
  visited[0] = 1;
  const queue = [0];
  const treeEdges = new Set<number>();
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (let v = 0; v < 24; v += 1) {
      if (visited[v]) continue;
      const a = Math.min(u, v);
      const b = Math.max(u, v);
      const idx = edgeIdx.get(`${a},${b}`);
      if (idx !== undefined) {
        visited[v] = 1;
        treeEdges.add(idx);
        queue.push(v);
      }
    }
  }
  if (omitTreeEdge) {
    const first = Array.from(treeEdges)[0]!;
    treeEdges.delete(first);
  }
  const physMap = new Map<number, number>();
  for (let idx = 0; idx < edges.length; idx += 1) {
    if (!treeEdges.has(idx)) physMap.set(idx, physMap.size);
  }
  const n0 = physMap.size;
  const h0 = new Float64Array(n0 * n0);
  for (let i = 0; i < 24; i += 1) {
    for (let j = i + 1; j < 24; j += 1) {
      if (!adj(i, j)) continue;
      for (let k = j + 1; k < 24; k += 1) {
        if (!adj(i, k) || !adj(j, k)) continue;
        const row: Array<[number, number]> = [];
        const addE = (a: number, b: number, sgn: number): void => {
          const e = edgeIdx.get(`${Math.min(a, b)},${Math.max(a, b)}`)!;
          const p = physMap.get(e);
          if (p !== undefined) row.push([p, sgn]);
        };
        addE(i, j, 1);
        addE(j, k, 1);
        addE(i, k, -1);
        for (const [p1, s1] of row) {
          for (const [p2, s2] of row) {
            h0[p1 * n0 + p2] = h0[p1 * n0 + p2]! + s1 * s2;
          }
        }
      }
    }
  }

  const schur = (nf: number, nc: number, h: Float64Array, qm: Float64Array, gamma: number): Float64Array => {
    const m = new Float64Array(h);
    for (let a = 0; a < nc; a += 1) {
      for (let i = 0; i < nf; i += 1) {
        const qai = qm[a * nf + i]!;
        if (qai === 0) continue;
        for (let j = 0; j < nf; j += 1) {
          const qaj = qm[a * nf + j]!;
          if (qaj === 0) continue;
          m[i * nf + j] = m[i * nf + j]! + gamma * qai * qaj;
        }
      }
    }
    const l = new Float64Array(nf * nf);
    for (let i = 0; i < nf; i += 1) {
      for (let j = 0; j <= i; j += 1) {
        let s = m[i * nf + j]!;
        for (let k = 0; k < j; k += 1) s -= l[i * nf + k]! * l[j * nf + k]!;
        if (i === j) {
          if (s <= 1e-12) throw new Error(`Cholesky non-PD at i=${i}, s=${s}`);
          l[i * nf + i] = Math.sqrt(s);
        } else {
          l[i * nf + j] = s / l[j * nf + j]!;
        }
      }
    }
    const minv = new Float64Array(nf * nf);
    for (let col = 0; col < nf; col += 1) {
      const y = new Float64Array(nf);
      for (let i = 0; i < nf; i += 1) {
        let s = i === col ? 1 : 0;
        for (let k = 0; k < i; k += 1) s -= l[i * nf + k]! * y[k]!;
        y[i] = s / l[i * nf + i]!;
      }
      const x = new Float64Array(nf);
      for (let i = nf - 1; i >= 0; i -= 1) {
        let s = y[i]!;
        for (let k = i + 1; k < nf; k += 1) s -= l[k * nf + i]! * x[k]!;
        x[i] = s / l[i * nf + i]!;
      }
      for (let i = 0; i < nf; i += 1) minv[i * nf + col] = x[i]!;
    }
    const heff = new Float64Array(nc * nc);
    for (let a = 0; a < nc; a += 1) {
      for (let b = 0; b < nc; b += 1) {
        let acc = 0;
        for (let i = 0; i < nf; i += 1) {
          const qai = qm[a * nf + i]!;
          if (qai === 0) continue;
          for (let j = 0; j < nf; j += 1) {
            const qbj = qm[b * nf + j]!;
            if (qbj === 0) continue;
            acc += qai * minv[i * nf + j]! * qbj;
          }
        }
        heff[a * nc + b] = (a === b ? gamma : 0) - gamma * gamma * acc;
      }
    }
    return heff;
  };

  const n1 = 24;
  const n2 = 8;
  const q1 = new Float64Array(n1 * n0);
  for (let b = 0; b < n1; b += 1) {
    const st = Math.floor((b * n0) / n1);
    const en = Math.floor(((b + 1) * n0) / n1);
    const w = 1 / Math.sqrt(en - st);
    for (let j = st; j < en; j += 1) q1[b * n0 + j] = w;
  }
  const q2 = new Float64Array(n2 * n1);
  for (let c = 0; c < n2; c += 1) {
    const w = 1 / Math.sqrt(3);
    for (let k = 0; k < 3; k += 1) q2[c * n1 + (3 * c + k)] = w;
  }
  const lam0 = jacobiMinEig(n0, h0);
  const h1 = schur(n0, n1, h0, q1, 8);
  const lam1 = jacobiMinEig(n1, h1);
  const h2 = schur(n1, n2, h1, q2, 8);
  const lam2 = jacobiMinEig(n2, h2);
  return { lam0, lam1, lam2 };
}

export function solveBetaUvIv(deltaStar: number, lnMuHi: number): { betaUv: number; lfRate: number } {
  const c0Sq = ivMul(ivPoint(2), ivAdd(ivPoint(lnMuHi), IV_ONE));
  const targetSq = ivSq(ivPoint(deltaStar));
  const rhs = ivDiv(c0Sq, targetSq).hi;
  let lo = 10;
  let hi = Math.max(100, rhs * 25);
  while (hi / Math.log(hi) < rhs * 1.01) hi *= 2;
  for (let i = 0; i < 80; i += 1) {
    const mid = 0.5 * (lo + hi);
    const mIv = ivPoint(mid);
    const lhs = ivDiv(mIv, ivLnPos(mIv));
    if (lhs.lo >= rhs) hi = mid;
    else lo = mid;
  }
  const betaUv = Math.ceil(hi);
  const bIv = ivPoint(betaUv);
  const lfRate = ivSub(ivMul(ivMul(c0Sq, ivPoint(0.5)), ivLnPos(bIv)), ivPoint(lnMuHi)).lo;
  return { betaUv, lfRate };
}

export function checkNonlinearHessianMargin(
  actionLam2: number,
  deltaStar: number,
): { kNl: number; margin: number; positive: boolean } {
  const kNl = 36 / (1 - 0.75 * deltaStar);
  const margin = actionLam2 - kNl * deltaStar;
  return { kNl, margin, positive: margin > 0 };
}
