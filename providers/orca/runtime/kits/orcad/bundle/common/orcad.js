'use strict'

// Shipped as orcad.js without bundling: old service commands start it with any Node from 18 up, so keep to syntax and APIs Node 18 has.
const childProcess = require('node:child_process')
const crypto = require('node:crypto')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

// Filled in by buildOrcadLauncher.
const BUILD = {"boot":{"filename":"orcad-boot.js","sha256":"6e37510d3af8123acc07e721470b37ccd01ddf1a7ed9c8e869045f7e7cd19cba"},"channelEnv":"ORCA_BUNDLED_LAUNCHER_CHANNEL","configurationExitCode":78,"files":{"runtimeMarker":".runtime-node","target":".server-target","version":".version"},"minimumNodeMajor":24,"nodeVersion":"24.22.3","runtimes":{"darwin-arm64":{"sha256":"ba7073582822078d8c90bca3facacc46690bc5366fab4b815aeef9148cd6e854","path":["..","runtimes","node-ba7073582822078d8c90bca3facacc46690bc5366fab4b815aeef9148cd6e854","bin","node"]},"darwin-x64":{"sha256":"796184b9a19ed300b1ba7cd0f7e49558fee9fc0f05080bb036025490a5a2edf3","path":["..","runtimes","node-796184b9a19ed300b1ba7cd0f7e49558fee9fc0f05080bb036025490a5a2edf3","bin","node"]},"linux-arm64-glibc":{"sha256":"8f9c2a55879e9705cb285b6cdd649d95df642c6720f052cb30f300d2677da99f","path":["..","runtimes","node-8f9c2a55879e9705cb285b6cdd649d95df642c6720f052cb30f300d2677da99f","bin","node"]},"linux-x64-glibc":{"sha256":"a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01","path":["..","runtimes","node-a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01","bin","node"]},"linux-arm64-musl":{"sha256":"1851ee7c211e9352bf9d79c90d447f47ef8a678ed7e612371c3683099a699c8b","path":["..","runtimes","node-1851ee7c211e9352bf9d79c90d447f47ef8a678ed7e612371c3683099a699c8b","bin","node"]},"linux-x64-musl":{"sha256":"7e027679034844bb06f53bead732673553cf5bb0de424bbbd257b35c989d34b0","path":["..","runtimes","node-7e027679034844bb06f53bead732673553cf5bb0de424bbbd257b35c989d34b0","bin","node"]},"win32-arm64":{"sha256":"172e320db179ce416fc012b96b9917dacfb442beb081de57c4deaed7b5a24644","path":["..","runtimes","node-172e320db179ce416fc012b96b9917dacfb442beb081de57c4deaed7b5a24644","node.exe"]},"win32-x64":{"sha256":"86fc4785327db5f5c7558dc6156c543b433c313e813a222e088086222ab4afa6","path":["..","runtimes","node-86fc4785327db5f5c7558dc6156c543b433c313e813a222e088086222ab4afa6","node.exe"]},"linux-x64-glibc217":{"sha256":"d09440b3d78298e285c342a2f15a0924c278e0a2cfbbc1b057f8e5ebf69bbd43","path":["..","runtimes","node-d09440b3d78298e285c342a2f15a0924c278e0a2cfbbc1b057f8e5ebf69bbd43","bin","node"]}}}

const isWindows = process.platform === 'win32'

function readMarker(directory, filename) {
  try {
    return fs.readFileSync(path.join(directory, filename), 'utf8').trim()
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null
    }
    throw error
  }
}

