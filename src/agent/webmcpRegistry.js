const owners = new WeakSet();
export function register(host, tools) {
  const nav = host.navigator;
  const legacy = nav && 'modelContext' in nav && nav.modelContext;
  const api = [legacy, host.document?.modelContext, host.toolManager].find(
    (x) => typeof x?.registerTool === 'function',
  );
  const idle = (status) => ({ ready: Promise.resolve(status), dispose() {} });
  if (!api) return idle('Unsupported');
  if (owners.has(api)) return idle('Already registered');
  owners.add(api);
  const controller = new AbortController();
  const names = [];
  function dispose() {
    if (controller.signal.aborted) return;
    controller.abort();
    if (typeof api.unregisterTool === 'function')
      for (const name of names) api.unregisterTool(name);
    owners.delete(api);
  }
  // Defer registration so StrictMode can dispose the provisional mount first.
  const ready = Promise.resolve().then(async () => {
    try {
      for (const {
        name,
        description,
        inputSchema,
        annotations,
        execute,
      } of tools) {
        if (controller.signal.aborted) return 'Canceled';
        const properties = {
          description,
          inputSchema,
          annotations,
          outputSchema: {
            type: 'object',
            properties: {
              ok: { type: 'boolean' },
              data: { type: 'object' },
              error: { type: 'string' },
            },
            required: ['ok'],
          },
        };
        const descriptor =
          api === host.toolManager
            ? { name, execute, naturalLanguageProperties: properties }
            : { name, execute, ...properties };
        const pending = api.registerTool(descriptor, {
          signal: controller.signal,
        });
        if (pending?.then) await pending;
        if (controller.signal.aborted) {
          api.unregisterTool?.(name);
          return 'Canceled';
        }
        names.push(name);
      }
      return 'Registered · 3 tools';
    } catch {
      dispose();
      return 'Registration failed';
    }
  });
  return { ready, dispose };
}
