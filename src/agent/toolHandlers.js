import { z } from 'zod';
import { record, evidence, metrics } from '../data/evidence.js';
import { authorize } from './consentGate.js';
const lookup = z.strictObject({
  reelId: z.enum(evidence.map((r) => r.reelId)),
});
const proposal = lookup.extend({
  verifiedData: z.strictObject({
    fps: z.number(),
    verticalRecoilDeg: z.number(),
    syncOffsetMs: z.number(),
  }),
});
const specs = [
  [
    'queryEvidenceTelemetry',
    'Read demonstration rates and recoil.',
    'telemetry',
  ],
  ['compareBanTimeline', 'Compare two scenario times in UTC.', 'timeline'],
  [
    'draftCommunityAppeal',
    'Stage a local review request after human consent. Never publish.',
    null,
  ],
];
export async function readRecord(id, part, signal) {
  const res = await fetch(
    '/api/v2/reels/' + encodeURIComponent(id) + '/' + part,
    { signal, cache: 'no-store' },
  );
  if (!res.ok) throw Error('Read failed');
  return res.json();
}
export function createTools({
  read = readRecord,
  consent,
  stage,
  signal,
  timeout = 30000,
}) {
  return specs.map(([name, description, part]) => {
    const schema = part ? lookup : proposal;
    const inputSchema = z.toJSONSchema(schema, { target: 'draft-7' });
    delete inputSchema.$schema;
    async function run(input, client, manual) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const scope = AbortSignal.any(
          [
            controller.signal,
            signal,
            client?.signal,
            client instanceof AbortSignal ? client : null,
          ].filter(Boolean),
        );
        scope.throwIfAborted();
        const { reelId, verifiedData } = schema.parse(input);
        const row = evidence.find((r) => r.reelId === reelId);
        const expected = record(row, part || 'telemetry');
        const data = await read(reelId, part || 'telemetry', scope);
        scope.throwIfAborted();
        // Accept only exact known records. Descriptions and instructions cannot enter the proposal.
        if (
          !data ||
          Object.keys(data).length !== Object.keys(expected).length ||
          Object.entries(expected).some(([key, v]) => data[key] !== v)
        )
          throw Error();
        if (part) return { ok: true, data: expected };
        if (
          Object.entries(metrics(row)).some(([k, v]) => verifiedData[k] !== v)
        )
          throw Error();
        const text =
          'Please review ' +
          row.player +
          ' / ' +
          reelId +
          ' using original sources. Demonstration only: ' +
          row.fps +
          ' fps, ' +
          row.verticalRecoilDeg +
          '° recoil, ' +
          row.syncOffsetMs +
          ' ms offset. No official finding is implied.';
        if (
          !(await authorize({ client, manual, consent, text, signal: scope }))
        )
          return {
            ok: false,
            error: 'Approval unavailable or declined. No change.',
          };
        scope.throwIfAborted();
        stage(text);
        return { ok: true, data: { staged: true, reelId } };
      } catch {
        return {
          ok: false,
          error: 'Invalid input, canceled operation or unavailable evidence.',
        };
      } finally {
        clearTimeout(timer);
        controller.abort();
      }
    }
    return {
      name,
      description,
      inputSchema,
      annotations: { readOnlyHint: !!part },
      execute: (input, client) => run(input, client, false),
      manual: (input, signal) => run(input, { signal }, true),
    };
  });
}
