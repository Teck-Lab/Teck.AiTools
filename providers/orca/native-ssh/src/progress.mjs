import { stripVTControlCharacters } from 'node:util';

// Orca appends stderr to a small text log. Never echo the full CLI stream
// (SSH config, inventory, registry diagnostics) or synthesize a percentage.
function dockerSummary(line) {
  const phase = /\b(download(?:ing)?|pull(?:ing)?|extract(?:ing)?|unpack(?:ing)?|creat(?:e|ing))\b/i.exec(line)?.[1];
  if (!phase) return;
  const label = /^(extract|unpack)/i.test(phase) ? 'Image extraction'
    : /^creat/i.test(phase) ? 'VM creation' : 'Image download';
  const percent = /\b(?:100|\d{1,2})(?:\.\d+)?%/.exec(line)?.[0];
  const bytes = /\b\d+(?:\.\d+)?\s*[kmgt]?i?b\s*\/\s*\d+(?:\.\d+)?\s*[kmgt]?i?b\b/i.exec(line)?.[0];
  const rate = /\b\d+(?:\.\d+)?\s*[kmgt]?i?b\/s\b/i.exec(line)?.[0];
  return [label, percent, bytes, rate].filter(Boolean).join(' · ');
}

export async function withProgress(write, operation) {
  const start = Date.now();
  let stage, last, pending = '', firstDockerLine = true;
  function report(message) {
    last = Date.now();
    write(`[${Math.floor((last - start) / 1000)}s] ${message}\n`);
  }
  function dockerOutput(chunk) {
    const lines = (pending + chunk).split(/[\r\n]/);
    pending = lines.pop().slice(-1024);
    for (const line of lines) {
      const summary = dockerSummary(stripVTControlCharacters(line));
      if (!summary) continue;
      stage = summary;
      if (firstDockerLine || Date.now() - last >= 5000) report(stage);
      firstDockerLine = false;
    }
  }
  const timer = setInterval(() => {
    if (stage && Date.now() - last >= 15000) report(`Still waiting · ${stage.split(' · ')[0]}`);
  }, 5000);
  timer.unref();
  try {
    return await operation(message => { stage = message; report(message); }, dockerOutput);
  } catch (error) {
    if (stage) report(`Failed during ${stage}`);
    throw error;
  } finally {
    clearInterval(timer);
  }
}
