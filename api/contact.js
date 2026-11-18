const MAX_LENGTH = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
};

function sendJson(res, status, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(payload);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Método no permitido.' });
  }

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return sendJson(res, 403, { error: 'No se pudo validar el origen del envío.' });
      }
    } catch {
      return sendJson(res, 403, { error: 'No se pudo validar el origen del envío.' });
    }
  }

  const { GOOGLE_SCRIPT_URL, GOOGLE_SCRIPT_TOKEN } = process.env;
  if (!GOOGLE_SCRIPT_URL || !GOOGLE_SCRIPT_TOKEN) {
    return sendJson(res, 503, { error: 'El formulario todavía no está configurado para recibir mensajes.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (typeof body.website === 'string' && body.website.trim()) {
    return sendJson(res, 200, { ok: true });
  }

  const values = {};
  for (const [field, maxLength] of Object.entries(MAX_LENGTH)) {
    if (typeof body[field] !== 'string') {
      return sendJson(res, 400, { error: 'Revisa los campos del formulario.' });
    }
    values[field] = body[field].trim();
    if (!values[field] || values[field].length > maxLength) {
      return sendJson(res, 400, { error: 'Revisa los campos del formulario.' });
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    return sendJson(res, 400, { error: 'Introduce un correo electrónico válido.' });
  }

  try {
    const providerResponse = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
        website: typeof body.website === 'string' ? body.website : '',
        token: GOOGLE_SCRIPT_TOKEN,
      }),
    });
    const result = await providerResponse.json().catch(() => null);
    if (!providerResponse.ok || !result?.ok) {
      console.error('Google Apps Script no pudo enviar el mensaje:', providerResponse.status);
      return sendJson(res, 502, { error: 'No se pudo enviar el mensaje. Inténtalo más tarde.' });
    }
  } catch {
    console.error('No se pudo conectar con Google Apps Script.');
    return sendJson(res, 502, { error: 'No se pudo enviar el mensaje. Inténtalo más tarde.' });
  }

  return sendJson(res, 200, { ok: true });
}
