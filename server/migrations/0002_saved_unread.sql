ALTER TABLE chat_members ADD COLUMN unread INTEGER NOT NULL DEFAULT 0;

UPDATE chat_members SET unread = (
    SELECT count(*) FROM messages m
    WHERE m.chat_id = chat_members.chat_id
        AND m.id > chat_members.last_read_id
        AND m.sender_id <> chat_members.user_id
);

CREATE TRIGGER messages_count_unread AFTER INSERT ON messages
BEGIN
    UPDATE chat_members SET unread = unread + 1
    WHERE chat_id = NEW.chat_id AND user_id <> NEW.sender_id;
END;
