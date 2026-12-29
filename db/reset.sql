-- Puts the demo back in its "before" state for another take. Leaves the 16M seeded events alone.
UPDATE profiles SET avatar_key = NULL, avatar_status = 'none', avatar_changes = 0;
DELETE FROM profile_events
 WHERE kind = 'avatar_changed'
   AND profile_id IN ('ada', 'grace', 'katherine', 'linus', 'margaret', 'edsger');
