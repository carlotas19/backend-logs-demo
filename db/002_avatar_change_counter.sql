-- Track how often each profile changes its avatar.
CREATE OR REPLACE FUNCTION track_avatar_change() RETURNS trigger AS $$
BEGIN
  IF NEW.avatar_key IS DISTINCT FROM OLD.avatar_key THEN
    INSERT INTO profile_events (profile_id, kind) VALUES (NEW.id, 'avatar_changed');
    NEW.avatar_changes := (
      SELECT count(*) FROM profile_events
       WHERE profile_id = NEW.id AND kind = 'avatar_changed'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER profiles_track_avatar_change
  BEFORE UPDATE OF avatar_key ON profiles
  FOR EACH ROW EXECUTE FUNCTION track_avatar_change();
