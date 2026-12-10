import { cleanEmail, googleEnabled, googlePrincipal, googleRequired, googleRoutes, homePage, identityHash, isSiteOrigin, manageGoogleAccounts, ownerProfile } from './google-auth.mjs';

const readFields = `
  workout_id AS id, started_at AS startedAt, completed_at AS completedAt,
  session_type AS type, effort, planned_minutes AS plannedMinutes, exercise_ids AS exerciseIds
`;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const idPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const timestampPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const publicFiles = new Set([
  '/app.mjs', '/history.mjs', '/workouts.mjs', '/styles.css', '/sw.js',
  '/manifest.webmanifest', '/guest.webmanifest',
]);

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
}

function dateString(value, pattern, isoLength) {
  if (typeof value !== 'string' || !pattern.test(value)) return null;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  return new Date(timestamp).toISOString().slice(0, isoLength) === value ? value : null;
}

function sameKey(left, right) {
  if (!right || left?.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < right.length; index++) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

function validateWorkout(body, exercises, types) {
  if (!body || typeof body.id !== 'string' || !idPattern.test(body.id)
    || !types.has(body.type) || !['easy', 'steady'].includes(body.effort)
    || ![40, 50, 60].includes(body.plannedMinutes) || !Array.isArray(body.exerciseIds)
    || body.exerciseIds.length < 1 || body.exerciseIds.length > 16
    || !body.exerciseIds.every(id => exercises.has(id))) return null;
  const completedAt = dateString(body.completedAt, timestampPattern, 24);
  const startedAt = body.startedAt === null ? null : dateString(body.startedAt, timestampPattern, 24);
  if (!completedAt || (body.startedAt !== null && !startedAt)
    || (startedAt && startedAt > completedAt) || Date.parse(completedAt) > Date.now() + 600_000) return null;
  return { id: body.id, startedAt, completedAt, type: body.type, effort: body.effort,
    plannedMinutes: body.plannedMinutes, exerciseIds: body.exerciseIds };
}

function decodeRows(result) {
  return result.results.map(row => ({ ...row, exerciseIds: JSON.parse(row.exerciseIds) }));
}

async function browseWorkouts(request, env, principal, ownerHash, workoutTypes, exerciseIds) {
  const ownerId = principal.isOwner ? await ownerProfile(env, ownerHash, principal.id) : principal.id;
  const who = principal.isOwner ? ownerHash : null;
  const account = await identityHash(`gym-shuffle:${ownerId}`);
  if (request.method === 'GET') {
    const result = await env.DB.prepare(`
      SELECT ${readFields} FROM gym_workouts WHERE owner_id = ?
      ORDER BY completed_at DESC, workout_id DESC LIMIT 500
    `).bind(ownerId).all();
    const viewer = { canManageSharing: principal.isOwner && googleEnabled(env), googleSession: principal.provider === 'google' };
    return json({ version: 1, account, viewer, workouts: decodeRows(result) });
  }
  if (request.method !== 'POST') return json({ error: 'Method unavailable.' }, 405);
  if (!isSiteOrigin(request)) return json({ error: 'Origin unavailable.' }, 403);
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return json({ error: 'Expected JSON.' }, 415);
  }
  if (Number(request.headers.get('content-length')) > 8192) return json({ error: 'Workout is too large.' }, 413);
  const text = await request.text();
  if (text.length > 8192) return json({ error: 'Workout is too large.' }, 413);
  let body;
  try { body = JSON.parse(text); }
  catch { return json({ error: 'Invalid workout.' }, 400); }
  if (body?.account !== account) return json({ error: 'This workout belongs to a different device profile.' }, 409);
  const workout = validateWorkout(body, exerciseIds, workoutTypes);
  if (!workout) return json({ error: 'Invalid workout.' }, 400);
  const day = (workout.startedAt || workout.completedAt).slice(0, 10);
  await env.DB.prepare(`
    INSERT INTO gym_workouts
      (owner_id, owner_hash, workout_id, started_at, completed_at, workout_day, session_type, effort, planned_minutes, exercise_ids)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (owner_id, workout_id) DO NOTHING
  `).bind(ownerId, who, workout.id, workout.startedAt, workout.completedAt, day, workout.type,
    workout.effort, workout.plannedMinutes, JSON.stringify(workout.exerciseIds)).run();
  return json({ saved: workout.id });
}

