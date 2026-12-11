# Multi-arch reproducibility capsule for Vibe Theory (linux/amd64 and linux/arm64).
# Bakes Node.js 24, pnpm, Rust stable, Lean 4.35.0 (via elan), and prebuilt Mathlib4 oleans.

FROM ubuntu:24.04

ARG DEBIAN_FRONTEND=noninteractive
ARG PNPM_VERSION=12.8.1

ENV ELAN_HOME=/usr/local/elan \
    RUSTUP_HOME=/usr/local/rustup \
    CARGO_HOME=/usr/local/cargo \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV PATH="/usr/local/elan/bin:/usr/local/cargo/bin:${PATH}"

# Minimal system build and archive tools
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
      bash \
      build-essential \
      ca-certificates \
      curl \
      git \
      gnupg \
      pkg-config \
      python3 \
      tar \
      xz-utils \
      zstd \
    && rm -rf /var/lib/apt/lists/*

# Node.js 24.x (multi-arch via NodeSource) and pnpm via corepack
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && rm -rf /var/lib/apt/lists/* \
    && corepack enable \
    && corepack prepare "pnpm@${PNPM_VERSION}" --activate \
    && node --version \
    && pnpm --version

# Rust stable via rustup (minimal profile)
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
      | sh -s -- -y --no-modify-path --profile minimal --default-toolchain stable \
    && rustc --version \
    && cargo --version

# elan version manager for Lean 4
RUN curl -sSf https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh \
      | sh -s -- -y --no-modify-path --default-toolchain none

WORKDIR /workspace

# Layer 1: Node.js dependencies (cached unless package manifests change)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml /workspace/
RUN pnpm install --frozen-lockfile

# Layer 2: Exact Lean 4 toolchain and prebuilt Mathlib4 oleans
COPY code/proof/lean-toolchain code/proof/lakefile.toml code/proof/lake-manifest.json /workspace/code/proof/
RUN TOOLCHAIN="$(tr -d '\r\n' < /workspace/code/proof/lean-toolchain)" \
    && elan toolchain install "${TOOLCHAIN}" \
    && elan default "${TOOLCHAIN}" \
    && cd /workspace/code/proof \
    && MATHLIB_CACHE_DIR=/tmp/mathlib-cache lake exe cache get \
    && rm -rf /tmp/mathlib-cache \
    && lean --version \
    && lake --version

# Layer 3: Repository source (filtered by .dockerignore) + locked pure-Rust crate cache
COPY . /workspace
RUN chmod +x /workspace/task/reproduce.sh \
    && cargo fetch --locked --manifest-path /workspace/Cargo.toml

ENTRYPOINT ["/workspace/task/reproduce.sh"]
CMD ["--mode=quick"]
