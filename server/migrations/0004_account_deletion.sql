PRAGMA defer_foreign_keys = on;

CREATE TABLE old_users AS SELECT id, provider, account_id, name, username FROM users;
DROP TABLE users;
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    account_id TEXT NOT NULL,
    name TEXT NOT NULL,
    username TEXT,
    UNIQUE (provider, account_id)
);
INSERT INTO users (id, provider, account_id, name, username)
SELECT id, provider, account_id, name, username FROM old_users;
DROP TABLE old_users;
CREATE UNIQUE INDEX users_username ON users (username);

CREATE TRIGGER users_erase BEFORE DELETE ON users
BEGIN
    DELETE FROM messages WHERE chat_id IN (SELECT chat_id FROM chat_members WHERE user_id = OLD.id);
    DELETE FROM chats WHERE id IN (SELECT chat_id FROM chat_members WHERE user_id = OLD.id);
    DELETE FROM chat_members WHERE chat_id IN (SELECT chat_id FROM chat_members WHERE user_id = OLD.id);
    DELETE FROM friendships WHERE user_a = OLD.id OR user_b = OLD.id;
    DELETE FROM friend_requests WHERE to_user = OLD.id OR from_user = OLD.id;
    DELETE FROM invites WHERE user_id = OLD.id;
    DELETE FROM toilets WHERE user_id = OLD.id;
    DELETE FROM sessions WHERE user_id = OLD.id;
END;
