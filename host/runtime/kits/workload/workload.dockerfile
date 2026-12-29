# syntax=docker/dockerfile:1.7

FROM docker.io/library/node:22-bookworm-slim@sha256:c3de60bf2f9dd0ac6370e6117950ff62d6e339527e7472301c9c78a017978392 AS omp-build
ARG BUN_VERSION
ARG OMP_VERSION
RUN npm config set fetch-retries 5 \
    && npm config set fetch-retry-mintimeout 2000 \
    && npm config set fetch-retry-maxtimeout 120000 \
    && npm install --global --prefix /opt/paseo-bun --no-audit --no-fund \
      "bun@${BUN_VERSION}" \
    && ONNXRUNTIME_NODE_INSTALL_CUDA=skip npm install --global --prefix /opt/paseo-omp --no-audit --no-fund --omit=optional \
      "@oh-my-pi/pi-coding-agent@${OMP_VERSION}" \
    && omp_modules=/opt/paseo-omp/lib/node_modules/@oh-my-pi/pi-coding-agent/node_modules \
    && rm -rf \
      "$omp_modules/@huggingface" \
      "$omp_modules/sherpa-onnx-node" \
      "$omp_modules"/sherpa-onnx-* \
      "$omp_modules/onnxruntime-node" \
      "$omp_modules/onnxruntime-web" \
    && find "$omp_modules/@oh-my-pi" -mindepth 1 -maxdepth 1 -type d \
      -name 'pi-natives-*' ! -name "pi-natives-linux-$(node -p 'process.arch')" \
      -exec rm -rf {} + \
    && find /opt/paseo-omp -type f \( -name '*.map' -o -name '*.tsbuildinfo' \) -delete \
    && ln -s /opt/paseo-bun/bin/bun /opt/paseo-omp/bin/bun

ENV PATH=/opt/paseo-omp/bin:/usr/local/bin:/usr/bin:/bin

RUN test "$(bun --version)" = "${BUN_VERSION}" \
    && test "$(omp --version)" = "omp/${OMP_VERSION}" \
    && tar -C / -czf /tmp/paseo-omp-runtime.tar.gz \
      opt/paseo-bun \
      opt/paseo-omp

