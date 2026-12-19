CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL CHECK (category IN ('General', 'Feature', 'Option', 'Bug')),
  priority INT NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
