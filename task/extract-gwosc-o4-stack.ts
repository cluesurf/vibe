// =================================================================================================
// PERMANENT REPRODUCIBLE GWOSC EVENTAPI V2 MULTI-RUN (O1-O4) BBH STRAIN STACK EXTRACTOR
// =================================================================================================
//
// Pure Node built-ins only (native fetch, node:crypto, node:fs, node:path, node:zlib) — zero
// external npm dependencies.
//
// Downloads genuine public LIGO H1 + L1 4096 Hz strain across O1, O2, O3a, O3b, O4a, O4b, and O4c
// (supporting both 32 s TXT.GZ releases from GWTC-1/2.1/3 and 4096 s HDF5 v0 releases from
// GWTC-4.0/5.0/6.0), computes raw SHA-256 provenance hashes for every downloaded file and extracted
// 32 s strain window, performs off-source Welch PSD whitening (strictly excluding [t_c - 3s, t_c + 4s])
// + 30-400 Hz cosine-tapered bandpass + anti-aliased spectral 4x decimation to 1024 Hz + off-source
// unit-RMS normalization, and writes a compact SHA-256-verifiable JSON archive (<= 5 MB).
//
// Usage:
//   npx tsx task/extract-gwosc-o4-stack.ts
// =================================================================================================

import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync, inflateSync } from 'node:zlib'

const THIS_FILE = fileURLToPath(import.meta.url)
const THIS_DIR = dirname(THIS_FILE)
const REPO_ROOT = resolve(THIS_DIR, '..')
const OUTPUT_PATH = resolve(
  REPO_ROOT,
  'code/compute/physics/gwosc-o4-stack-data/gwosc-o1-o4-bbh-stack.json',
)

const USER_AGENT = 'Mozilla/5.0 (compatible; ClueSurfVibeResearchExtractor/1.0)'
const RAW_SAMPLE_RATE_HZ = 4096
const STORED_SAMPLE_RATE_HZ = 1024
const WINDOW_DURATION_S = 32
const ON_SOURCE_PRE_TC_S = 0.5
const ON_SOURCE_POST_TC_S = 2.0
const OFF_SOURCE_DURATION_S = 8.0
const PASSBAND_LO_HZ = 30.0
const PASSBAND_HI_HZ = 400.0
const TARGET_EVENT_COUNT = 26
const MAX_ARCHIVE_BYTES = 5_000_000

interface CandidateSpec {
  readonly catalog: string
  readonly run: string
  readonly commonName: string
}

// Preregistered high-SNR coincident H1+L1 BBH candidates spanning O1, O2, O3a, O3b, O4a, O4b, O4c.
// Every candidate has detector-frame remnant mass >= 40 M_sun (so Kerr f_220 <= 400 Hz lies cleanly
// inside the unattenuated 30-400 Hz passband below the 512 Hz Nyquist frequency).
const CANDIDATES: readonly CandidateSpec[] = [
  // O1 (GWTC-1)
  { catalog: 'GWTC-1-confident', run: 'O1', commonName: 'GW150914' },
  // O2 (GWTC-1)
  { catalog: 'GWTC-1-confident', run: 'O2', commonName: 'GW170104' },
  { catalog: 'GWTC-1-confident', run: 'O2', commonName: 'GW170809' },
  { catalog: 'GWTC-1-confident', run: 'O2', commonName: 'GW170814' },
  { catalog: 'GWTC-1-confident', run: 'O2', commonName: 'GW170818' },
  { catalog: 'GWTC-1-confident', run: 'O2', commonName: 'GW170823' },
  // O3a (GWTC-2.1)
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190412' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190519_153544' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190521' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190521_074359' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190602_175927' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190706_222641' },
  { catalog: 'GWTC-2.1-confident', run: 'O3a', commonName: 'GW190828_063405' },
  // O3b (GWTC-3)
  { catalog: 'GWTC-3-confident', run: 'O3b', commonName: 'GW191109_010717' },
  { catalog: 'GWTC-3-confident', run: 'O3b', commonName: 'GW200129_065458' },
  { catalog: 'GWTC-3-confident', run: 'O3b', commonName: 'GW200224_222234' },
  { catalog: 'GWTC-3-confident', run: 'O3b', commonName: 'GW200311_115853' },
  // O4a (GWTC-4.0)
  { catalog: 'GWTC-4.0', run: 'O4a', commonName: 'GW231226_101520' },
  { catalog: 'GWTC-4.0', run: 'O4a', commonName: 'GW231028_153006' },
  { catalog: 'GWTC-4.0', run: 'O4a', commonName: 'GW231206_233901' },
  { catalog: 'GWTC-4.0', run: 'O4a', commonName: 'GW231123_135430' },
  // O4b (GWTC-5.0)
  { catalog: 'GWTC-5.0', run: 'O4b', commonName: 'GW250114_082203' },
  { catalog: 'GWTC-5.0', run: 'O4b', commonName: 'GW240920_124024' },
  { catalog: 'GWTC-5.0', run: 'O4b', commonName: 'GW241127_061008' },
  { catalog: 'GWTC-5.0', run: 'O4b', commonName: 'GW240621_195059' },
  // O4c (GWTC-6.0)
  { catalog: 'GWTC-6.0', run: 'O4c', commonName: 'GW250207_115645' },
  // O4 backups in case any single detector has data-quality NaN dropout around t_c
  { catalog: 'GWTC-5.0', run: 'O4b', commonName: 'GW240615_113620' },
  { catalog: 'GWTC-6.0', run: 'O4c', commonName: 'GW250813_021200' },
  { catalog: 'GWTC-6.0', run: 'O4c', commonName: 'GW250331_013448' },
  { catalog: 'GWTC-4.0', run: 'O4a', commonName: 'GW230927_153832' },
]

// =================================================================================================
// 1. FETCH WITH POLITE RETRIES & TIMEOUT
// =================================================================================================

