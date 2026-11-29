import { checkPublication, publicationCall } from './lib/teck-cloud-coverage.mjs';

export default function teckCloudCoverageGate(pi) {
  pi.on('tool_call', event => {
    const call = publicationCall(event);
    if (!call) return;
    const reason = checkPublication(call.tool, call.input);
    if (reason) return { block: true, reason };
  });
}
