import { checkNestedPush, checkPublication, publicationCall } from './lib/teck-cloud-coverage.mjs';

export default function teckCloudCoverageGate(pi) {
  pi.on('tool_call', (event, ctx) => {
    const call = publicationCall(event);
    if (!call) return;
    const reason = call.tool === 'bash'
      ? checkNestedPush(call.input?.command, ctx?.cwd)
      : checkPublication(call.tool, call.input);
    if (reason) return { block: true, reason };
  });
}
