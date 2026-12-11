/**
 * Curated pure-Rust standard dependency allowlist for `@cluesurf/vibe` verification suites.
 *
 * Scientific reproducibility comes from pinned `Cargo.lock` (`--locked`), pure-Rust audited
 * crates (zero C/Fortran FFI), `deny.toml`, and `BTreeMap` determinism, never from hand-rolling
 * linear algebra, JSON, FP16, or cryptographic primitives by hand.
 */

export const CURATED_RUST_DEPS: ReadonlySet<string> = new Set([
  'base',
  'serde',
  'serde_json',
  'nalgebra',
  'faer',
  'ndarray',
  'num-complex',
  'num-bigint',
  'num-rational',
  'num-traits',
  'half',
  'rand',
  'rand_chacha',
  'rand_distr',
  'rustfft',
  'realfft',
  'clarabel',
  'rayon',
  'clap',
  'sha2',
  'blake3',
  'bytemuck',
  'csv',
  'thiserror',
  'anyhow',
])

export function extractCargoDependencyNames(cargoToml: string): string[] {
  const names: string[] = []
  let inDeps = false
  for (const rawLine of cargoToml.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (line.length === 0) continue
    if (line.startsWith('[')) {
      inDeps =
        line === '[dependencies]' ||
        line === '[dev-dependencies]' ||
        line === '[build-dependencies]'
      continue
    }
    if (!inDeps) continue
    const eqIdx = line.indexOf('=')
    if (eqIdx <= 0) continue
    const rawKey = line.slice(0, eqIdx).trim()
    const key = rawKey.split('.')[0]?.trim() ?? ''
    if (key.length > 0) names.push(key)
  }
  return names
}

export function isCuratedRustCargoToml(cargoToml: string): {
  ok: boolean
  deps: string[]
  disallowed: string[]
  editionOk: boolean
} {
  const deps = extractCargoDependencyNames(cargoToml)
  const disallowed = deps.filter((d) => !CURATED_RUST_DEPS.has(d))
  const editionOk =
    /edition\s*=\s*"2021"/.test(cargoToml) ||
    /edition\.workspace\s*=\s*true/.test(cargoToml)
  return {
    ok: disallowed.length === 0 && editionOk,
    deps,
    disallowed,
    editionOk,
  }
}

export function assertCuratedRustCargoToml(cargoToml: string, label = 'Cargo.toml'): void {
  const res = isCuratedRustCargoToml(cargoToml)
  if (!res.editionOk) {
    throw new Error(`${label} must set edition = "2021" or edition.workspace = true`)
  }
  if (res.disallowed.length > 0) {
    throw new Error(
      `${label} contains non-allowlisted Rust dependencies: ${res.disallowed.join(', ')}`,
    )
  }
}
