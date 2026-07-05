export const CREATE_SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  picture TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX users_google_sub_unique ON users(google_sub);
CREATE INDEX users_email_idx ON users(email);

CREATE TABLE uploads (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_key TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  error_message TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CONSTRAINT uploads_status_check CHECK(status IN ('queued','processing','parsed','failed','failed_to_enqueue'))
);
CREATE INDEX uploads_user_id_idx ON uploads(user_id);

CREATE TABLE resumes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  upload_id TEXT,
  json TEXT,
  parse_status TEXT,
  title TEXT,
  content TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX resumes_user_id_idx ON resumes(user_id);
CREATE UNIQUE INDEX resumes_upload_id_unique ON resumes(upload_id);

CREATE TABLE jobs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company TEXT,
  description TEXT NOT NULL,
  source_url TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX jobs_user_created_idx ON jobs(user_id, created_at);

CREATE TABLE cover_letters (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id TEXT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  tone TEXT NOT NULL,
  strategy TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX cover_letters_user_idx ON cover_letters(user_id);
CREATE INDEX cover_letters_resume_idx ON cover_letters(resume_id);
CREATE INDEX cover_letters_job_idx ON cover_letters(job_id);

CREATE TABLE qa_sets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id TEXT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  strategy TEXT NOT NULL,
  items TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX qa_sets_user_idx ON qa_sets(user_id);
CREATE INDEX qa_sets_pair_idx ON qa_sets(resume_id, job_id);

CREATE TABLE topic_sets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id TEXT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  strategy TEXT NOT NULL,
  topics TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX topic_sets_user_idx ON topic_sets(user_id);
CREATE INDEX topic_sets_pair_idx ON topic_sets(resume_id, job_id);

CREATE TABLE tailored_resumes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_resume_id TEXT NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  strategy TEXT NOT NULL,
  json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX tailored_resumes_user_idx ON tailored_resumes(user_id);
CREATE INDEX tailored_resumes_source_resume_idx ON tailored_resumes(source_resume_id);
CREATE INDEX tailored_resumes_job_idx ON tailored_resumes(job_id);
`;
