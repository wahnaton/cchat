CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    provider TEXT NOT NULL,
    account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    UNIQUE (provider, account_id)
);

CREATE TABLE sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id),
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    open_until INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX sessions_user ON sessions (user_id);

CREATE TABLE toilets (
    user_id INTEGER NOT NULL REFERENCES users (id),
    place TEXT NOT NULL CHECK (place IN ('home', 'work')),
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    changed_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, place)
);

CREATE TABLE invites (
    code TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users (id),
    expires_at INTEGER NOT NULL
);

CREATE TABLE chats (
    id INTEGER PRIMARY KEY,
    pair TEXT UNIQUE
);

CREATE TABLE chat_members (
    chat_id INTEGER NOT NULL REFERENCES chats (id),
    user_id INTEGER NOT NULL REFERENCES users (id),
    last_read_id INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (chat_id, user_id)
);
CREATE INDEX chat_members_user ON chat_members (user_id);

CREATE TABLE friendships (
    user_a INTEGER NOT NULL REFERENCES users (id),
    user_b INTEGER NOT NULL REFERENCES users (id),
    status TEXT NOT NULL DEFAULT 'accepted',
    PRIMARY KEY (user_a, user_b),
    CHECK (user_a < user_b)
);

CREATE TABLE messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id INTEGER NOT NULL REFERENCES chats (id),
    sender_id INTEGER NOT NULL REFERENCES users (id),
    type TEXT NOT NULL DEFAULT 'text',
    content TEXT NOT NULL,
    sent_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX messages_chat ON messages (chat_id, id);
