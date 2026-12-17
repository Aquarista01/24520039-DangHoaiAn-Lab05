export async function authorize({ client, manual, consent, text, signal }) {
  signal.throwIfAborted();
  let approved = false,
    asked = false;
  const review = async () => {
    if (asked || signal.aborted) return false;
    asked = true;
    approved = (await consent(text, signal, manual)) === true;
    return approved && !signal.aborted;
  };
  if (!manual && typeof client?.requestUserInteraction !== 'function')
    return false;
  const canceled = new Promise((resolve) =>
    signal.addEventListener('abort', () => resolve(false), { once: true }),
  );
  const result = await Promise.race([
    canceled,
    manual ? review() : client.requestUserInteraction(review),
  ]);
  return result === true && approved && !signal.aborted;
}
