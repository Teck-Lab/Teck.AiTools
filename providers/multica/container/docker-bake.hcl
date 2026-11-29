variable "IMAGE_TAG" {
  default = "local"
}

group "default" {
  targets = ["worker", "headroom", "chromium"]
}

target "base" {
  context = "base"
  dockerfile = "base.dockerfile"
}

target "omp" {
  context = "omp"
  dockerfile = "omp.dockerfile"
}

target "devtools" {
  context = "devtools"
  dockerfile = "devtools.dockerfile"
}

target "kubernetes" {
  context = "kubernetes"
  dockerfile = "kubernetes.dockerfile"
}

target "browser" {
  context = "browser"
  dockerfile = "browser.dockerfile"
}

target "multica-runtime" {
  context = "multica"
  dockerfile = "multica.dockerfile"
  target = "multica-runtime"
}

target "headroom" {
  context = "multica"
  dockerfile = "multica.dockerfile"
  target = "headroom-service"
  tags = ["ghcr.io/teck-lab/teck-aitools-multica-headroom:${IMAGE_TAG}"]
}

target "chromium" {
  context = "container"
  dockerfile = "Container.Dockerfile"
  target = "chromium"
  contexts = {
    teck-base = "target:base"
    teck-browser = "target:browser"
  }
  tags = ["ghcr.io/teck-lab/teck-aitools-multica-chromium:${IMAGE_TAG}"]
}

target "worker" {
  context = "container"
  dockerfile = "Container.Dockerfile"
  target = "worker"
  contexts = {
    teck-base = "target:base"
    teck-omp = "target:omp"
    teck-devtools = "target:devtools"
    teck-kubernetes = "target:kubernetes"
    teck-multica = "target:multica-runtime"
    teck-browser = "target:browser"
  }
  tags = ["ghcr.io/teck-lab/teck-aitools-multica-worker:${IMAGE_TAG}"]
}
