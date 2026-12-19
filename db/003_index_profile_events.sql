-- The avatar change counter counts profile_events per profile on every avatar update.
-- Without this index that count scans the whole table (16M rows, ~860 ms), which trips
-- the processor's 500 ms statement timeout. With it, the update takes ~19 ms.
CREATE INDEX CONCURRENTLY IF NOT EXISTS profile_events_profile_id_kind_idx
  ON profile_events (profile_id, kind);
