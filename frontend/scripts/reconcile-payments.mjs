const url = process.env.APP_URL;
const secret = process.env.CRON_SECRET;
if (!url || !secret) throw new Error('APP_URL and CRON_SECRET must be configured.');
try {
  const response = await fetch(new URL('/api/maintenance/reconcile-payments', url), { method: 'POST', headers: { Authorization: `Bearer ${secret}` } });
  if (!response.ok) throw new Error('Reconciliation request failed');
  const result = await response.json();
  console.log('Payment reconciliation:', JSON.stringify(result.data));
} catch { console.error('Payment reconciliation failed. Check application availability and configuration.'); process.exitCode = 1; }
