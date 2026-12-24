ALTER TABLE users ADD COLUMN username TEXT;
CREATE UNIQUE INDEX users_username ON users (username);

CREATE TABLE friend_requests (
    to_user INTEGER NOT NULL REFERENCES users (id),
    from_user INTEGER NOT NULL REFERENCES users (id),
    PRIMARY KEY (to_user, from_user),
    CHECK (to_user <> from_user)
);
