export const historySyncTag = 'gym-shuffle-workout-history';
const endpoint = new URL('./api/workouts', import.meta.url);
const guestAccount = 'guest';
let database;

function openWorkoutDatabase() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open('gym-shuffle-history', 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('workouts', { keyPath: 'storageId' });
        request.result.createObjectStore('settings');
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    }).catch(error => {
      database = undefined;
      throw error;
    });
  }
  return database;
}

async function useStore(name, mode, action) {
  const db = await openWorkoutDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(name, mode);
    const result = action(transaction.objectStore(name));
    transaction.oncomplete = () => resolve(result?.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

function activeAccount() {
  return useStore('settings', 'readonly', store => store.get('account'));
}

function storedRecord(workout, account, synced) {
  return { ...workout, storageId: `${account || 'device'}:${workout.id}`, account: account ?? null, synced };
}

function readAllWorkouts() {
  return useStore('workouts', 'readonly', store => store.getAll());
}

export async function readWorkouts({ guest = false } = {}) {
  const account = guest ? guestAccount : await activeAccount();
  const records = await readAllWorkouts();
  return records.filter(workout => workout.account === (account ?? null));
}

export async function saveWorkout(workout, { guest = false } = {}) {
  const account = guest ? guestAccount : await activeAccount();
  return useStore('workouts', 'readwrite', store => store.put(storedRecord(workout, account, false)));
}

function markSynced(workouts, account) {
  return useStore('workouts', 'readwrite', store => {
    for (const workout of workouts) store.put(storedRecord(workout, account, true));
  });
}

async function requestHistory(options) {
  const response = await fetch(endpoint, {
    credentials: 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(12_000),
    ...options,
  });
  if (!response.ok) throw new Error('Workout history sync unavailable.');
  return response.json();
}

export async function syncWorkouts({ pull = false } = {}) {
  let account = await activeAccount();
  let viewer;
  if (pull || !account) {
    const result = await requestHistory();
    if (result.version !== 1 || !/^[a-f\d]{64}$/i.test(result.account) || !Array.isArray(result.workouts)) {
      throw new Error('Unexpected workout history response.');
    }
    if (!account) {
      const records = await readAllWorkouts();
      await useStore('workouts', 'readwrite', store => {
        for (const workout of records.filter(record => record.account === null)) {
          store.put(storedRecord(workout, result.account, false));
          store.delete(workout.storageId);
        }
      });
    }
    account = result.account;
    viewer = result.viewer;
    await useStore('settings', 'readwrite', store => store.put(account, 'account'));
    await markSynced(result.workouts, account);
  }
  const workouts = await readAllWorkouts();
  for (const workout of workouts.filter(record => record.account === account && !record.synced)) {
    const { synced, storageId, ...record } = workout;
    const result = await requestHistory({
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (result.saved !== record.id) throw new Error('Workout confirmation unavailable.');
    await markSynced([record], account);
  }
  return viewer;
}
