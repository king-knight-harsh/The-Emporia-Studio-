import { customerEmail, studioEmail } from './quote-emails.js';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import isEmail from 'validator/lib/isEmail.js';

const maxBodyBytes = 8192;
const unavailable = 'We couldn’t send your quote request. You can email us using the link below.';

function reply(status, data, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

async function readPayload(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > maxBodyBytes) {
    throw new RangeError('Invalid payload size');
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBodyBytes) {
        await reader.cancel();
        throw new RangeError('Invalid payload size');
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

function validate(payload) {
  const fields = {};
  const quote = {};
  const limits = { name: 80, business: 100, email: 254, phone: 40, message: 850 };
  for (const [field, limit] of Object.entries(limits)) {
    const value = typeof payload?.[field] === 'string' ? payload[field].trim() : '';
    if (!value || value.length > limit || (field !== 'message' && /[\r\n]/.test(value))) {
      fields[field] = 'Please enter a value of up to ' + limit + ' characters.';
    }
    quote[field] = value;
  }
  if (!fields.email && !isEmail(quote.email, { allow_utf8_local_part: false })) {
    fields.email = 'Enter a valid email address, such as name@example.com.';
  }
  if (!fields.phone) {
    const phone = parsePhoneNumberFromString(quote.phone, { defaultCountry: 'CA', extract: false });
    if (!phone?.isValid()) {
      fields.phone = 'Enter a valid phone number with an area code. For international numbers, include the country code.';
    } else {
      quote.phone = phone.formatInternational();
    }
  }
  return { quote, fields };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/quote') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') {
      return reply(405, { message: 'Use POST to submit a quote request.' }, { Allow: 'POST' });
    }
    if (request.headers.get('Origin') !== url.origin) {
      return reply(403, { message: 'Submit the form from the studio website.' });
    }
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return reply(415, { message: 'Send the request as JSON.' });
    }

    let payload;
    try {
      payload = await readPayload(request);
    } catch (error) {
      return reply(error instanceof RangeError ? 413 : 400, { message: 'Invalid request. Please check the form and try again.' });
    }

    const { quote, fields } = validate(payload);
    if (Object.keys(fields).length) {
      return reply(422, { message: 'Please review the highlighted fields.', fields });
    }

    const apiKey = env.RESEND_API_KEY?.trim().replace(/^Bearer\s+/i, '').trim();
    if (!apiKey || !env.QUOTE_FROM || !env.QUOTE_TO) {
      console.error('Quote delivery setup is incomplete.');
      return reply(503, { message: unavailable, emailFallback: true });
    }

    const { success } = await env.QUOTE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
    if (!success) {
      return reply(429, { message: 'Too many requests. Wait a minute and try again.' }, { 'Retry-After': '60' });
    }


    const requestId = /^[a-f0-9-]{36}$/i.test(request.headers.get('X-Request-ID') || '')
      ? request.headers.get('X-Request-ID')
      : crypto.randomUUID();
    const reference = 'EW-' + requestId.slice(0, 8).toUpperCase();
    const notification = studioEmail(quote, env.QUOTE_TO, reference);
    if (!await sendEmail(notification, env, apiKey, 'studio/' + requestId)) {
      return reply(503, { message: unavailable, emailFallback: true });
    }

    const confirmation = customerEmail(quote.email, env.QUOTE_TO, reference);
    const confirmationSent = await sendEmail(confirmation, env, apiKey, 'customer/' + requestId);
    return reply(200, { sent: true, confirmationSent, reference });
  }
};

async function sendEmail(message, env, apiKey, deliveryKey) {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Idempotency-Key': deliveryKey,
        'User-Agent': 'EmporiaWebStudio/1.0',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ from: env.QUOTE_FROM, ...message }),
      signal: AbortSignal.timeout(10000)
    });
    if (response.ok) return true;
    const providerError = await response.json().catch(() => null);
    const detail = typeof providerError?.message === 'string' ? providerError.message : '';
    const reason = [
      [/api key|authorization|access token/i, 'API key rejected'],
      [/not verified|verify.{0,32}domain/i, 'sending domain verification'],
      [/reply.to/i, 'reply-to address'],
      [/sender|from address|from field/i, 'sender address'],
      [/recipient|to address|to field/i, 'recipient address']
    ].find(([pattern]) => pattern.test(detail))?.[1];
    const providerCode = typeof providerError?.name === 'string' && /^[a-z_]{1,40}$/.test(providerError.name)
      ? providerError.name
      : 'unknown';
    console.error('Resend rejected the quote request.', response.status, providerCode, reason ?? 'See Resend API logs.');
  } catch {
    console.error('Resend could not be reached for quote delivery.');
  }
  return false;
}