FROM docker.io/library/node:22-bookworm-slim@sha256:c3de60bf2f9dd0ac6370e6117950ff62d6e339527e7472301c9c78a017978392 AS devtools-build
USER root
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl unzip libicu72 libgssapi-krb5-2 \
    && rm -rf /var/lib/apt/lists/*
COPY devtools.json install-devtools.mjs kubernetes-tools.mjs debug-tools.mjs netcoredbg.LICENSE /usr/local/lib/teck-devtools/
RUN node /usr/local/lib/teck-devtools/install-devtools.mjs --pack

# Retain the exact full source base: Go/Java/uv/pip, Docker/Compose/Buildx and shell utilities.
FROM docker.io/docker/sandbox-templates:shell-docker@sha256:5fc81bc7a127e59d81b244a06831ae3212a0310b2e5a0349c54e29249e45e919 AS full-build

USER root
ENV DEBIAN_FRONTEND=noninteractive
COPY --from=omp-build /tmp/paseo-omp-runtime.tar.gz /usr/share/paseo-omp/runtime.tar.gz
COPY browser-smoke.mjs /usr/local/lib/paseo/browser-smoke.mjs

ARG PLAYWRIGHT_VERSION
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/paseo-browser/browsers

# Install a single, architecture-matching Chromium build through Playwright.
# agent-browser runs its native binary directly; no Pi extension or Node upgrade
# is needed. The hashes are the official v0.38.1 release asset digests.
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl fuse3 libnss3-tools \
    && npm install --global --prefix /opt/paseo-browser --no-audit --no-fund \
      "playwright-core@${PLAYWRIGHT_VERSION}" \
    && /opt/paseo-browser/bin/playwright-core install --with-deps --no-shell chromium \
    && chromium_path="$(node -p "require('/opt/paseo-browser/lib/node_modules/playwright-core').chromium.executablePath()")" \
    && test -x "$chromium_path" \
    && ln -s "$chromium_path" /usr/local/bin/chromium \
    && case "$(dpkg --print-architecture)" in \
      amd64) browser_arch=x64; browser_sha=5100149a1903211c889de4e545bf36d90803740cea4f99aa22651649f9205ea1 ;; \
      arm64) browser_arch=arm64; browser_sha=937b315ee0761e8a62f7950ddcfef9b3d3d8e8d5eb9c9d2bf9e23e5725664511 ;; \
      *) echo 'Unsupported agent-browser architecture' >&2; exit 1 ;; \
    esac \
    && curl --fail --show-error --silent --location --retry 5 \
      "https://github.com/vercel-labs/agent-browser/releases/download/v0.38.1/agent-browser-linux-${browser_arch}" \
      -o /usr/local/bin/agent-browser \
    && printf '%s  %s\n' "$browser_sha" /usr/local/bin/agent-browser | sha256sum --check \
    && chmod 0755 /usr/local/bin/agent-browser \
    && test "$(agent-browser --version)" = 'agent-browser 0.38.1' \
    && chromium --version \
    && npm cache clean --force \
    && rm -rf /var/lib/apt/lists/*

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
      bash \
      build-essential \
      ca-certificates \
      curl \
      git \
      git-lfs \
      gh \
      gnupg \
      libgssapi-krb5-2 \
      libicu-dev \
      libssl3t64 \
      tzdata \
      zlib1g \
      jq \
      openssh-client \
      procps \
      python3 \
      ripgrep \
      sudo \
      unzip \
      util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o agent -g agent \
      /home/agent/workspace \
      /home/agent/.local/bin \
      /home/agent/.local/opt \
      /home/agent/.local/share \
      /home/agent/.local/state \
      /home/agent/.config \
      /home/agent/.docker/sandbox/locks \
    && printf '%s\n' 'agent ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/agent \
    && chmod 0440 /etc/sudoers.d/agent \
    && git lfs install --system

# Full feature toolchain; pins and architecture-specific hashes live in devtools.json.
COPY devtools.json install-devtools.mjs kubernetes-tools.mjs devtools-smoke.mjs debug-tools.mjs debug-smoke.mjs netcoredbg.LICENSE /usr/local/lib/teck-devtools/
COPY kubernetes-prerequisites.sh /usr/local/lib/teck-devtools/
COPY --from=devtools-build /tmp/teck-devtools-runtime.tar.gz /usr/share/teck-devtools/runtime.tar.gz
RUN node /usr/local/lib/teck-devtools/install-devtools.mjs --chrome

ENV DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1

ENV HOME=/home/agent \
    PATH=/usr/local/bin:/opt/paseo-omp/bin:/home/agent/.local/bin:/usr/local/share/npm-global/bin:/usr/local/sbin:/usr/sbin:/usr/bin:/sbin:/bin \
    BASH_ENV=/etc/sandbox-persistent.sh \
    AGENT_BROWSER_EXECUTABLE_PATH=/usr/local/bin/chromium \
    AGENT_BROWSER_ARGS=--no-sandbox,--disable-dev-shm-usage \
    AGENT_BROWSER_CA_CERT=/etc/ssl/certs/ca-certificates.crt \
    AGENT_BROWSER_IGNORE_HTTPS_ERRORS=false \
    AGENT_BROWSER_CONTENT_BOUNDARIES=true \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

RUN touch /etc/sandbox-persistent.sh \
    && chown agent:agent /etc/sandbox-persistent.sh \
    && chmod 0644 /etc/sandbox-persistent.sh \
    && printf '%s\n' '. /etc/sandbox-persistent.sh' > /etc/profile.d/sandbox-persistent.sh \
    && printf '%s\n' '. /etc/sandbox-persistent.sh' >> /home/agent/.bashrc

USER agent
WORKDIR /home/agent/workspace
# Chromium's namespace sandbox is unavailable in this container; Docker Sandbox
# supplies the outer microVM boundary. Certificate validation stays enabled.
# Exercise the CLI as the same non-root user before publishing the kit image.
# This is a loopback-only test; runtime proxy/CA handling is tested separately.
RUN node /usr/local/lib/paseo/browser-smoke.mjs
# Flatten only after the high-file-count trees are archived. Copying a cleaned
# stage into scratch avoids exposing the source template's oversized layers to
# Docker's kit assembler; the lifecycle restores every archived tool tree.
USER root
COPY pack-base-devtools.mjs /usr/local/lib/teck-devtools/
RUN node /usr/local/lib/teck-devtools/pack-base-devtools.mjs

FROM docker.io/library/debian:bookworm-slim AS checks
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip \
    && mkdir -p /out/usr/local/bin
# Client only. Orca hands work to the existing server without registering a worker.
ARG MULTICA_VERSION=0.17.4
RUN set -eu; \
    arch="$(dpkg --print-architecture)"; \
    case "$arch" in \
      amd64) sha=4183a3b9c33d87f5f4c94748f74ddcbbcd11a8dd7590d1d69102381b8f1bf443 ;; \
      arm64) sha=85b5afcaba26e1006a4250a758f1a9e5f9787afb9a94937d9ea07cd3a62e26ef ;; \
      *) echo 'Unsupported Multica CLI architecture' >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/multica-ai/multica/releases/download/v${MULTICA_VERSION}/multica-cli-${MULTICA_VERSION}-linux-${arch}.tar.gz" -o /tmp/multica.tar.gz; \
    printf '%s  %s\n' "$sha" /tmp/multica.tar.gz | sha256sum -c -; \
    tar -xzf /tmp/multica.tar.gz -C /out/usr/local/bin multica; \
    chmod 0755 /out/usr/local/bin/multica; \
    /out/usr/local/bin/multica version

ARG GITLEAKS_VERSION=8.30.1
RUN set -eu; \
    case "$(dpkg --print-architecture)" in \
      amd64) arch=x64; sha=551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb ;; \
      arm64) arch=arm64; sha=e4a487ee7ccd7d3a7f7ec08657610aa3606637dab924210b3aee62570fb4b080 ;; \
      *) echo 'Unsupported Gitleaks architecture' >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}/gitleaks_${GITLEAKS_VERSION}_linux_${arch}.tar.gz" -o /tmp/gitleaks.tar.gz; \
    printf '%s  %s\n' "$sha" /tmp/gitleaks.tar.gz | sha256sum -c -; \
    tar -xzf /tmp/gitleaks.tar.gz -C /out/usr/local/bin gitleaks; \
    chmod 0755 /out/usr/local/bin/gitleaks; \
    test "$(/out/usr/local/bin/gitleaks version)" = "$GITLEAKS_VERSION"

ARG ACTIONLINT_VERSION=1.7.12
ARG TERRAFORM_VERSION=1.17.3
RUN set -eu; \
    arch="$(dpkg --print-architecture)"; \
    case "$arch" in \
      amd64) action_sha=8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8; \
             terraform_sha=c020da3e2b9e6ab1484119034bfe4233aa2b1669fc10e2455edded020ccd0510 ;; \
      arm64) action_sha=325e971b6ba9bfa504672e29be93c24981eeb1c07576d730e9f7c8805afff0c6; \
             terraform_sha=f776c79bfd8ab9c2ddef36a2a2c27b8b44f9cd0ab56f7e6ce1e39e5884a985db ;; \
      *) echo 'Unsupported hook tooling architecture' >&2; exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/rhysd/actionlint/releases/download/v${ACTIONLINT_VERSION}/actionlint_${ACTIONLINT_VERSION}_linux_${arch}.tar.gz" -o /tmp/actionlint.tar.gz; \
    printf '%s  %s\n' "$action_sha" /tmp/actionlint.tar.gz | sha256sum -c -; \
    tar -xzf /tmp/actionlint.tar.gz -C /out/usr/local/bin actionlint; \
    curl -fsSL "https://releases.hashicorp.com/terraform/${TERRAFORM_VERSION}/terraform_${TERRAFORM_VERSION}_linux_${arch}.zip" -o /tmp/terraform.zip; \
    printf '%s  %s\n' "$terraform_sha" /tmp/terraform.zip | sha256sum -c -; \
    unzip -q /tmp/terraform.zip terraform -d /out/usr/local/bin; \
    chmod 0755 /out/usr/local/bin/actionlint /out/usr/local/bin/terraform; \
    /out/usr/local/bin/actionlint -version; \
    CHECKPOINT_DISABLE=1 /out/usr/local/bin/terraform version

FROM docker.io/library/debian:bookworm-slim AS rtk
ARG RTK_VERSION=1.4.0
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
RUN set -eu; \
    case "$(dpkg --print-architecture)" in \
      amd64) target=x86_64 ;; \
      arm64) target=aarch64 ;; \
      *) echo 'Unsupported RTK architecture' >&2; exit 1 ;; \
    esac; \
    archive="rtk-${target}-unknown-linux-musl.tar.gz"; \
    base="https://github.com/rtk-ai/rtk/releases/download/v${RTK_VERSION}"; \
    curl -fsSL "$base/$archive" -o /tmp/rtk.tar.gz; \
    curl -fsSL "$base/checksums.txt" -o /tmp/checksums.txt; \
    expected="$(awk -v name="$archive" '$2 == name || $2 == "*" name { print $1; exit }' /tmp/checksums.txt)"; \
    test -n "$expected"; \
    printf '%s  %s\n' "$expected" /tmp/rtk.tar.gz | sha256sum -c -; \
    mkdir -p /tmp/rtk /out/usr/local/bin; \
    tar -xzf /tmp/rtk.tar.gz -C /tmp/rtk; \
    find /tmp/rtk -type f -name rtk -exec cp {} /out/usr/local/bin/rtk \;; \
    test -x /out/usr/local/bin/rtk; \
    /out/usr/local/bin/rtk --version

FROM docker.io/library/debian:bookworm-slim AS ovnfs
ARG OVNFS_VERSION=0.13.1
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
RUN set -eu; \
    curl -fsSL "https://raw.githubusercontent.com/stencil-hq/ovnfs/v${OVNFS_VERSION}/install.sh" -o /tmp/install-ovnfs.sh; \
    OVNFS_INSTALL_DIR=/out/usr/local/bin sh /tmp/install-ovnfs.sh --version "v${OVNFS_VERSION}"; \
    /out/usr/local/bin/ovnfs version | grep -F "${OVNFS_VERSION}"

FROM docker.io/library/node:24.18.0-bookworm-slim@sha256:6f7b03f7c2c8e2e784dcf9295400527b9b1270fd37b7e9a7285cf83b6951452d AS openspec
WORKDIR /opt/teck-openspec
# A local install honors the tar override for OpenSpec's transitive skills package.
RUN printf '%s\n' '{"private":true,"overrides":{"skills":{"tar":"8.2.1"}}}' > package.json \
    && npm install --ignore-scripts --no-audit --no-fund @fission-ai/openspec@2.2.0 \
    && test "$(node_modules/.bin/openspec --version)" = 2.2.0 \
    && npm ls tar@8.2.1 \
    && mkdir -p /out/usr/local/bin \
    && ln -s /opt/teck-openspec/node_modules/.bin/openspec /out/usr/local/bin/openspec

FROM scratch
COPY --from=full-build / /
COPY agent.targets /opt/teck-build-cache/agent.targets
COPY --from=checks /out/ /
COPY --from=rtk /out/ /
COPY --from=ovnfs /out/ /
COPY --from=openspec /opt/teck-openspec/ /opt/teck-openspec/
COPY --from=openspec /out/ /
COPY install-openspec.sh rtk-config.toml /usr/local/lib/teck-orca/
COPY --chmod=0555 swap.sh /usr/local/lib/teck-orca/
COPY --chmod=0555 dotnet.sh /usr/local/lib/teck-orca/

ENV NPM_CONFIG_PREFIX=/usr/local/share/npm-global \
    PLAYWRIGHT_BROWSERS_PATH=/opt/paseo-browser/browsers \
    NO_PROXY=localhost,127.0.0.1,::1,172.17.0.0/16 \
    no_proxy=localhost,127.0.0.1,::1,172.17.0.0/16
ENV DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1

ENV HOME=/home/agent \
    PATH=/usr/local/bin:/opt/paseo-omp/bin:/home/agent/.local/bin:/usr/local/share/npm-global/bin:/usr/local/sbin:/usr/sbin:/usr/bin:/sbin:/bin \
    BASH_ENV=/etc/sandbox-persistent.sh \
    AGENT_BROWSER_EXECUTABLE_PATH=/usr/local/bin/chromium \
    AGENT_BROWSER_ARGS=--no-sandbox,--disable-dev-shm-usage \
    AGENT_BROWSER_CA_CERT=/etc/ssl/certs/ca-certificates.crt \
    AGENT_BROWSER_IGNORE_HTTPS_ERRORS=false \
    AGENT_BROWSER_CONTENT_BOUNDARIES=true \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt


USER agent
WORKDIR /home/agent/workspace
LABEL com.docker.sandboxes.start-docker="true"
ENTRYPOINT ["tini", "--", "sleep"]
CMD ["infinity"]