async function fetchBufferWithRetry(
  url: string,
  timeoutMs = 60_000,
  retries = 3,
): Promise<Buffer> {
  let lastError: unknown
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`)
      }
      const arrayBuffer = await response.arrayBuffer()
      clearTimeout(timer)
      return Buffer.from(arrayBuffer)
    } catch (error) {
      clearTimeout(timer)
      lastError = error
      if (attempt < retries) {
        await new Promise((res) => setTimeout(res, 1000 * attempt))
      }
    }
  }
  throw new Error(`Failed to fetch ${url}: ${String(lastError)}`)
}

async function fetchJsonWithRetry<T>(url: string, timeoutMs = 25_000): Promise<T> {
  const buf = await fetchBufferWithRetry(url, timeoutMs, 3)
  return JSON.parse(buf.toString('utf8')) as T
}

function sha256Hex(buf: Buffer | Uint8Array): string {
  return createHash('sha256').update(buf).digest('hex')
}

// =================================================================================================
// 2. PURE-TYPESCRIPT HDF5 V0 READER FOR GWOSC 4KHZ STRAIN FILES (ZERO EXTERNAL DEPS)
// =================================================================================================

interface Hdf5ObjMsg {
  readonly type: number
  readonly size: number
  readonly flags: number
  readonly dataOff: number
}

interface Hdf5Filter {
  readonly id: number
  readonly name: string
}

function readU64LE(buf: Buffer, offset: number): number {
  const val = buf.readBigUInt64LE(offset)
  if (val === 0xffffffffffffffffn) return -1
  return Number(val)
}

function parseHdf5ObjHeaderV1(buf: Buffer, addr: number): Hdf5ObjMsg[] {
  const version = buf[addr]
  if (version !== 1) {
    throw new Error(`Unsupported HDF5 object header version ${String(version)} at ${addr}`)
  }
  const messageCount = buf.readUInt16LE(addr + 2)
  const headerSize = buf.readUInt32LE(addr + 8)
  const msgs: Hdf5ObjMsg[] = []

  const scanBlock = (start: number, length: number): void => {
    let p = start
    const end = Math.min(buf.length, start + length)
    while (p + 8 <= end && msgs.length < messageCount) {
      const type = buf.readUInt16LE(p)
      const size = buf.readUInt16LE(p + 2)
      const flags = buf[p + 4] ?? 0
      const dataOff = p + 8
      if (type === 16 && size >= 16) {
        // Object Header Continuation message
        const contAddr = readU64LE(buf, dataOff)
        const contLen = readU64LE(buf, dataOff + 8)
        if (contAddr >= 0 && contLen > 0 && contAddr + contLen <= buf.length) {
          scanBlock(contAddr, contLen)
        }
      } else {
        msgs.push({ type, size, flags, dataOff })
      }
      p += 8 + size
      const rel = p - start
      if (rel % 8 !== 0) p += 8 - (rel % 8)
    }
  }

  scanBlock(addr + 16, headerSize)
  return msgs
}

function listHdf5GroupV1(buf: Buffer, groupObjAddr: number): Map<string, number> {
  const msgs = parseHdf5ObjHeaderV1(buf, groupObjAddr)
  const stab = msgs.find((m) => m.type === 17)
  if (!stab) {
    throw new Error(`HDF5 group at ${groupObjAddr} missing symbol table message`)
  }
  const btreeAddr = readU64LE(buf, stab.dataOff)
  const heapAddr = readU64LE(buf, stab.dataOff + 8)
  const heapDataOff = readU64LE(buf, heapAddr + 24)
  const entries = new Map<string, number>()

  const walkGroupBtree = (ba: number): void => {
    const sig = buf.subarray(ba, ba + 4).toString('ascii')
    if (sig !== 'TREE') {
      throw new Error(`Invalid HDF5 group B-tree signature "${sig}" at ${ba}`)
    }
    const level = buf[ba + 5] ?? 0
    const used = buf.readUInt16LE(ba + 6)
    let cur = ba + 24
    for (let i = 0; i < used; i++) {
      const child = readU64LE(buf, cur + 8)
      cur += 16
      if (level === 0) {
        const snodSig = buf.subarray(child, child + 4).toString('ascii')
        if (snodSig !== 'SNOD') {
          throw new Error(`Invalid SNOD signature "${snodSig}" at ${child}`)
        }
        const symbolCount = buf.readUInt16LE(child + 6)
        for (let j = 0; j < symbolCount; j++) {
          const entryOff = child + 8 + j * 40
          const nameOff = readU64LE(buf, entryOff)
          const objAddr = readU64LE(buf, entryOff + 8)
          let nameEnd = heapDataOff + nameOff
          while (nameEnd < buf.length && buf[nameEnd] !== 0) nameEnd++
          const name = buf.subarray(heapDataOff + nameOff, nameEnd).toString('utf8')
          entries.set(name, objAddr)
        }
      } else {
        walkGroupBtree(child)
      }
    }
  }

  walkGroupBtree(btreeAddr)
  return entries
}

function unshuffleBytes(src: Buffer, elementSize: number): Buffer {
  const count = Math.floor(src.length / elementSize)
  const out = Buffer.allocUnsafe(src.length)
  for (let i = 0; i < count; i++) {
    for (let b = 0; b < elementSize; b++) {
      out[i * elementSize + b] = src[b * count + i] ?? 0
    }
  }
  return out
}

function decodeHdf5Filters(rawChunk: Buffer, filters: readonly Hdf5Filter[], filterMask: number, elemSize: number): Buffer {
  let current = rawChunk
  for (let idx = filters.length - 1; idx >= 0; idx--) {
    if (((filterMask >>> idx) & 1) !== 0) continue
    const f = filters[idx]!
    if (f.id === 3) {
      // Fletcher-32 checksum appended (4 bytes at end)
      if (current.length < 4) throw new Error('HDF5 fletcher32 chunk too short')
      current = current.subarray(0, current.length - 4)
    } else if (f.id === 1) {
      // Deflate (zlib)
      current = inflateSync(current)
    } else if (f.id === 2) {
      // Byte shuffle
      current = unshuffleBytes(current, elemSize)
    } else {
      throw new Error(`Unsupported HDF5 filter id=${f.id} (${f.name})`)
    }
  }
  return current
}

function extractHdf5StrainWindow32s(
  hdf5Buf: Buffer,
  fileGpsStart: number,
  windowGpsStart: number,
  sampleRateHz: number,
  windowDurationS: number,
): Float64Array {
  const sigHex = hdf5Buf.subarray(0, 8).toString('hex')
  if (sigHex !== '894844460d0a1a0a') {
    throw new Error(`Not a valid HDF5 file (signature ${sigHex})`)
  }
  const superblockVer = hdf5Buf[8]
  if (superblockVer !== 0) {
    throw new Error(`Unsupported HDF5 superblock version ${String(superblockVer)}`)
  }
  const sizeOfOffsets = hdf5Buf[13]
  const sizeOfLengths = hdf5Buf[14]
  if (sizeOfOffsets !== 8 || sizeOfLengths !== 8) {
    throw new Error(`Expected 8-byte HDF5 offsets/lengths, got ${sizeOfOffsets}/${sizeOfLengths}`)
  }
  const rootObjAddr = readU64LE(hdf5Buf, 56 + 8)
  const rootEntries = listHdf5GroupV1(hdf5Buf, rootObjAddr)
  const strainGroupAddr = rootEntries.get('strain')
  if (strainGroupAddr === undefined) {
    throw new Error('HDF5 root group missing "strain" subgroup')
  }
  const strainEntries = listHdf5GroupV1(hdf5Buf, strainGroupAddr)
  const strainDatasetAddr = strainEntries.get('Strain')
  if (strainDatasetAddr === undefined) {
    throw new Error('HDF5 strain group missing "Strain" dataset')
  }

  const msgs = parseHdf5ObjHeaderV1(hdf5Buf, strainDatasetAddr)
  const dsMsg = msgs.find((m) => m.type === 1)
  const dtMsg = msgs.find((m) => m.type === 3)
  const layoutMsg = msgs.find((m) => m.type === 8)
  const filterMsg = msgs.find((m) => m.type === 11)
  if (!dsMsg || !dtMsg || !layoutMsg) {
    throw new Error('HDF5 Strain dataset missing dataspace, datatype, or layout message')
  }

  // Dataspace (1D)
  const dsRank = hdf5Buf[dsMsg.dataOff + 1] ?? 0
  if (dsRank !== 1) throw new Error(`Expected 1D Strain dataspace, got rank=${dsRank}`)
  const totalSamples = readU64LE(hdf5Buf, dsMsg.dataOff + 8)

  // Datatype (float32 or float64 IEEE LE)
  const dtClass = (hdf5Buf[dtMsg.dataOff] ?? 0) & 0x0f
  const dtSize = hdf5Buf.readUInt32LE(dtMsg.dataOff + 4)
  if (dtClass !== 1 || (dtSize !== 4 && dtSize !== 8)) {
    throw new Error(`Expected IEEE float32/float64 Strain datatype, got class=${dtClass} size=${dtSize}`)
  }

  // Filter pipeline (if present)
  const filters: Hdf5Filter[] = []
  if (filterMsg) {
    const fVer = hdf5Buf[filterMsg.dataOff] ?? 0
    const nFilters = hdf5Buf[filterMsg.dataOff + 1] ?? 0
    let fp = filterMsg.dataOff + (fVer === 1 ? 8 : 2)
    for (let i = 0; i < nFilters; i++) {
      const id = hdf5Buf.readUInt16LE(fp)
      let nameLen = 0
      let nClientVals = 0
      if (fVer === 1) {
        nameLen = hdf5Buf.readUInt16LE(fp + 2)
        nClientVals = hdf5Buf.readUInt16LE(fp + 6)
        fp += 8
      } else {
        nameLen = id >= 256 ? hdf5Buf.readUInt16LE(fp + 2) : 0
        nClientVals = hdf5Buf.readUInt16LE(fp + (id >= 256 ? 6 : 4))
        fp += id >= 256 ? 8 : 6
      }
      const name = nameLen > 0 ? hdf5Buf.subarray(fp, fp + nameLen).toString('utf8').replace(/\0+$/, '') : `filter_${id}`
      fp += nameLen
      if (fVer === 1 && fp % 8 !== 0) fp += 8 - (fp % 8)
      fp += nClientVals * 4
      if (fVer === 1 && nClientVals % 2 === 1) fp += 4
      filters.push({ id, name })
    }
  }

  const startSample = Math.round((windowGpsStart - fileGpsStart) * sampleRateHz)
  const targetCount = sampleRateHz * windowDurationS
  if (startSample < 0 || startSample + targetCount > totalSamples) {
    throw new Error(
      `Requested window [${startSample}, ${startSample + targetCount}) out of HDF5 bounds [0, ${totalSamples})`,
    )
  }

  const out = new Float64Array(targetCount)
  const layoutVer = hdf5Buf[layoutMsg.dataOff] ?? 0
  const layoutClass = hdf5Buf[layoutMsg.dataOff + 1] ?? 0
  if (layoutVer !== 3) {
    throw new Error(`Unsupported HDF5 layout message version ${layoutVer}`)
  }

  const readSample = (raw: Buffer, byteOff: number): number =>
    dtSize === 8 ? raw.readDoubleLE(byteOff) : raw.readFloatLE(byteOff)

  if (layoutClass === 1) {
    // Contiguous layout
    const dataAddr = readU64LE(hdf5Buf, layoutMsg.dataOff + 2)
    for (let i = 0; i < targetCount; i++) {
      out[i] = readSample(hdf5Buf, dataAddr + (startSample + i) * dtSize)
    }
    return out
  }

  if (layoutClass !== 2) {
    throw new Error(`Unsupported HDF5 layout class ${layoutClass}`)
  }

  // Chunked layout (version 3, class 2)
  const ndimsLayout = hdf5Buf[layoutMsg.dataOff + 2] ?? 0 // 2 for 1D dataset (data dim + elem size)
  const chunkBtreeAddr = readU64LE(hdf5Buf, layoutMsg.dataOff + 3)
  const chunkDim0 = hdf5Buf.readUInt32LE(layoutMsg.dataOff + 11)
  const keySize = 8 + ndimsLayout * 8
  const entryStride = keySize + 8

  interface ChunkInfo {
    readonly offset0: number
    readonly nbytes: number
    readonly filterMask: number
    readonly address: number
  }
  const neededChunks: ChunkInfo[] = []
  const endSample = startSample + targetCount

  const walkChunkBtree = (ba: number): void => {
    const sig = hdf5Buf.subarray(ba, ba + 4).toString('ascii')
    if (sig !== 'TREE') {
      throw new Error(`Invalid chunk B-tree signature "${sig}" at ${ba}`)
    }
    const level = hdf5Buf[ba + 5] ?? 0
    const used = hdf5Buf.readUInt16LE(ba + 6)
    for (let i = 0; i < used; i++) {
      const kOff = ba + 24 + i * entryStride
      const chunkNbytes = hdf5Buf.readUInt32LE(kOff)
      const filterMask = hdf5Buf.readUInt32LE(kOff + 4)
      const chunkStart = readU64LE(hdf5Buf, kOff + 8)
      const childAddr = readU64LE(hdf5Buf, kOff + keySize)
      const nextKOff = kOff + entryStride
      const nextStart = readU64LE(hdf5Buf, nextKOff + 8)

      if (level === 0) {
        const chunkEnd = chunkStart + chunkDim0
        if (chunkEnd > startSample && chunkStart < endSample) {
          neededChunks.push({
            offset0: chunkStart,
            nbytes: chunkNbytes,
            filterMask,
            address: childAddr,
          })
        }
      } else {
        // Internal node: recurse if child key range [chunkStart, nextStart) can overlap [startSample, endSample)
        if (chunkStart < endSample && (nextStart < 0 || nextStart + chunkDim0 > startSample)) {
          walkChunkBtree(childAddr)
        }
      }
    }
  }

  walkChunkBtree(chunkBtreeAddr)
  if (neededChunks.length === 0) {
    throw new Error(`No HDF5 chunks found overlapping [${startSample}, ${endSample})`)
  }

  let filled = 0
  for (const ch of neededChunks) {
    const rawSlice = hdf5Buf.subarray(ch.address, ch.address + ch.nbytes)
    const decoded = decodeHdf5Filters(rawSlice, filters, ch.filterMask, dtSize)
    const chunkSamples = Math.floor(decoded.length / dtSize)
    const copyLo = Math.max(startSample, ch.offset0)
    const copyHi = Math.min(endSample, ch.offset0 + chunkSamples)
    for (let s = copyLo; s < copyHi; s++) {
      out[s - startSample] = readSample(decoded, (s - ch.offset0) * dtSize)
      filled++
    }
  }
  if (filled !== targetCount) {
    throw new Error(`Incomplete HDF5 chunk coverage: filled ${filled} / ${targetCount} samples`)
  }
  return out
}

// =================================================================================================
// 3. EXACT RADIX-2 FFT, OFF-SOURCE WELCH PSD WHITENING & SPECTRAL 4X DECIMATION
// =================================================================================================

function fftInPlace(re: Float64Array, im: Float64Array, inverse: boolean): void {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >>> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>>= 1
    }
    j ^= bit
    if (i < j) {
      const tr = re[i]!
      re[i] = re[j]!
      re[j] = tr
      const ti = im[i]!
      im[i] = im[j]!
      im[j] = ti
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len
    const wLenRe = Math.cos(ang)
    const wLenIm = Math.sin(ang)
    const half = len >>> 1
    for (let i = 0; i < n; i += len) {
      let wRe = 1.0
      let wIm = 0.0
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j]!
        const uIm = im[i + j]!
        const vRe = re[i + j + half]! * wRe - im[i + j + half]! * wIm
        const vIm = re[i + j + half]! * wIm + im[i + j + half]! * wRe
        re[i + j] = uRe + vRe
        im[i + j] = uIm + vIm
        re[i + j + half] = uRe - vRe
        im[i + j + half] = uIm - vIm
        const nextWRe = wRe * wLenRe - wIm * wLenIm
        wIm = wRe * wLenIm + wIm * wLenRe
        wRe = nextWRe
      }
    }
  }
  if (inverse) {
    const invN = 1.0 / n
    for (let i = 0; i < n; i++) {
      re[i] = re[i]! * invN
      im[i] = im[i]! * invN
    }
  }
}

function roundDecimals(value: number, decimals: number): number {
  const scale = Math.pow(10, decimals)
  return Math.round(value * scale) / scale
}

function parseGwoscTxtStrain(txt: string): Float64Array {
  const lines = txt.split('\n')
  const vals: number[] = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.length === 0 || trimmed.startsWith('#')) continue
    const x = Number(trimmed)
    vals.push(x)
  }
  return Float64Array.from(vals)
}

interface WhitenedDetectorOutput {
  readonly offSourcePsdSegments: number
  readonly peakWhitenedAbs1kHz: number
  readonly peakOffsetFromTcMs: number
  readonly onSourceStartRelTcS: number
  readonly onSourceWhite1024Hz: number[]
  readonly offSourceStartGps: number
  readonly offSourceWhite1024Hz: number[]
  readonly inspiralWhiteFft2Hz: Array<[number, number, number]>
}

function whitenAndDecimate32s(
  raw4096: Float64Array,
  windowGpsStart: number,
  gpsMerger: number,
  decimals: number,
): WhitenedDetectorOutput {
  const nRaw = RAW_SAMPLE_RATE_HZ * WINDOW_DURATION_S // 131072 = 2^17
  if (raw4096.length !== nRaw) {
    throw new Error(`Expected ${nRaw} raw samples, got ${raw4096.length}`)
  }
  // Strict data-quality finiteness & non-constant check
  let mean = 0
  let nonZeroCount = 0
  for (let i = 0; i < nRaw; i++) {
    const x = raw4096[i]!
    if (!Number.isFinite(x)) {
      throw new Error(`Non-finite raw strain sample at index ${i}`)
    }
    if (Math.abs(x) > 0) nonZeroCount++
    mean += x
  }
  if (nonZeroCount < nRaw * 0.99) {
    throw new Error(`Excessive zero-dropout samples in 32 s window (${nonZeroCount}/${nRaw})`)
  }
  mean /= nRaw

  const centered = new Float64Array(nRaw)
  for (let i = 0; i < nRaw; i++) centered[i] = raw4096[i]! - mean

  // 1. Off-source Welch PSD (1.0 s = 4096-sample Hann segments, 50% overlap),
  //    strictly excluding [t_c - 3s, t_c + 4s] and 0.5 s edges
  const tcRelS = gpsMerger - windowGpsStart
  const exclLo = Math.floor((tcRelS - 3.0) * RAW_SAMPLE_RATE_HZ)
  const exclHi = Math.ceil((tcRelS + 4.0) * RAW_SAMPLE_RATE_HZ)
  const segLen = RAW_SAMPLE_RATE_HZ // 4096
  const hop = segLen >>> 1 // 2048
  const hann = new Float64Array(segLen)
  let hannNormSq = 0
  for (let i = 0; i < segLen; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (segLen - 1)))
    hann[i] = w
    hannNormSq += w * w
  }
  const psd = new Float64Array(segLen / 2 + 1)
  const segRe = new Float64Array(segLen)
  const segIm = new Float64Array(segLen)
  let segCount = 0
  for (let start = 2048; start + segLen <= nRaw - 2048; start += hop) {
    const end = start + segLen
    if (end > exclLo && start < exclHi) continue
    for (let i = 0; i < segLen; i++) {
      segRe[i] = centered[start + i]! * hann[i]!
      segIm[i] = 0
    }
    fftInPlace(segRe, segIm, false)
    for (let k = 0; k <= segLen / 2; k++) {
      psd[k] = psd[k]! + (segRe[k]! * segRe[k]! + segIm[k]! * segIm[k]!) / (RAW_SAMPLE_RATE_HZ * hannNormSq)
    }
    segCount++
  }
  if (segCount < 16) {
    throw new Error(`Insufficient off-source Welch segments: ${segCount}`)
  }
  for (let k = 0; k <= segLen / 2; k++) psd[k] = psd[k]! / segCount

  // 2. Full 32 s Tukey-tapered FFT (alpha = 0.0625 => 1.0 s taper at each end)
  const fullRe = new Float64Array(nRaw)
  const fullIm = new Float64Array(nRaw)
  const taperLen = RAW_SAMPLE_RATE_HZ // 1.0 s edge taper
  for (let i = 0; i < nRaw; i++) {
    let w = 1.0
    if (i < taperLen) {
      w = 0.5 * (1 - Math.cos((Math.PI * i) / taperLen))
    } else if (i >= nRaw - taperLen) {
      w = 0.5 * (1 - Math.cos((Math.PI * (nRaw - 1 - i)) / taperLen))
    }
    fullRe[i] = centered[i]! * w
  }
  fftInPlace(fullRe, fullIm, false)

  // 3. Frequency-domain whitening + 30-400 Hz cosine-tapered bandpass + anti-aliased 4x spectral decimation
  //    to 1024 Hz (nDec = 32768 = 2^15, Nyquist 512 Hz, zero sinc rolloff across 30-400 Hz!)
  const nDec = STORED_SAMPLE_RATE_HZ * WINDOW_DURATION_S // 32768
  const decRe = new Float64Array(nDec)
  const decIm = new Float64Array(nDec)
  const dfFull = RAW_SAMPLE_RATE_HZ / nRaw // 1/32 Hz
  const loStart = PASSBAND_LO_HZ - 5.0 // 25 Hz
  const hiEnd = PASSBAND_HI_HZ + 20.0 // 420 Hz

  const interpAsd = (fHz: number): number => {
    const idxF = fHz // df_welch = 1 Hz!
    const i0 = Math.max(0, Math.min(segLen / 2 - 1, Math.floor(idxF)))
    const frac = idxF - i0
    const p0 = psd[i0]!
    const p1 = psd[i0 + 1]!
    const val = p0 * (1 - frac) + p1 * frac
    if (!Number.isFinite(val) || val <= 0) {
      throw new Error(`Invalid Welch PSD value ${val} at f=${fHz} Hz`)
    }
    return Math.sqrt(val)
  }

  for (let k = 1; k < nDec / 2; k++) {
    const fHz = k * dfFull
    if (fHz <= loStart || fHz >= hiEnd) continue
    let bp = 1.0
    if (fHz < PASSBAND_LO_HZ) {
      bp = 0.5 * (1 - Math.cos((Math.PI * (fHz - loStart)) / (PASSBAND_LO_HZ - loStart)))
    } else if (fHz > PASSBAND_HI_HZ) {
      bp = 0.5 * (1 + Math.cos((Math.PI * (fHz - PASSBAND_HI_HZ)) / (hiEnd - PASSBAND_HI_HZ)))
    }
    const scale = bp / interpAsd(fHz)
    const r = fullRe[k]! * scale
    const im = fullIm[k]! * scale
    decRe[k] = r
    decIm[k] = im
    decRe[nDec - k] = r
    decIm[nDec - k] = -im
  }
  fftInPlace(decRe, decIm, true)

  // 4. Unit off-source RMS normalization (strictly excluding [t_c - 3s, t_c + 4s] and 1.5 s edges)
  const decExclLo = Math.floor((tcRelS - 3.0) * STORED_SAMPLE_RATE_HZ)
  const decExclHi = Math.ceil((tcRelS + 4.0) * STORED_SAMPLE_RATE_HZ)
  const edgeDec = Math.round(1.5 * STORED_SAMPLE_RATE_HZ)
  let sumSq = 0
  let cntOff = 0
  for (let i = edgeDec; i < nDec - edgeDec; i++) {
    if (i >= decExclLo && i < decExclHi) continue
    const v = decRe[i]!
    sumSq += v * v
    cntOff++
  }
  const offRms = Math.sqrt(sumSq / cntOff)
  if (!Number.isFinite(offRms) || offRms <= 0) {
    throw new Error(`Invalid off-source RMS: ${offRms}`)
  }
  for (let i = 0; i < nDec; i++) decRe[i] = decRe[i]! / offRms

  // 5. Slice 2.5 s on-source [t_c - 0.5s, t_c + 2.0s] (2560 samples)
  const tcIdx = Math.round(tcRelS * STORED_SAMPLE_RATE_HZ)
  const onStart = tcIdx - Math.round(ON_SOURCE_PRE_TC_S * STORED_SAMPLE_RATE_HZ)
  const onLen = Math.round((ON_SOURCE_PRE_TC_S + ON_SOURCE_POST_TC_S) * STORED_SAMPLE_RATE_HZ)
  if (onStart < edgeDec || onStart + onLen > nDec - edgeDec) {
    throw new Error(`On-source slice [${onStart}, ${onStart + onLen}) too close to 32 s edge`)
  }
  const onSourceWhite1024Hz = new Array<number>(onLen)
  let peakAbs = 0
  let peakIdxRel = 0
  const mergerLo = Math.round((ON_SOURCE_PRE_TC_S - 0.12) * STORED_SAMPLE_RATE_HZ)
  const mergerHi = Math.round((ON_SOURCE_PRE_TC_S + 0.12) * STORED_SAMPLE_RATE_HZ)
  for (let i = 0; i < onLen; i++) {
    const val = roundDecimals(decRe[onStart + i]!, decimals)
    onSourceWhite1024Hz[i] = val
    if (i >= mergerLo && i < mergerHi && Math.abs(val) > peakAbs) {
      peakAbs = Math.abs(val)
      peakIdxRel = i - Math.round(ON_SOURCE_PRE_TC_S * STORED_SAMPLE_RATE_HZ)
    }
  }
  const peakOffsetFromTcMs = roundDecimals((peakIdxRel * 1000) / STORED_SAMPLE_RATE_HZ, 3)

  // 6. Slice 8.0 s clean off-source [windowGpsStart + 2.0s, windowGpsStart + 10.0s] (8192 samples)
  //    or post-merger [t_c + 5.0s, t_c + 13.0s] if t_c < 13.5 s into the 32 s window
  const offLen = Math.round(OFF_SOURCE_DURATION_S * STORED_SAMPLE_RATE_HZ) // 8192
  let offStart = Math.round(2.0 * STORED_SAMPLE_RATE_HZ)
  if (offStart + offLen > decExclLo) {
    offStart = Math.max(decExclHi + 512, nDec - edgeDec - offLen)
  }
  if (offStart < edgeDec || offStart + offLen > nDec - edgeDec || (offStart < decExclHi && offStart + offLen > decExclLo)) {
    throw new Error(`Could not locate clean 8.0 s off-source segment (tcRelS=${tcRelS})`)
  }
  const offSourceWhite1024Hz = new Array<number>(offLen)
  for (let i = 0; i < offLen; i++) {
    offSourceWhite1024Hz[i] = roundDecimals(decRe[offStart + i]!, decimals)
  }
  const offSourceStartGps = roundDecimals(windowGpsStart + offStart / STORED_SAMPLE_RATE_HZ, 3)

  // 7. Compute 2 Hz-spaced inspiral complex FFT [36..360 Hz] on exact 1.0 s window [t_c - 0.90s, t_c + 0.10s]
  //    (1024 samples at 1024 Hz => df = 1 Hz; taking even bins k = 36, 38, ..., 360 preserves exact merger at t = 0.90 s!)
  const inspLen = STORED_SAMPLE_RATE_HZ // 1024
  const inspStart = tcIdx - Math.round(0.9 * STORED_SAMPLE_RATE_HZ)
  const inspRe = new Float64Array(inspLen)
  const inspIm = new Float64Array(inspLen)
  for (let i = 0; i < inspLen; i++) {
    // Gentle 50 ms Tukey taper on the 1.0 s window ends only so inspiral [0.05..0.95 s] is unattenuated
    let w = 1.0
    const edge = 51
    if (i < edge) w = 0.5 * (1 - Math.cos((Math.PI * i) / edge))
    else if (i >= inspLen - edge) w = 0.5 * (1 - Math.cos((Math.PI * (inspLen - 1 - i)) / edge))
    inspRe[i] = decRe[inspStart + i]! * w
  }
  fftInPlace(inspRe, inspIm, false)
  const inspiralWhiteFft2Hz: Array<[number, number, number]> = []
  for (let fHz = 36; fHz <= 360; fHz += 2) {
    inspiralWhiteFft2Hz.push([
      fHz,
      roundDecimals(inspRe[fHz]!, 4),
      roundDecimals(inspIm[fHz]!, 4),
    ])
  }

  return {
    offSourcePsdSegments: segCount,
    peakWhitenedAbs1kHz: roundDecimals(peakAbs, 4),
    peakOffsetFromTcMs,
    onSourceStartRelTcS: -ON_SOURCE_PRE_TC_S,
    onSourceWhite1024Hz,
    offSourceStartGps,
    offSourceWhite1024Hz,
    inspiralWhiteFft2Hz,
  }
}

// =================================================================================================
// 4. REMNANT FINAL SPIN FALLBACK (HOFMANN-BARAUSSE-REZZOLLA 2016 ApJL 825 L19 M3J3 ALIGNED NR FIT)
// =================================================================================================

function kerrIscoRadius(spinA: number): number {
  if (!Number.isFinite(spinA) || Math.abs(spinA) > 1.0) {
    throw new Error(`kerrIscoRadius OUT_OF_DOMAIN: spinA=${spinA} must satisfy |spinA| <= 1`)
  }
  const oneMinusSq = Math.max(0.0, 1.0 - spinA * spinA)
  const z1 = 1.0 + Math.cbrt(oneMinusSq) * (Math.cbrt(1.0 + spinA) + Math.cbrt(1.0 - spinA))
  const z2 = Math.sqrt(3.0 * spinA * spinA + z1 * z1)
  const sgn = spinA > 0 ? 1.0 : spinA < 0 ? -1.0 : 0.0
  return 3.0 + z2 - sgn * Math.sqrt((3.0 - z1) * (3.0 + z1 + 2.0 * z2))
}

// Exact Hofmann, Barausse & Rezzolla (2016, ApJL 825, L19, Table 1, M3J3) aligned-spin NR fit
// evaluated at equal effective aligned component spins chi_1z = chi_2z = chi_eff (zero clamps).
function nrFinalSpinAligned(m1: number, m2: number, chiEff: number): number {
  if (!Number.isFinite(m1) || !Number.isFinite(m2) || m1 <= 0 || m2 <= 0) {
    throw new Error(`nrFinalSpinAligned invalid masses: m1=${m1}, m2=${m2}`)
  }
  if (!Number.isFinite(chiEff) || Math.abs(chiEff) > 1.0) {
    throw new Error(`nrFinalSpinAligned OUT_OF_DOMAIN: chiEff=${chiEff} must satisfy |chiEff| <= 1`)
  }
  const mTot = m1 + m2
  const eta = (m1 * m2) / (mTot * mTot)
  const aTot = (1.0 - 2.0 * eta) * chiEff
  const xi = 0.463926
  const aEff = aTot + 2.0 * xi * eta * chiEff
  const rIsco = kerrIscoRadius(aEff)
  const eIsco = Math.sqrt(1.0 - 2.0 / (3.0 * rIsco))
  const lIsco = (2.0 / (3.0 * Math.sqrt(3.0))) * (1.0 + 2.0 * Math.sqrt(3.0 * rIsco - 2.0))
  const eta2 = eta * eta
  const eta3 = eta2 * eta
  const a2 = aEff * aEff
  const a3 = a2 * aEff
  const kSum =
    -5.83164 +
    2.87025 * aEff -
    1.53315 * a2 +
    eta * (32.9127 - 62.9901 * aEff + 10.0068 * a2) +
    (-3.78893 + eta * 56.1926) * a3 +
    eta2 * (-136.832 + 329.32 * aEff - 13.2034 * a2 - 252.27 * a3) +
    eta3 * (210.075 - 545.35 * aEff - 3.97509 * a2 + 368.405 * a3)
  const ell = Math.abs(lIsco - 2.0 * aTot * (eIsco - 1.0) + eta * kSum)
  const aFinal = aTot + eta * ell
  if (!Number.isFinite(aFinal) || Math.abs(aFinal) >= 1.0) {
    throw new Error(`nrFinalSpinAligned violated Kerr extremal bound: aFinal=${aFinal}`)
  }
  return aFinal
}

function nrFinalMassSource(m1: number, m2: number, chiEff: number): number {
  const mTot = m1 + m2
  const eta = (m1 * m2) / (mTot * mTot)
  const eRadFrac = (1 - Math.sqrt(8 / 9)) * eta + 0.4333 * eta * eta + 0.4392 * eta * eta * eta + 0.12 * eta * chiEff
  return mTot * (1 - Math.max(0.01, Math.min(0.12, eRadFrac)))
}

// =================================================================================================
// 5. GWOSC API V2 CATALOG & EVENT EXTRACTION
// =================================================================================================

interface GwoscCatalogEventSummary {
  readonly commonName: string
  readonly version: number
  readonly GPS: number
  readonly jsonurl: string
  readonly reference?: string
  readonly mass_1_source: number | null
  readonly mass_2_source: number | null
  readonly chirp_mass_source: number | null
  readonly final_mass_source: number | null
  readonly luminosity_distance: number | null
  readonly redshift: number | null
  readonly chi_eff: number | null
  readonly network_matched_filter_snr: number | null
}

interface GwoscStrainEntry {
  readonly GPSstart: number
  readonly detector: string
  readonly sampling_rate: number
  readonly duration: number
  readonly format: string
  readonly url: string
}

interface GwoscParamSet {
  readonly is_preferred?: boolean
  readonly pipeline_type?: string
  readonly waveform_family?: string
  readonly final_spin?: number | null
  readonly a_final?: number | null
  readonly final_mass_source?: number | null
  readonly chi_eff?: number | null
  readonly mass_1_source?: number | null
  readonly mass_2_source?: number | null
  readonly luminosity_distance?: number | null
  readonly redshift?: number | null
  readonly network_matched_filter_snr?: number | null
}

interface GwoscEventDetail extends GwoscCatalogEventSummary {
  readonly strain: readonly GwoscStrainEntry[]
  readonly parameters?: Record<string, GwoscParamSet>
}

interface ExtractedDetectorRecord {
  readonly detector: 'H1' | 'L1'
  readonly source_format: 'txt.gz' | 'hdf5'
  readonly download_url: string
  readonly file_gps_start: number
  readonly file_duration_s: number
  readonly window_gps_start: number
  readonly window_duration_s: number
  readonly raw_sr_hz: number
  readonly stored_sr_hz: number
  readonly passband_hz: readonly [number, number]
  readonly raw_file_bytes: number
  readonly raw_file_sha256: string
  readonly raw_window_sha256: string
  readonly off_source_psd_segments: number
  readonly peak_whitened_abs_1khz: number
  readonly peak_offset_from_tc_ms: number
  readonly on_source_start_rel_tc_s: number
  readonly on_source_white_1024hz: number[]
  readonly off_source_start_gps: number
  readonly off_source_white_1024hz: number[]
  readonly inspiral_white_fft_2hz: Array<[number, number, number]>
}

interface ExtractedEventRecord {
  readonly event_version: string
  readonly name: string
  readonly run: string
  readonly catalog: string
  readonly reference: string
  readonly gps_merger: number
  readonly param_set: string
  readonly waveform_family: string
  readonly final_spin_source: 'gwosc_pe' | 'nr_fit_eta_chieff'
  readonly coincident_h1_l1: true
  readonly params: {
    readonly mass_1_source_msun: number
    readonly mass_2_source_msun: number
    readonly chirp_mass_source_msun: number | null
    readonly final_mass_source_msun: number
    readonly final_spin: number
    readonly luminosity_distance_mpc: number
    readonly redshift: number
    readonly network_matched_filter_snr: number | null
    readonly chi_eff: number
  }
  readonly detectors: {
    readonly H1: ExtractedDetectorRecord
    readonly L1: ExtractedDetectorRecord
  }
}

async function extractDetector(
  det: 'H1' | 'L1',
  strainList: readonly GwoscStrainEntry[],
  gpsMerger: number,
  decimals: number,
): Promise<ExtractedDetectorRecord> {
  // Prefer 32 s 4096 Hz TXT.GZ (O1-O3), fallback to 4096 s 4096 Hz HDF5 (O4a/O4b/O4c)
  const txt32 = strainList.find(
    (s) => s.detector === det && s.sampling_rate === RAW_SAMPLE_RATE_HZ && s.duration === 32 && s.format === 'txt',
  )
  if (txt32) {
    const rawGzBuf = await fetchBufferWithRetry(txt32.url, 30_000, 3)
    const rawTxtBuf = gunzipSync(rawGzBuf)
    const raw4096 = parseGwoscTxtStrain(rawTxtBuf.toString('utf8'))
    const whitened = whitenAndDecimate32s(raw4096, txt32.GPSstart, gpsMerger, decimals)
    return {
      detector: det,
      source_format: 'txt.gz',
      download_url: txt32.url,
      file_gps_start: txt32.GPSstart,
      file_duration_s: txt32.duration,
      window_gps_start: txt32.GPSstart,
      window_duration_s: WINDOW_DURATION_S,
      raw_sr_hz: RAW_SAMPLE_RATE_HZ,
      stored_sr_hz: STORED_SAMPLE_RATE_HZ,
      passband_hz: [PASSBAND_LO_HZ, PASSBAND_HI_HZ],
      raw_file_bytes: rawGzBuf.length,
      raw_file_sha256: sha256Hex(rawGzBuf),
      raw_window_sha256: sha256Hex(rawTxtBuf),
      off_source_psd_segments: whitened.offSourcePsdSegments,
      peak_whitened_abs_1khz: whitened.peakWhitenedAbs1kHz,
      peak_offset_from_tc_ms: whitened.peakOffsetFromTcMs,
      on_source_start_rel_tc_s: whitened.onSourceStartRelTcS,
      on_source_white_1024hz: whitened.onSourceWhite1024Hz,
      off_source_start_gps: whitened.offSourceStartGps,
      off_source_white_1024hz: whitened.offSourceWhite1024Hz,
      inspiral_white_fft_2hz: whitened.inspiralWhiteFft2Hz,
    }
  }

  const h5 = strainList.find(
    (s) => s.detector === det && s.sampling_rate === RAW_SAMPLE_RATE_HZ && s.format === 'hdf5',
  )
  if (!h5) {
    throw new Error(`No 4096 Hz TXT.GZ or HDF5 strain found for ${det}`)
  }
  const h5Buf = await fetchBufferWithRetry(h5.url, 90_000, 3)
  const fileSha = sha256Hex(h5Buf)
  const windowGpsStart = Math.max(
    h5.GPSstart,
    Math.min(h5.GPSstart + h5.duration - WINDOW_DURATION_S, Math.floor(gpsMerger) - 16),
  )
  const raw4096 = extractHdf5StrainWindow32s(
    h5Buf,
    h5.GPSstart,
    windowGpsStart,
    RAW_SAMPLE_RATE_HZ,
    WINDOW_DURATION_S,
  )
  const rawWinBytes = Buffer.from(raw4096.buffer, raw4096.byteOffset, raw4096.byteLength)
  const rawWinSha = sha256Hex(rawWinBytes)
  const whitened = whitenAndDecimate32s(raw4096, windowGpsStart, gpsMerger, decimals)
  return {
    detector: det,
    source_format: 'hdf5',
    download_url: h5.url,
    file_gps_start: h5.GPSstart,
    file_duration_s: h5.duration,
    window_gps_start: windowGpsStart,
    window_duration_s: WINDOW_DURATION_S,
    raw_sr_hz: RAW_SAMPLE_RATE_HZ,
    stored_sr_hz: STORED_SAMPLE_RATE_HZ,
    passband_hz: [PASSBAND_LO_HZ, PASSBAND_HI_HZ],
    raw_file_bytes: h5Buf.length,
    raw_file_sha256: fileSha,
    raw_window_sha256: rawWinSha,
    off_source_psd_segments: whitened.offSourcePsdSegments,
    peak_whitened_abs_1khz: whitened.peakWhitenedAbs1kHz,
    peak_offset_from_tc_ms: whitened.peakOffsetFromTcMs,
    on_source_start_rel_tc_s: whitened.onSourceStartRelTcS,
    on_source_white_1024hz: whitened.onSourceWhite1024Hz,
    off_source_start_gps: whitened.offSourceStartGps,
    off_source_white_1024hz: whitened.offSourceWhite1024Hz,
    inspiral_white_fft_2hz: whitened.inspiralWhiteFft2Hz,
  }
}

function selectPreferredPeParams(
  ev: GwoscEventDetail,
): {
  readonly paramSet: string
  readonly waveformFamily: string
  readonly finalSpin: number
  readonly finalSpinSource: 'gwosc_pe' | 'nr_fit_eta_chieff'
  readonly finalMassSource: number
} {
  const m1 = ev.mass_1_source ?? 30.0
  const m2 = ev.mass_2_source ?? 25.0
  const chiEff = ev.chi_eff ?? 0.0
  let paramSet = 'catalog_summary'
  let waveformFamily = 'catalog_summary'
  let finalSpin: number | null = null
  let finalMassSource = ev.final_mass_source ?? nrFinalMassSource(m1, m2, chiEff)

  if (ev.parameters) {
    const entries = Object.entries(ev.parameters)
    const peEntries = entries.filter(([, p]) => p.pipeline_type === 'pe')
    const preferredPe = peEntries.find(([, p]) => p.is_preferred) ?? peEntries[0]
    if (preferredPe) {
      paramSet = preferredPe[0]
      waveformFamily = preferredPe[1].waveform_family ?? 'unknown'
      const rawSpin = preferredPe[1].final_spin ?? preferredPe[1].a_final ?? null
      if (rawSpin !== null && Number.isFinite(rawSpin)) finalSpin = rawSpin
      if (preferredPe[1].final_mass_source !== null && preferredPe[1].final_mass_source !== undefined) {
        finalMassSource = preferredPe[1].final_mass_source
      }
    }
    // If preferred PE lacks final_spin, check if any sibling PE set reports it
    if (finalSpin === null) {
      for (const [, p] of peEntries) {
        const s = p.final_spin ?? p.a_final ?? null
        if (s !== null && Number.isFinite(s)) {
          finalSpin = s
          break
        }
      }
    }
  }

  if (finalSpin !== null) {
    return {
      paramSet,
      waveformFamily,
      finalSpin,
      finalSpinSource: 'gwosc_pe',
      finalMassSource,
    }
  }
  return {
    paramSet,
    waveformFamily,
    finalSpin: roundDecimals(nrFinalSpinAligned(m1, m2, chiEff), 4),
    finalSpinSource: 'nr_fit_eta_chieff',
    finalMassSource,
  }
}

async function main(): Promise<void> {
  console.log('Querying public GWOSC EventAPI v2 catalogs...')
  const catalogIndex = await fetchJsonWithRetry<Record<string, { url: string }>>(
    'https://gwosc.org/eventapi/json/',
  )
  const availableCatalogs = Object.keys(catalogIndex)
  console.log(`Discovered ${availableCatalogs.length} public GWOSC catalogs.`)

  const catalogCache = new Map<string, Record<string, GwoscCatalogEventSummary>>()
  const neededCatalogs = Array.from(new Set(CANDIDATES.map((c) => c.catalog)))
  for (const cat of neededCatalogs) {
    if (!availableCatalogs.includes(cat)) {
      console.warn(`Catalog ${cat} not published in GWOSC index; skipping.`)
      continue
    }
    const resp = await fetchJsonWithRetry<{ events: Record<string, GwoscCatalogEventSummary> }>(
      `https://gwosc.org/eventapi/json/${cat}/`,
    )
    catalogCache.set(cat, resp.events)
    console.log(`  Loaded catalog ${cat}: ${Object.keys(resp.events).length} events`)
  }

  const extracted: ExtractedEventRecord[] = []
  const decimals = 5

  // Process candidates in bounded concurrency batches (concurrency = 3 for txt.gz, 1 for 40 MB hdf5)
  for (const cand of CANDIDATES) {
    if (extracted.length >= TARGET_EVENT_COUNT) break
    const catEvents = catalogCache.get(cand.catalog)
    if (!catEvents) continue
    const found = Object.entries(catEvents).find(([, v]) => v.commonName === cand.commonName)
    if (!found) {
      console.warn(`  [SKIP] ${cand.commonName} not found in ${cand.catalog}`)
      continue
    }
    const [eventVersion, summary] = found
    try {
      const detailResp = await fetchJsonWithRetry<{ events: Record<string, GwoscEventDetail> }>(
        summary.jsonurl,
      )
      const detail = detailResp.events[eventVersion] ?? Object.values(detailResp.events)[0]
      if (!detail) throw new Error('Empty event detail payload')
      if (
        detail.mass_1_source === null ||
        detail.mass_2_source === null ||
        detail.redshift === null ||
        detail.luminosity_distance === null
      ) {
        throw new Error('Missing required source masses or redshift')
      }

      const [h1, l1] = await Promise.all([
        extractDetector('H1', detail.strain, detail.GPS, decimals),
        extractDetector('L1', detail.strain, detail.GPS, decimals),
      ])

      const pe = selectPreferredPeParams(detail)
      const record: ExtractedEventRecord = {
        event_version: eventVersion,
        name: detail.commonName,
        run: cand.run,
        catalog: cand.catalog,
        reference: detail.reference ?? '',
        gps_merger: detail.GPS,
        param_set: pe.paramSet,
        waveform_family: pe.waveformFamily,
        final_spin_source: pe.finalSpinSource,
        coincident_h1_l1: true,
        params: {
          mass_1_source_msun: detail.mass_1_source,
          mass_2_source_msun: detail.mass_2_source,
          chirp_mass_source_msun: detail.chirp_mass_source,
          final_mass_source_msun: pe.finalMassSource,
          final_spin: pe.finalSpin,
          luminosity_distance_mpc: detail.luminosity_distance,
          redshift: detail.redshift,
          network_matched_filter_snr: detail.network_matched_filter_snr,
          chi_eff: detail.chi_eff ?? 0.0,
        },
        detectors: { H1: h1, L1: l1 },
      }
      extracted.push(record)
      console.log(
        `  [${String(extracted.length).padStart(2)}/${TARGET_EVENT_COUNT}] ${record.name.padEnd(16)} (${record.run.padEnd(3)} ${h1.source_format.padEnd(6)}) ` +
          `SNR=${String(record.params.network_matched_filter_snr ?? '?').padEnd(5)} ` +
          `H1pk=${h1.peak_whitened_abs_1khz.toFixed(2)}s L1pk=${l1.peak_whitened_abs_1khz.toFixed(2)}s ` +
          `M_f=${record.params.final_mass_source_msun} a_f=${record.params.final_spin} (${record.final_spin_source})`,
      )
    } catch (err) {
      console.warn(`  [SKIP] ${cand.commonName} (${cand.catalog}): ${String(err)}`)
    }
  }

  // Sort deterministically by GPS merger time
  extracted.sort((a, b) => a.gps_merger - b.gps_merger)

  const runCounts: Record<string, number> = {}
  for (const ev of extracted) {
    runCounts[ev.run] = (runCounts[ev.run] ?? 0) + 1
  }

  let finalEvents = extracted
  const buildArchiveJson = (evs: readonly ExtractedEventRecord[]): string =>
    JSON.stringify({
      schema: 'vibe-gwosc-o1-o4-bbh-stack-v1',
      source: 'Gravitational Wave Open Science Center (GWOSC) EventAPI v2 public strain release',
      gwosc_live_fetch_ok: true,
      extraction_protocol:
        'Live public GWOSC 4096 Hz strain downloaded for genuine coincident H1+L1 BBH mergers spanning O1, O2, O3a, O3b, O4a, O4b, and O4c (32 s TXT.GZ for O1-O3; 4096 s HDF5 v0 with 32 s window extraction for O4). Off-source Welch PSD strictly excludes [t_c - 3s, t_c + 4s]. Frequency-domain whitening + 30-400 Hz cosine-tapered bandpass + anti-aliased spectral 4x decimation to 1024 Hz (Nyquist 512 Hz) + off-source unit-RMS normalization. Stores 2.5 s on-source [t_c - 0.5s, t_c + 2.0s] (2560 samples, 5 decimals), 8.0 s off-source noise (8192 samples, 5 decimals), and 2 Hz inspiral complex FFT [36..360 Hz] on [t_c - 0.90s, t_c + 0.10s].',
      event_count: evs.length,
      coincident_h1_l1_count: evs.length,
      run_counts: runCounts,
      events: evs,
    })

  let serialized = buildArchiveJson(finalEvents)
  let bytes = Buffer.byteLength(serialized, 'utf8')
  if (bytes > MAX_ARCHIVE_BYTES) {
    console.log(`Archive size ${bytes} bytes exceeds ${MAX_ARCHIVE_BYTES}; rounding time series to 4 decimals to stay <= 5 MB...`)
    finalEvents = finalEvents.map((ev) => ({
      ...ev,
      detectors: {
        H1: {
          ...ev.detectors.H1,
          on_source_white_1024hz: ev.detectors.H1.on_source_white_1024hz.map((x) => roundDecimals(x, 4)),
          off_source_white_1024hz: ev.detectors.H1.off_source_white_1024hz.map((x) => roundDecimals(x, 4)),
        },
        L1: {
          ...ev.detectors.L1,
          on_source_white_1024hz: ev.detectors.L1.on_source_white_1024hz.map((x) => roundDecimals(x, 4)),
          off_source_white_1024hz: ev.detectors.L1.off_source_white_1024hz.map((x) => roundDecimals(x, 4)),
        },
      },
    }))
    serialized = buildArchiveJson(finalEvents)
    bytes = Buffer.byteLength(serialized, 'utf8')
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true })
  writeFileSync(OUTPUT_PATH, serialized, 'utf8')
  const archiveSha256 = sha256Hex(Buffer.from(serialized, 'utf8'))

  console.log('\n================================================================================')
  console.log(`Wrote real GWOSC O1-O4 BBH stack: ${OUTPUT_PATH}`)
  console.log(`Coincident H1+L1 BBH events: ${finalEvents.length}`)
  console.log(`Runs: ${JSON.stringify(runCounts)}`)
  console.log(`File size: ${bytes} bytes (${(bytes / (1024 * 1024)).toFixed(3)} MB)`)
  console.log(`Archive SHA-256: ${archiveSha256}`)
  console.log('================================================================================')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
