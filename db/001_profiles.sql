CREATE TABLE IF NOT EXISTS profiles (
  id             text PRIMARY KEY,
  name           text NOT NULL,
  role           text NOT NULL,
  avatar_key     text,
  avatar_status  text NOT NULL DEFAULT 'none', -- none, processing, ready
  avatar_changes integer NOT NULL DEFAULT 0,
  updated_at     timestamptz NOT NULL DEFAULT now()
);

INSERT INTO profiles (id, name, role) VALUES
  ('ada',      'Ada Lovelace',      'Analytical engines'),
  ('grace',    'Grace Hopper',      'Compilers'),
  ('katherine','Katherine Johnson', 'Orbital mechanics'),
  ('linus',    'Linus Torvalds',    'Kernels'),
  ('margaret', 'Margaret Hamilton', 'Flight software'),
  ('edsger',   'Edsger Dijkstra',   'Shortest paths')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS profile_events (
  id         bigserial PRIMARY KEY,
  profile_id text NOT NULL,
  kind       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
