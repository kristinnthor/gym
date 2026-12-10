const origin = 'https://gym.kristinn.eu';
const siteOrigins = new Set([origin, 'https://gym-shuffle.kiddithor.chatgpt.site']);
const callback = `${origin}/auth/google/callback`;
const flowCookie = '__Host-gym-flow';
const sessionCookie = '__Host-gym-session';
const fiveMinutes = 300;
const month = 30 * 24 * 60 * 60;
const secretPattern = /^[A-Za-z0-9_-]{43}$/;
const encoder = new TextEncoder();

export function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decode64(value) {
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), character => character.charCodeAt(0));
}

function randomSecret() {
  return base64url(crypto.getRandomValues(new Uint8Array(32)));
}

async function hashBytes(value) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

export async function identityHash(value) {
  return Array.from(await hashBytes(value), byte => byte.toString(16).padStart(2, '0')).join('');
}

function secondsNow() {
  return Math.floor(Date.now() / 1000);
}

function cookieValue(request, name) {
  const pairs = (request.headers.get('cookie') || '').split(';');
  const value = pairs.find(pair => pair.trim().startsWith(`${name}=`))?.trim().slice(name.length + 1);
  return secretPattern.test(value || '') ? value : null;
}

function cookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
}

function redirect(location, cookies = []) {
  const headers = new Headers({ location, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  for (const value of cookies) headers.append('set-cookie', value);
  return new Response(null, { status: 303, headers });
}

function escape(value) {
  return String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

export function socialPreviewMetadata(path) {
  const description = 'Shuffle a 40–60 minute gym workout and follow illustrated exercise guides.';
  const image = `${origin}/assets/social-card.jpg`;
  const alt = 'Gym Shuffle wordmark beside dumbbells and a kettlebell.';
  return `
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Gym Shuffle">
  <meta property="og:title" content="Gym Shuffle">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${new URL(path, origin).href}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Gym Shuffle">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${alt}">`;
}

function page(title, content, status = 200, { home = false, form = false } = {}) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${home ? title : `${title} · Gym Shuffle`}</title>${home ? socialPreviewMetadata('/') : ''}<style>
  :root{color-scheme:light}*{box-sizing:border-box}body{margin:0;padding:clamp(1rem,6vw,3.5rem);background:#f5f5ef;color:#191b17;font:16px/1.5 system-ui,sans-serif}
  main{max-width:620px;margin:8vh auto 0;padding:clamp(1.1rem,5vw,2rem);background:#fff;border:1px solid #dedfd6;border-radius:1rem}h1{font-size:clamp(2rem,6vw,3.2rem);line-height:1;margin:.65rem 0;letter-spacing:-.05em}
  .brand{font-weight:800;color:#364421}.button,button{display:inline-flex;align-items:center;min-height:44px;padding:.6rem .8rem;border-radius:.55rem;background:#d8f66d;border:1px solid #bfd665;color:#19200e;font:inherit;font-weight:750;text-decoration:none;cursor:pointer}
  input{font:inherit;min-height:44px;border:1px solid #a6ad99;border-radius:.5rem;padding:.5rem;margin:.3rem 0;width:100%}a{color:#344622}li{margin:.4rem 0}.row{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem;justify-content:space-between}.row form{margin:0}.row button{background:#f5f5ef;border-color:#dedfd6;font-size:.9rem}
  :focus-visible{outline:3px solid #92a664;outline-offset:4px}
  .home{max-width:820px;margin-top:clamp(1rem,7vh,5rem);padding:clamp(1.5rem,6vw,4rem);border:none;color:#f9faf2;background:linear-gradient(90deg,#171a16 10%,#171a16f5 42%,#171a1650),#171a16 url('/assets/hero.jpg') right center/auto 115% no-repeat}
  .home h1{max-width:12ch;font-size:clamp(2.75rem,7vw,5rem);margin:0 0 .6rem}
  .home p{max-width:39ch;margin:.75rem 0;color:#e6e8dd}.home a:not(.button){color:inherit;text-underline-offset:.17em}
  .home-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:1.2rem 0 .7rem}
  .home .button-secondary{background:#191c17;color:#f9faf2;border-color:#a7ad99}
  .home .home-links{font-size:.875rem}
  </style></head><body><main${home ? ' class="home"' : ''}>${home ? '' : '<div class="brand">Gym Shuffle</div>'}<h1>${title}</h1>${content}</main></body></html>`;
  return new Response(html, { status, headers: {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'referrer-policy': form ? 'same-origin' : 'no-referrer',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  } });
}

export function googleEnabled(env) {
  return Boolean(env.GYM_GOOGLE_CLIENT_ID && env.GYM_GOOGLE_CLIENT_SECRET && env.DB);
}

export function googleRequired(env) {
  return googleEnabled(env) && env.GYM_GOOGLE_REQUIRED === '1';
}

export function isSiteOrigin(request) {
  const requestOrigin = request.headers.get('origin');
  return requestOrigin === new URL(request.url).origin || siteOrigins.has(requestOrigin);
}

export function homePage() {
  return page('Gym Shuffle', `<p>Build a 40–60 minute gym session from the equipment you have. Follow illustrated guides and save your workouts.</p>
    <div class="home-actions">
      <a class="button" href="/guest">Continue as guest</a>
      <a class="button button-secondary" href="/auth/google">Sign in with Google</a>
    </div>
    <p class="home-links">Guest workouts stay on this device. Sign in with your invited Google account to sync. <a href="/privacy">Privacy</a></p>`, 200, { home: true });
}

export function signInPage(message = 'Use the Google account invited to Gym Shuffle.', status = 200) {
  return page('Sign in', `<p>${escape(message)}</p><p><a class="button" href="/auth/google">Continue with Google</a></p><p><a href="/guest">Continue as guest</a> · <a href="/privacy">Privacy</a></p>`, status);
}

export function privacyPage() {
  return page('Privacy', '<p>Gym Shuffle uses your Google account identifier and verified email to sign you in and check whether you have access. Google sign-in uses basic account information.</p><p>Guest workouts, exercise stars and intensity settings are saved in your browser. Workouts completed while signed in sync to your account. Each account can view its own training history. The owner’s Sunday check-in reads the owner’s synced workouts only.</p><p>Ask the person who shared Gym Shuffle with you to remove your access or your synced workout data.</p><p><a href="/">Gym Shuffle</a></p>');
}

export async function googlePrincipal(request, env, ownerHash) {
  const token = cookieValue(request, sessionCookie);
  if (!token || !googleEnabled(env)) return null;
  const record = await env.DB.prepare(`
    SELECT subject, email_hash AS emailHash FROM gym_google_sessions
    WHERE token_hash = ? AND expires > ? AND
    (email_hash = ? OR email_hash IN (SELECT email_hash FROM gym_google_invites))
  `).bind(await identityHash(token), secondsNow(), ownerHash).first();
  return record && { id: `google:${record.subject}`, isOwner: record.emailHash === ownerHash, provider: 'google' };
}

async function beginGoogle(env) {
  const state = randomSecret();
  const verifier = randomSecret();
  const nonce = randomSecret();
  const now = secondsNow();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM gym_google_login WHERE expires <= ?').bind(now),
    env.DB.prepare('INSERT INTO gym_google_login (state_hash, nonce, verifier, expires) VALUES (?, ?, ?, ?)')
      .bind(await identityHash(state), nonce, verifier, now + fiveMinutes),
  ]);
  const link = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  link.search = new URLSearchParams({
    client_id: env.GYM_GOOGLE_CLIENT_ID, redirect_uri: callback, response_type: 'code',
    scope: 'openid email', state, nonce, code_challenge_method: 'S256',
    code_challenge: base64url(await hashBytes(verifier)), prompt: 'select_account',
  }).toString();
  return redirect(link.href, [cookie(flowCookie, state, fiveMinutes)]);
}

export async function verifyGoogleToken(token, clientId, nonce) {
  if (typeof token !== 'string' || token.length > 8192) return null;
  const pieces = token.split('.');
  if (pieces.length !== 3 || !pieces.every(piece => /^[A-Za-z0-9_-]+$/.test(piece))) return null;
  const [header, payload, signature] = pieces;
  const decoder = new TextDecoder();
  const metadata = JSON.parse(decoder.decode(decode64(header)));
  const claims = JSON.parse(decoder.decode(decode64(payload)));
  const now = secondsNow();
  if (metadata.alg !== 'RS256' || !metadata.kid || !['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss)
    || claims.aud !== clientId || (claims.azp && claims.azp !== clientId) || claims.nonce !== nonce
    || !Number.isFinite(claims.exp) || claims.exp <= now || !Number.isFinite(claims.iat) || claims.iat > now + 60
    || claims.email_verified !== true || typeof claims.sub !== 'string' || !claims.sub || !cleanEmail(claims.email)) return null;
  const response = await fetch('https://www.googleapis.com/oauth2/v3/certs', { redirect: 'manual' });
  if (!response.ok) return null;
  const { keys } = await response.json();
  const jwk = keys?.find(key => key.kid === metadata.kid && key.kty === 'RSA');
  if (!jwk) return null;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  if (!await crypto.subtle.verify(algorithm, key, decode64(signature), encoder.encode(`${header}.${payload}`))) return null;
  return { subject: claims.sub, email: cleanEmail(claims.email) };
}

async function completeGoogle(request, env, ownerHash) {
  const params = new URL(request.url).searchParams;
  const state = params.get('state');
  const code = params.get('code');
  const failed = () => redirect('/auth/sign-in?result=retry', [cookie(flowCookie, '', 0)]);
  if (!code || !state || state !== cookieValue(request, flowCookie)) return failed();
  const now = secondsNow();
  const flow = await env.DB.prepare(`
    DELETE FROM gym_google_login WHERE state_hash = ? AND expires > ?
    RETURNING nonce, verifier
  `).bind(await identityHash(state), now).first();
  if (!flow) return failed();
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    // Reject redirects with the response status so older Workers never forward credentials.
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, client_id: env.GYM_GOOGLE_CLIENT_ID,
      client_secret: env.GYM_GOOGLE_CLIENT_SECRET, redirect_uri: callback, code_verifier: flow.verifier,
    }),
  });
  if (!response.ok) return failed();
  const { id_token: idToken } = await response.json();
  const account = await verifyGoogleToken(idToken, env.GYM_GOOGLE_CLIENT_ID, flow.nonce);
  if (!account) return failed();
  const emailHash = await identityHash(account.email);
  const allowed = emailHash === ownerHash || await env.DB.prepare('SELECT email_hash FROM gym_google_invites WHERE email_hash = ?').bind(emailHash).first();
  if (!allowed) return redirect('/auth/sign-in?result=invite', [cookie(flowCookie, '', 0)]);
  const token = randomSecret();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM gym_google_sessions WHERE expires <= ?').bind(now),
    env.DB.prepare('INSERT INTO gym_google_sessions (token_hash, subject, email_hash, expires) VALUES (?, ?, ?, ?)')
      .bind(await identityHash(token), account.subject, emailHash, now + month),
  ]);
  return redirect('/', [cookie(flowCookie, '', 0), cookie(sessionCookie, token, month)]);
}

export async function ownerProfile(env, ownerHash, principalId) {
  const stored = await env.DB.prepare('SELECT owner_id FROM gym_owner_profile WHERE email_hash = ?').bind(ownerHash).first();
  if (stored) return stored.owner_id;
  const existing = await env.DB.prepare(`
    SELECT owner_id FROM gym_workouts WHERE owner_hash = ? ORDER BY completed_at, workout_id LIMIT 1
  `).bind(ownerHash).first();
  await env.DB.prepare(`
    INSERT INTO gym_owner_profile (email_hash, owner_id) VALUES (?, ?) ON CONFLICT DO NOTHING
  `).bind(ownerHash, existing?.owner_id || principalId).run();
  return (await env.DB.prepare('SELECT owner_id FROM gym_owner_profile WHERE email_hash = ?').bind(ownerHash).first()).owner_id;
}

export async function googleRoutes(request, env, ownerHash) {
  const url = new URL(request.url);
  if (url.pathname === '/privacy' && request.method === 'GET') return privacyPage();
  if (!url.pathname.startsWith('/auth/')) return null;
  if (!googleEnabled(env)) return new Response('Google sign-in is unavailable.', { status: 503 });
  if (url.origin !== origin) return redirect(origin);
  try {
    if (url.pathname === '/auth/google' && request.method === 'GET') return await beginGoogle(env);
    if (url.pathname === '/auth/google/callback' && request.method === 'GET') return await completeGoogle(request, env, ownerHash);
    if (url.pathname === '/auth/sign-in' && request.method === 'GET') {
      const error = url.searchParams.get('result');
      if (error === 'invite') return signInPage('This Google account has no invitation. Ask the person who shared Gym Shuffle to add it.', 403);
      if (error === 'retry') return signInPage('That sign-in could not be completed. Try signing in again.', 400);
      return signInPage();
    }
    if (url.pathname === '/auth/sign-out' && request.method === 'POST' && request.headers.get('origin') === origin) {
      const token = cookieValue(request, sessionCookie);
      if (token) await env.DB.prepare('DELETE FROM gym_google_sessions WHERE token_hash = ?').bind(await identityHash(token)).run();
      return redirect('/', [cookie(sessionCookie, '', 0)]);
    }
  } catch {
    return signInPage('Google sign-in is temporarily unavailable. Try again in a moment.', 503);
  }
  return new Response('Not found', { status: 404 });
}

export async function manageGoogleSharing(request, env, principal) {
  if (!principal?.isOwner || !googleEnabled(env)) return new Response('Not found', { status: 404 });
  if (request.method === 'POST') {
    if (!isSiteOrigin(request)) {
      return page('Share access', '<p>Open the sharing page in Gym Shuffle and try again.</p><p><a href="/sharing">Return to sharing</a></p>', 403);
    }
    const form = await request.formData();
    const email = cleanEmail(form.get('email'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return page('Share access', '<p>Enter a valid Google account email address.</p><p><a href="/sharing">Return to sharing</a></p>', 400);
    }
    const emailHash = await identityHash(email);
    if (form.get('action') === 'remove') {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM gym_google_invites WHERE email_hash = ?').bind(emailHash),
        env.DB.prepare('DELETE FROM gym_google_sessions WHERE email_hash = ?').bind(emailHash),
      ]);
    } else if (form.get('action') === 'add') {
      await env.DB.prepare('INSERT INTO gym_google_invites (email_hash, email) VALUES (?, ?) ON CONFLICT DO NOTHING')
        .bind(emailHash, email).run();
    } else {
      return new Response('Invalid action', { status: 400 });
    }
    return redirect('/sharing');
  }
  if (request.method !== 'GET') return new Response('Method unavailable', { status: 405 });
  const { results } = await env.DB.prepare('SELECT email FROM gym_google_invites ORDER BY email LIMIT 100').all();
  const list = results.map(({ email }) => `<li class="row"><span>${escape(email)}</span><form method="post"><input type="hidden" name="email" value="${escape(email)}"><button name="action" value="remove">Remove access</button></form></li>`).join('');
  return page('Share access', `<p>Add the Google account email of someone you want to invite, then send them the link yourself.</p>
    <form method="post" action="/sharing"><label for="email">Google account email</label><input id="email" name="email" type="email" maxlength="254" required><button name="action" value="add">Allow access</button></form>
    ${list ? `<ul>${list}</ul>` : '<p>No guests added yet.</p>'}
    <p><a href="/">Back to Gym Shuffle</a> · <a href="/privacy">Privacy</a></p>`, 200, { form: true });
}
