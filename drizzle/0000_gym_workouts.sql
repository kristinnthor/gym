CREATE TABLE gym_workouts (
  owner_id TEXT NOT NULL,
  owner_hash TEXT,
  workout_id TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT NOT NULL,
  workout_day TEXT NOT NULL,
  session_type TEXT NOT NULL,
  effort TEXT NOT NULL,
  planned_minutes INTEGER NOT NULL,
  exercise_ids TEXT NOT NULL,
  PRIMARY KEY (owner_id, workout_id)
);
