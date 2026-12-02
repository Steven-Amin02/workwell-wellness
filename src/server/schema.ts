export const databaseSchema = `
CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL CHECK (role IN ('employee','coordinator','creator','planner','analyst')),
      time_zone TEXT NOT NULL DEFAULT 'Africa/Cairo',
      password_salt TEXT,
      password_hash TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS invitations (
      email TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('employee','coordinator','creator','planner','analyst')),
      token_hash TEXT NOT NULL UNIQUE,
      accepted_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_by_expiry ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS campaign_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS campaign_checkins (
    campaign_key TEXT NOT NULL,
    user_id TEXT NOT NULL,
    week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 4),
    local_date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (campaign_key, user_id, local_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
  CREATE INDEX IF NOT EXISTS campaign_checkins_by_week
    ON campaign_checkins (campaign_key, week_number, user_id);
  CREATE TABLE IF NOT EXISTS campaign_weekly_plans (
    campaign_key TEXT NOT NULL,
    user_id TEXT NOT NULL,
    week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 4),
    activity TEXT NOT NULL,
    cue TEXT,
    PRIMARY KEY (campaign_key, user_id, week_number),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS campaign_event_settings (
    campaign_key TEXT NOT NULL,
    event_id TEXT NOT NULL,
    join_url TEXT,
    host_name TEXT,
    PRIMARY KEY (campaign_key, event_id)
  );
  CREATE TABLE IF NOT EXISTS campaign_event_rsvps (
    campaign_key TEXT NOT NULL,
    event_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    rsvp_at TEXT NOT NULL,
    attended_at TEXT,
    PRIMARY KEY (campaign_key, event_id, user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS campaign_registration_details (
    campaign_key TEXT NOT NULL,
    event_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    preferred_time TEXT NOT NULL,
    preferred_time_zone TEXT,
    fitness_level TEXT NOT NULL,
    PRIMARY KEY (campaign_key, event_id, user_id),
    FOREIGN KEY (campaign_key, event_id, user_id)
      REFERENCES campaign_event_rsvps(campaign_key, event_id, user_id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS campaign_instructor_bookings (
    campaign_key TEXT NOT NULL,
    event_id TEXT NOT NULL,
    contact_id TEXT NOT NULL,
    booking_status TEXT NOT NULL CHECK (booking_status IN ('not-contacted', 'contacted', 'confirmed')),
    PRIMARY KEY (campaign_key, event_id),
    FOREIGN KEY (campaign_key, event_id)
      REFERENCES campaign_event_settings(campaign_key, event_id) ON DELETE CASCADE
  );

CREATE TABLE IF NOT EXISTS campaign_report_archives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_key TEXT NOT NULL,
    start_date TEXT NOT NULL,
    captured_at TEXT NOT NULL,
    include_demo INTEGER NOT NULL,
    snapshot TEXT NOT NULL,
    UNIQUE (campaign_key, include_demo, snapshot)
  );

CREATE TABLE IF NOT EXISTS feedback_answers (
    campaign_key TEXT NOT NULL,
    participant_key TEXT NOT NULL,
    phase TEXT NOT NULL CHECK(phase IN ('baseline','followup')),
    score_movement INTEGER NOT NULL CHECK(score_movement BETWEEN 1 AND 5),
    score_nutrition INTEGER NOT NULL CHECK(score_nutrition BETWEEN 1 AND 5),
    score_stress INTEGER NOT NULL CHECK(score_stress BETWEEN 1 AND 5),
    is_demo INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY(campaign_key, participant_key, phase)
  );

CREATE TABLE IF NOT EXISTS library_blogs (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    author_id TEXT NOT NULL REFERENCES users(id),
    status TEXT NOT NULL CHECK (status IN ('draft', 'review', 'approved', 'published')),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    topic TEXT NOT NULL,
    section_title TEXT NOT NULL,
    body TEXT NOT NULL,
    takeaway TEXT NOT NULL,
    related_href TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS library_blogs_by_status ON library_blogs(status, updated_at);

CREATE TABLE IF NOT EXISTS water_preferences (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    unit TEXT NOT NULL DEFAULT 'ml' CHECK (unit IN ('ml', 'oz')),
    target_ml INTEGER CHECK (target_ml BETWEEN 1 AND 10000)
  );

  CREATE TABLE IF NOT EXISTS water_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    request_id TEXT NOT NULL,
    amount_ml INTEGER NOT NULL CHECK (amount_ml BETWEEN 1 AND 10000),
    logged_at TEXT NOT NULL,
    local_day TEXT NOT NULL,
    time_zone TEXT NOT NULL,
    removed_at TEXT,
    UNIQUE (user_id, request_id)
  );

  CREATE INDEX IF NOT EXISTS water_entries_user_day
    ON water_entries (user_id, local_day);

  CREATE TABLE IF NOT EXISTS water_reminders (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    interval_minutes INTEGER NOT NULL CHECK (interval_minutes IN (30, 60, 90, 120)),
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS shutdown_checks (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    local_day TEXT NOT NULL,
    step TEXT NOT NULL,
    PRIMARY KEY (user_id, local_day, step)
  );
`;
