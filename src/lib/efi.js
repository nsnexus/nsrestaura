import { fetchWithRetry } from './httpRetry';

function readEnvValue(env, name) {
  return String((env && env[name]) || process.env[name] || '').trim();
}

function getEfiMode(env) {
  return readEnvValue(env, 'EFI_ENV') === 'production' ? 'production' : 'sandbox';
}

function getBaseUrl(env) {
  return getEfiMode(env) === 'production'
    ? 'https://pix.api.efipay.com.br'
    : 'https://pix-h.api.efipay.com.br';
}

function getRelayFetch(env) {
  const proxyUrl = readEnvValue(env, 'EFI_PROXY_URL');
  const proxySecret = readEnvValue(env, 'EFI_PROXY_SECRET');
  if (!proxyUrl || !proxySecret) {
    throw new Error('EFI_PROXY_URL/EFI_PROXY_SECRET não configurados neste ambiente.');
  }
  const efiEnv = getEfiMode(env);

  return async (efiUrl, options = {}) => {
    const path = new URL(efiUrl).pathname;
    return fetch(`${proxyUrl}/relay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Efi-Proxy-Secret': proxySecret,
      },
      body: JSON.stringify({
        env: efiEnv,
        path,
        method: options.method || 'GET',
        headers: options.headers || {},
        body: options.body || null,
      }),
      signal: options.signal,
    });
  };
}

async function getAccessToken(env) {
  const clientId = readEnvValue(env, 'EFI_CLIENT_ID');
  const clientSecret = readEnvValue(env, 'EFI_CLIENT_SECRET');
  if (!clientId || !clientSecret) {
    throw new Error('EFI_CLIENT_ID/EFI_CLIENT_SECRET não configurados.');
  }

  const relayFetch = getRelayFetch(env);
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetchWithRetry(
    `${getBaseUrl(env)}/oauth/token`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ grant_type: 'client_credentials' }),
      signal: AbortSignal.timeout(10000),
    },
    2,
    relayFetch
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const err = new Error(`Falha ao autenticar na Efí (HTTP ${res.status}): ${errText}`);
    err.efiStatus = res.status;
    err.efiStage = 'auth';
    err.efiEnv = getEfiMode(env) + '-' + (clientId ? clientId.slice(-4) : 'none');
    throw err;
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error('Resposta de autenticação da Efí sem access_token.');
  }
  return data.access_token;
}

function generateTxid(orderId) {
  const base = String(orderId || 'NSRESTAURA').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 15);
  const suffix = (Date.now().toString(36) + Math.random().toString(36).slice(2))
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();
  let txid = (base + suffix).slice(0, 35);
  while (txid.length < 26) txid += '0';
  return txid;
}

async function createPixCharge({ orderId, amount, description }, env) {
  if (!orderId || typeof amount !== 'number' || amount <= 0) {
    throw new Error('createPixCharge requer orderId e amount válidos.');
  }

  const chave = readEnvValue(env, 'EFI_PIX_KEY');
  if (!chave) {
    throw new Error('EFI_PIX_KEY não configurada.');
  }

  const accessToken = await getAccessToken(env);
  const relayFetch = getRelayFetch(env);
  const txid = generateTxid(orderId);

  const body = {
    calendario: { expiracao: 3600 },
    valor: { original: amount.toFixed(2) },
    chave,
    solicitacaoPagador: (description || `Pedido Restauração ${orderId}`).slice(0, 140),
  };

  const res = await fetchWithRetry(
    `${getBaseUrl(env)}/v2/cob/${txid}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    },
    2,
    relayFetch
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const err = new Error(`Falha ao criar cobrança Pix na Efí (HTTP ${res.status}): ${errText}`);
    err.efiStatus = res.status;
    err.efiStage = 'cob';
    err.efiEnv = getEfiMode(env);
    throw err;
  }

  const data = await res.json();
  return {
    txid: data.txid || txid,
    pixCopiaECola: data.pixCopiaECola || '',
    status: data.status || 'ATIVA',
  };
}

async function getChargeStatus(txid, env) {
  if (!txid) return null;

  const accessToken = await getAccessToken(env);
  const relayFetch = getRelayFetch(env);

  const res = await fetchWithRetry(
    `${getBaseUrl(env)}/v2/cob/${txid}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(10000),
    },
    2,
    relayFetch
  );

  if (!res.ok) {
    if (res.status === 404) return null;
    const errText = await res.text().catch(() => '');
    throw new Error(`Falha ao consultar cobrança Pix na Efí (HTTP ${res.status}): ${errText}`);
  }

  return res.json();
}

export {
  getEfiMode,
  generateTxid,
  createPixCharge,
  getChargeStatus
};
