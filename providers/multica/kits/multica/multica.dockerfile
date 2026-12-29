# syntax=docker/dockerfile:1.7
FROM docker.io/library/debian:bookworm-slim AS build
ARG MULTICA_VERSION=0.18.0
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip \
    && rm -rf /var/lib/apt/lists/*
RUN set -eu; \
    arch="$(dpkg --print-architecture)"; \
    case "$arch" in amd64|arm64) ;; *) echo "Unsupported architecture: $arch" >&2; exit 1;; esac; \
    archive="multica-cli-${MULTICA_VERSION}-linux-${arch}.tar.gz"; \
    base="https://github.com/multica-ai/multica/releases/download/v${MULTICA_VERSION}"; \
    curl -fsSL "$base/$archive" -o /tmp/multica.tar.gz; \
    curl -fsSL "$base/checksums.txt" -o /tmp/checksums.txt; \
    expected="$(awk -v name="$archive" '$2 == name || $2 == "*" name { print $1; exit }' /tmp/checksums.txt)"; \
    test -n "$expected"; \
    printf '%s  %s\n' "$expected" /tmp/multica.tar.gz | sha256sum -c -; \
    mkdir -p /out/usr/local/bin; \
    tar -xzf /tmp/multica.tar.gz -C /out/usr/local/bin multica; \
    chmod +x /out/usr/local/bin/multica; \
    /out/usr/local/bin/multica version

ARG CLOUDFLARED_VERSION=2026.12.2
RUN set -eu; \
    arch="$(dpkg --print-architecture)"; \
    case "$arch" in \
      amd64) sha=758796d8fdea3c095a6899865e50a7a80b99d12d63a6e0e881ac14dcb1da51c2 ;; \
      arm64) sha=4dcab96c353485a9b7f3919c2762f2875560553469460c821a696b6f16e2d947 ;; \
      *) exit 1 ;; \
    esac; \
    curl -fsSL "https://github.com/cloudflare/cloudflared/releases/download/${CLOUDFLARED_VERSION}/cloudflared-linux-$arch" -o /out/usr/local/bin/cloudflared; \
    printf '%s  %s\n' "$sha" /out/usr/local/bin/cloudflared | sha256sum -c -; \
    chmod 0755 /out/usr/local/bin/cloudflared

# Match the Teck.Cloud security workflow. Both worker images consume /out.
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

FROM docker.io/sbx/shell-docker-image@sha256:ef7339e2a393b116314815788d02727c833207e4438e661462a2313ff4f2a3ff AS headroom
USER root
ENV HF_HOME=/opt/headroom/hf-cache
RUN apt-get update && apt-get install -y --no-install-recommends python3-venv build-essential \
    && python3 -m venv /opt/headroom \
    && /opt/headroom/bin/pip install --no-cache-dir 'headroom-ai[proxy]==0.45.0' \
    && /opt/headroom/bin/python -c "from headroom.transforms.kompress_compressor import warm_kompress_model; raise SystemExit(0 if warm_kompress_model(allow_download=True) else 1)" \
    && chmod -R a+rX "$HF_HOME" \
    && /opt/headroom/bin/headroom --version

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

FROM headroom AS headroom-service
ENV HEADROOM_UPSTREAM=http://worker-credentials:8081
COPY start-headroom.sh /usr/local/lib/teck-multica/start-headroom.sh
USER agent
ENTRYPOINT ["tini", "--", "/bin/sh", "/usr/local/lib/teck-multica/start-headroom.sh"]
CMD ["--foreground"]

FROM scratch AS multica-runtime
COPY --from=rtk /out/ /
COPY --from=ovnfs /out/ /
COPY --from=build /out/ /
COPY --from=openspec /opt/teck-openspec/ /opt/teck-openspec/
COPY --from=openspec /out/ /
COPY start-daemon.sh /usr/local/lib/teck-multica/start-daemon.sh
COPY storage.sh /usr/local/lib/teck-multica/storage.sh
COPY verify-tools.sh /usr/local/lib/teck-multica/verify-tools.sh
COPY install-openspec.sh /usr/local/lib/teck-multica/install-openspec.sh
COPY install-claude-skills.sh /usr/local/lib/teck-multica/install-claude-skills.sh
COPY rtk-config.toml /usr/local/share/teck-multica/rtk-config.toml
COPY models.yml /usr/local/share/teck-multica/models.yml
COPY config.yml /usr/local/share/teck-multica/config.yml
COPY steel.yml /usr/local/share/teck-multica/steel.yml
COPY agent-browser.sh /usr/local/share/teck-multica/agent-browser.sh
COPY --chmod=0555 dotnet.sh /usr/local/lib/teck-multica/build-tools/dotnet
COPY live-preview/ /usr/local/share/teck-multica/live-preview/
COPY WATCHDOG.md /usr/local/share/teck-multica/WATCHDOG.md
COPY WATCHDOG.yml /usr/local/share/teck-multica/WATCHDOG.yml
COPY workspaces-AGENTS.md /usr/local/share/teck-multica/workspaces-AGENTS.md
COPY agents/ /usr/local/share/teck-multica/agents/
COPY --chmod=0755 preview.mjs /usr/local/lib/teck-multica/preview.mjs
COPY extensions/ /usr/local/share/teck-multica/extensions/
COPY skills/ /usr/local/share/teck-multica/skills/
COPY agent-office/ /usr/local/share/teck-multica/agent-office/
COPY coverage-preflight.mjs /usr/local/share/teck-multica/coverage-preflight.mjs

# The sandbox kit exports only the final stage's own layers.
FROM scratch
COPY --from=multica-runtime / /
