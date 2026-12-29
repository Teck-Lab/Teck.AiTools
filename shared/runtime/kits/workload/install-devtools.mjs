import { execFileSync } from 'node:child_process';
import { accessSync, chmodSync, globSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { installKubernetesTools } from './kubernetes-tools.mjs';
import { installDebugTools } from './debug-tools.mjs';

// Build-time only. No host tools, credentials or user-data enter the image.
const lock = JSON.parse(readFileSync(new URL('./devtools.json', import.meta.url), 'utf8'));
const arch = process.arch;
if (!['x64', 'arm64'].includes(arch)) throw new Error(`Unsupported architecture: ${arch}`);
const debArch = arch === 'x64' ? 'amd64' : 'arm64';
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
const link = (target, path) => { rmSync(path, { force: true }); symlinkSync(target, path); };
const download = (url, path, hash, algorithm = 'sha256') => {
  run('curl', ['--fail', '--show-error', '--silent', '--location', '--retry', '5', '--retry-all-errors', url, '-o', path]);
  if (execFileSync(`${algorithm}sum`, [path], { encoding: 'utf8' }).split(/\s+/)[0] !== hash) {
    throw new Error(`Checksum mismatch: ${url}`);
  }
};

if (!process.argv.includes('--chrome')) {
installKubernetesTools({ lock });
const stripe = lock.native.stripe;
const stripeArch = arch === 'x64' ? 'x86_64' : 'arm64';
download(`https://github.com/stripe/stripe-cli/releases/download/v${stripe.version}/stripe_${stripe.version}_linux_${stripeArch}.tar.gz`, '/tmp/teck-stripe.tar.gz', stripe.sha256[arch]);
run('tar', ['-xzf', '/tmp/teck-stripe.tar.gz', '-C', '/usr/local/bin', 'stripe']);
rmSync('/tmp/teck-stripe.tar.gz');
const stripeVersion = execFileSync('/usr/local/bin/stripe', ['version'], {
  encoding: 'utf8', env: { ...process.env, STRIPE_NO_UPDATE_CHECK: '1', STRIPE_CLI_TELEMETRY_OPTOUT: '1' },
});
if (stripeVersion.trim() !== 'stripe version ' + stripe.version) throw Error('Unexpected Stripe CLI version');
const helmCli = lock.native.helmCli;
download(`https://get.helm.sh/helm-v${helmCli.version}-linux-${debArch}.tar.gz`, '/tmp/teck-helm.tar.gz', helmCli.sha256[arch]);
run('tar', ['-xzf', '/tmp/teck-helm.tar.gz', '-C', '/usr/local/bin', '--strip-components=1', `linux-${debArch}/helm`]);
rmSync('/tmp/teck-helm.tar.gz');
if (execFileSync('/usr/local/bin/helm', ['version', '--template', '{{.Version}}'], { encoding: 'utf8' }).trim() !== 'v' + helmCli.version) throw Error('Unexpected Helm CLI version');
installDebugTools({ lock });
mkdirSync('/usr/share/dotnet', { recursive: true });
// Install the newer host last. Existing global.json pins and OmniSharp still require .NET 10.
for (const sdk of [lock.dotnet10, lock.dotnet]) {
  download(`https://builds.dotnet.microsoft.com/dotnet/Sdk/${sdk.version}/dotnet-sdk-${sdk.version}-linux-${arch}.tar.gz`, '/tmp/teck-dotnet.tar.gz', sdk.sha512[arch], 'sha512');
  run('tar', ['-xzf', '/tmp/teck-dotnet.tar.gz', '-C', '/usr/share/dotnet']);
  rmSync('/tmp/teck-dotnet.tar.gz');
}
link('/usr/share/dotnet/dotnet', '/usr/local/bin/dotnet');
if (execFileSync('dotnet', ['--version'], { encoding: 'utf8' }).trim() !== lock.dotnet.version) throw Error('Unexpected default .NET SDK');
// The agent launcher loads the pinned plugin only for eligible dotnet builds.
for (const [id, command, folder, { version, sha256 }] of [
  ['dotnet-ef', 'dotnet-ef', '/opt/teck-ef', lock.dotnetEf],
  ['chillicream.build.cache.tool', 'dotnet-build-cache', '/opt/teck-build-cache', lock.dotnetBuildCache],
]) {
  const feed = '/tmp/teck-' + command + '-feed';
  mkdirSync(feed);
  const pkg = id + '.' + version + '.nupkg';
  download('https://api.nuget.org/v3-flatcontainer/' + id + '/' + version + '/' + pkg, feed + '/' + pkg, sha256);
  run('dotnet', ['tool', 'install', id, '--version', version, '--source', feed, '--tool-path', folder]);
  rmSync(feed, { recursive: true });
  link(folder + '/' + command, '/usr/local/bin/' + command);
}
// Export the same plugin path in both the mixin and packed source image.
const tool = '/opt/teck-build-cache';
const plugins = globSync('.store/chillicream.build.cache.tool/*/chillicream.build.cache.tool/*/tools/*/any/plugin', { cwd: tool });
if (plugins.length !== 1) throw Error('Expected one ChilliCream build cache plugin');
link(plugins[0], tool + '/plugin');
accessSync(tool + '/plugin/ChilliCream.Build.Cache.UserLevel.targets');
accessSync(tool + '/plugin/ChilliCream.Build.Cache.dll');
const aspire = lock.aspire;
mkdirSync('/opt/teck-aspire/bin', { recursive: true });
download(`https://github.com/microsoft/aspire/releases/download/v${aspire.version}/aspire-cli-linux-${arch}-${aspire.version}.tar.gz`, '/tmp/teck-aspire.tar.gz', aspire.sha256[arch]);
run('tar', ['-xzf', '/tmp/teck-aspire.tar.gz', '-C', '/opt/teck-aspire/bin']);
rmSync('/tmp/teck-aspire.tar.gz');
chmodSync('/opt/teck-aspire/bin/aspire', 0o755);
link('/opt/teck-aspire/bin/aspire', '/usr/local/bin/aspire');
if (!execFileSync('aspire', ['--version'], { encoding: 'utf8' }).trim().startsWith(lock.aspire.version)) throw Error('Unexpected Aspire CLI version');

run('npm', ['install', '--global', '--prefix', '/opt/teck-devtools', '--no-audit', '--no-fund', ...Object.entries(lock.npm).map(([name, version]) => `${name}@${version}`)]);
for (const name of readdirSync('/opt/teck-devtools/bin')) link(`/opt/teck-devtools/bin/${name}`, `/usr/local/bin/${name}`);
run('npm', ['cache', 'clean', '--force']);

const { omnisharp, marksman, terraform, helm } = lock.native;
mkdirSync('/usr/local/lib/omnisharp', { recursive: true });
download(`https://github.com/OmniSharp/omnisharp-roslyn/releases/download/v${omnisharp.version}/omnisharp-linux-${arch}-net10.0.tar.gz`, '/tmp/teck-omnisharp.tar.gz', omnisharp.sha256[arch]);
run('tar', ['-xzf', '/tmp/teck-omnisharp.tar.gz', '-C', '/usr/local/lib/omnisharp']);
rmSync('/tmp/teck-omnisharp.tar.gz');
link('/usr/local/lib/omnisharp/OmniSharp', '/usr/local/bin/omnisharp');
download(`https://github.com/artempyanykh/marksman/releases/download/${marksman.version}/marksman-linux-${arch}`, '/usr/local/bin/marksman', marksman.sha256[arch]);
chmodSync('/usr/local/bin/marksman', 0o755);
download(`https://releases.hashicorp.com/terraform-ls/${terraform.version}/terraform-ls_${terraform.version}_linux_${debArch}.zip`, '/tmp/teck-terraform-ls.zip', terraform.sha256[arch]);
run('unzip', ['-o', '/tmp/teck-terraform-ls.zip', '-d', '/usr/local/bin']);
rmSync('/tmp/teck-terraform-ls.zip');
download(`https://github.com/mrjosh/helm-ls/releases/download/v${helm.version}/helm_ls_linux_${debArch}`, '/usr/local/bin/helm_ls', helm.sha256[arch]);
chmodSync('/usr/local/bin/helm_ls', 0o755);
if (process.argv.includes('--pack')) {
  // Keep the final kit layer below Docker's path-component inventory limit.
  // The lifecycle expands the complete toolchain into each new feature VM.
  run('tar', ['-C', '/', '-czf', '/tmp/teck-devtools-runtime.tar.gz',
    'usr/share/dotnet', 'opt/teck-aspire', 'opt/teck-ef', 'opt/teck-build-cache', 'opt/teck-devtools', 'opt/teck-debuggers', 'usr/local/lib/omnisharp',
    'home/agent/.local/opt/js-debug', 'usr/local/bin/netcoredbg',
    ...readdirSync('/opt/teck-devtools/bin').map(name => 'usr/local/bin/' + name),
    ...['dotnet', 'dotnet-ef', 'dotnet-build-cache', 'aspire', 'omnisharp', 'marksman', 'terraform-ls', 'helm_ls', 'kind', 'kubectl', 'helm', 'stripe'].map(name => 'usr/local/bin/' + name)]);
}

}

if (process.argv.includes('--chrome')) {
// Google publishes Linux Chrome for amd64. ARM features already have native
// Playwright Chromium; use that for the same Chrome-compatible entry points.
if (arch === 'x64') {
  download(`https://dl.google.com/linux/chrome/deb/pool/main/g/google-chrome-stable/google-chrome-stable_${lock.chrome.version}_amd64.deb`, '/tmp/teck-chrome.deb', lock.chrome.sha256);
  run('apt-get', ['update']);
  run('apt-get', ['install', '-y', '--no-install-recommends', '/tmp/teck-chrome.deb']);
  rmSync('/tmp/teck-chrome.deb');
  rmSync('/var/lib/apt/lists', { recursive: true, force: true });
} else {
  link('/usr/local/bin/chromium', '/usr/local/bin/google-chrome-stable');
  link('/usr/local/bin/chromium', '/usr/local/bin/google-chrome');
}
}
