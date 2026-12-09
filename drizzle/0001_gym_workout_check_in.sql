CREATE INDEX gym_workouts_by_owner_and_day
  ON gym_workouts (owner_hash, workout_day, completed_at);