/** Null for an unpackaged build; a packaged slot with a torn or foreign runtime reference throws. */
function resolveBundledRuntime(directory) {
  const target = readMarker(directory, BUILD.files.target)
  const executableSha256 = readMarker(directory, BUILD.files.runtimeMarker)
  if (
    target === null &&
    executableSha256 === null &&
    readMarker(directory, BUILD.files.version) === null
  ) {
    return null
  }
  if (target === null) {
    throw new Error('The bundled Orca runtime target is missing')
  }
  if (executableSha256 === null) {
    throw new Error('The bundled Orca runtime reference is missing')
  }
  if (!Object.hasOwn(BUILD.runtimes, target)) {
    throw new Error(`The bundled Orca runtime target is invalid: ${target}`)
  }
  const pinned = BUILD.runtimes[target]
  if (executableSha256 !== pinned.sha256) {
    throw new Error(`The bundled Orca runtime reference does not name Node ${BUILD.nodeVersion}`)
  }
  const runtime = path.join(directory, ...pinned.path)
  if (!fs.existsSync(runtime)) {
    throw new Error(
      `The bundled Orca runtime is missing: ${runtime}\nUpdate or reinstall the Orca server on this machine to restore it.`
    )
  }
  return runtime
}

/** Chromium runs Electron's UI thread at nice -8 and children copy it, so reset theirs. */
function dropInheritedNiceBoost(pid) {
  if (process.platform !== 'linux' || !pid) {
    return
  }
  try {
    if (os.getPriority(pid) === -8) {
      os.setPriority(pid, os.constants.priority.PRIORITY_NORMAL)
    }
  } catch {
    // Best effort: the child may already be gone.
  }
}

function handOff(runtime, entry) {
  const child = childProcess.spawn(runtime, [entry, ...process.argv.slice(2)], {
    env: { ...process.env, [BUILD.channelEnv]: '1' },
    // Detach so Windows child jobs cannot kill the runtime before launcher-disconnect cleanup.
    detached: true,
    stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
    windowsHide: true
  })
  dropInheritedNiceBoost(child.pid)
  // Node resets nohup; stop through INT/TERM or owner loss instead.
  const ignoreHangup = () => {}
  if (!isWindows) {
    process.on('SIGHUP', ignoreHangup)
  }
  const forward = (signal) => {
    if (!isWindows) {
      child.kill(signal)
    } else if (child.connected) {
      // Detached Windows children have their own console; disconnect allows durable shutdown.
      child.disconnect()
    }
  }
  process.on('SIGINT', forward)
  process.on('SIGTERM', forward)
  const cleanup = () => {
    process.off('SIGHUP', ignoreHangup)
    process.off('SIGINT', forward)
    process.off('SIGTERM', forward)
  }
  child.once('error', (error) => {
    cleanup()
    console.error('orcad: could not start the bundled runtime:', error.message)
    process.exit(BUILD.configurationExitCode)
  })
  child.once('exit', (code, signal) => {
    cleanup()
    if (signal && !isWindows) {
      process.kill(process.pid, signal)
      return
    }
    process.exit(code ?? (signal ? 128 + os.constants.signals[signal] : 1))
  })
}

/** The boot file needs Node 24 syntax, so refuse an older Node before loading it. */
function loadBoot(directory) {
  if (Number(process.versions.node.split('.')[0]) < BUILD.minimumNodeMajor) {
    throw new Error(
      `The Orca server cannot use Node.js ${process.versions.node}. Use Node.js ${BUILD.nodeVersion}.`
    )
  }
  const boot = path.join(directory, BUILD.boot.filename)
  if (
    crypto.createHash('sha256').update(fs.readFileSync(boot)).digest('hex') !== BUILD.boot.sha256
  ) {
    throw new Error('The Orca server does not match its launcher')
  }
  require(boot)
}

try {
  const entry = fs.realpathSync(process.argv[1] || __filename)
  const directory = path.dirname(entry)
  const runtime = resolveBundledRuntime(directory)
  if (runtime && fs.realpathSync(process.execPath) !== fs.realpathSync(runtime)) {
    handOff(runtime, entry)
  } else {
    loadBoot(directory)
  }
} catch (error) {
  console.error('orcad: failed to launch:', error)
  process.exit(BUILD.configurationExitCode)
}
