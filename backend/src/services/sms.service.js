export async function sendSms({ to, content }) {
  if (!to) return { delivered: false, reason: 'No recipient' };
  console.log('[MOCK SMS]', { to, content });
  return { delivered: true, mocked: true };
}
