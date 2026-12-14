# Sourced by the sandbox and worker before launching the Multica daemon.
export MULTICA_GC_ENABLED="${MULTICA_GC_ENABLED:-true}"
export MULTICA_GC_INTERVAL="${MULTICA_GC_INTERVAL:-30m}"
export MULTICA_GC_MAX_BYTES="${MULTICA_GC_MAX_BYTES:-60GiB}"
export MULTICA_GC_ARTIFACT_TTL="${MULTICA_GC_ARTIFACT_TTL:-2h}"
export MULTICA_GC_UNCHANGED_CHECKOUT_TTL="${MULTICA_GC_UNCHANGED_CHECKOUT_TTL:-6h}"

# Multica already reclaims .cache directories in inactive workdirs. Keep
# the shared package and scanner caches outside those workdirs.
export NX_CACHE_DIRECTORY="${NX_CACHE_DIRECTORY:-.nx/.cache}"
export NUGET_PACKAGES="${NUGET_PACKAGES:-$HOME/.nuget/packages}"
export TRIVY_CACHE_DIR="${TRIVY_CACHE_DIR:-$HOME/.cache/trivy}"
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/opt/paseo-browser/browsers}"
