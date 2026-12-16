const express = require('express');
const axios = require('axios');

const app = express();
const PORT = 3000;
const UPSTREAM_BASE = 'https://transactioninfo.ethiotelecom.et/receipt';

const ALPHANUM_RE = /^[A-Za-z0-9]+$/;

function logRequest(ref, outcome, extra = '') {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ref=${ref} outcome=${outcome} ${extra}`);
}

app.get('/health', (_req, res) => {
  res.type('text/plain').send('OK');
});

app.get('/receipt/:ref', async (req, res) => {
  const ref = req.params.ref;

  if (!ref || !ALPHANUM_RE.test(ref)) {
    logRequest(ref || '(empty)', 'INVALID_REF');
    return res.status(400).json({ error: 'Invalid reference format' });
  }

  const url = `${UPSTREAM_BASE}/${ref}`;

  try {
    const response = await axios.get(url, {
      timeout: 20000,
      maxRedirects: 3,
      validateStatus: (status) => status < 500,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
      responseType: 'text',
    });

    if (response.status === 404) {
      logRequest(ref, 'UPSTREAM_404');
      return res.status(404).json({ error: 'Receipt not found' });
    }

    logRequest(ref, `UPSTREAM_${response.status}`);
    return res.status(response.status).type('text/html').send(response.data);
  } catch (err) {
    let detail = err.message;
    if (err.code === 'ECONNABORTED') detail = 'Request timeout';
    else if (err.code === 'ENOTFOUND' || err.code === 'ECONNREFUSED') detail = 'Upstream unreachable';
    else if (err.response) detail = `Upstream status ${err.response.status}`;

    logRequest(ref, 'NETWORK_ERROR', `detail=${detail}`);
    return res.status(502).json({ error: 'Upstream unreachable', detail });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Telebirr proxy listening on 0.0.0.0:${PORT}`);
});
