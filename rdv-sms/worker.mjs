import { DurableObject } from 'cloudflare:workers';
import { handler, reserveDaily } from './handler.mjs';

export class RdvQuota extends DurableObject {
  reserve(id) {
    return reserveDaily(this.ctx.storage, id, new Date().toISOString().slice(0, 10));
  }
}

export default {
  fetch(req, env) {
    if (!env.TURNSTILE_SECRET || !env.SMS_GATEWAY_URL || !env.SMS_GATEWAY_TOKEN ||
        !/^\+33[67]\d{8}$/.test(env.SMS_DESTINATION ?? '')) {
      return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
    return handler({
      origin: 'https://auxptitsoinscoiffure.fr',
      throttle: async key => (await env.RDV_RATE.limit({ key })).success,
      verify: async (token, hostname) => {
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
          body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
        });
        if (!res.ok) return false;
        const val = await res.json();
        return val.success === true && val.hostname === hostname && val.action === 'rdv_sms';
      },
      reserve: id => env.RDV_QUOTA.get(env.RDV_QUOTA.idFromName('salon')).reserve(id),
      send: async ({ id, message }) => {
        const url = new URL(env.SMS_GATEWAY_URL);
        if (url.protocol !== 'https:' || url.username || url.password) throw Error('gateway config');
        const res = await fetch(url, {
          method: 'POST', redirect: 'error', signal: AbortSignal.timeout(7000),
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.SMS_GATEWAY_TOKEN,
            'Idempotency-Key': id },
          body: JSON.stringify({ to: env.SMS_DESTINATION, message }),
        });
        if (!res.ok || (await res.json()).accepted !== true) throw Error('gateway unavailable');
      },
    })(req);
  }
};