async function readCheckIn(request, env, ownerHash) {
  if (request.method !== 'GET') return json({ error: 'Method unavailable.' }, 405);
  if (!sameKey(request.headers.get('x-gym-shuffle-read-key'), env.GYM_SHUFFLE_CHECK_IN_KEY)) {
    return json({ error: 'Check-in access required.' }, 401);
  }
  const dates = new URL(request.url).searchParams;
  const since = dateString(dates.get('since'), dayPattern, 10);
  const until = dateString(dates.get('until'), dayPattern, 10);
  if (!since || !until || since > until || Date.parse(until) - Date.parse(since) > 35 * 86_400_000) {
    return json({ error: 'Choose a date range up to 36 days.' }, 400);
  }
  const result = await env.DB.prepare(`
    SELECT ${readFields} FROM gym_workouts
    WHERE owner_hash = ? AND workout_day BETWEEN ? AND ?
    ORDER BY completed_at, workout_id
  `).bind(ownerHash, since, until).all();
  return json({ version: 1, workouts: decodeRows(result) });
}

function serveAsset(request, path, assets) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 });
  const asset = Object.hasOwn(assets, path) ? assets[path] : null;
  if (!asset) return new Response('Not found', { status: 404 });
  const [contentType, encoded] = asset;
  const cacheControl = contentType.startsWith('text/html') || path === '/sw.js'
    ? 'no-cache'
    : 'private, max-age=3600';
  return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(encoded), char => char.charCodeAt(0)), {
    headers: { 'content-type': contentType, 'cache-control': cacheControl, 'x-content-type-options': 'nosniff' },
  });
}

export function gymShuffleWorker(assets, exerciseIds, sessionTypes) {
  const exercises = new Set(exerciseIds);
  const types = new Set(sessionTypes);
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      const { pathname } = url;
      const home = pathname === '/' || pathname === '/index.html';
      if (pathname === '/guest') return serveAsset(request, pathname, assets);
      if (publicFiles.has(pathname) || pathname.startsWith('/assets/')) return serveAsset(request, pathname, assets);
      const protectedPath = ['/api/workouts', '/api/check-in', '/sharing', '/privacy'].includes(pathname)
        || pathname.startsWith('/auth/');
      if (!home && !protectedPath) return new Response('Not found', { status: 404 });
      const requireGoogle = googleRequired(env);
      if (home && !requireGoogle) return serveAsset(request, '/index.html', assets);
      const ownerEmail = cleanEmail(env.GYM_SHUFFLE_OWNER_EMAIL);
      if (!ownerEmail || !env.DB) return home ? homePage() : json({ error: 'Gym Shuffle is temporarily unavailable.' }, 503);
      try {
        const ownerHash = await identityHash(ownerEmail);
        if (url.pathname === '/api/check-in') return await readCheckIn(request, env, ownerHash);
        const auth = await googleRoutes(request, env, ownerHash);
        if (auth) return auth;
        let principal = await googlePrincipal(request, env, ownerHash);
        const userId = request.headers.get('oai-authenticated-user-id');
        const visitorEmail = cleanEmail(request.headers.get('oai-authenticated-user-email'));
        if (!principal && userId && visitorEmail && (!requireGoogle || visitorEmail === ownerEmail)) {
          principal = { id: userId, isOwner: visitorEmail === ownerEmail, provider: 'chatgpt' };
        }
        if (url.pathname === '/sharing') return await manageGoogleAccounts(request, env, principal, ownerHash);
        if (url.pathname === '/api/workouts') {
          if (!principal) return json({ error: 'Sign in to sync workout history.' }, 401);
          return await browseWorkouts(request, env, principal, ownerHash, types, exercises);
        }
        if (!home) return new Response(null, { status: 405 });
        if (!principal && requireGoogle) return homePage();
        return serveAsset(request, '/index.html', assets);
      } catch {
        return home ? homePage() : json({ error: 'Workout sync is temporarily unavailable.' }, 503);
      }
    },
  };
}
