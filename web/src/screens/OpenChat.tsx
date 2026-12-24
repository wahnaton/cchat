import { useEffect } from 'react'
import type { Message } from '../state/api.ts'
import { sentAt, startsNewTime } from '../state/dates.ts'
import { closeConversation, loadOlder, openConversation, useStore } from '../state/store.ts'
import { useNow } from '../ui/useNow.ts'
import { Composer } from './Composer.tsx'
import './OpenChat.css'

const OLDER_WITHIN_PX = 300
const NO_MESSAGES: Message[] = []

const loadOlderNearTop = ({ scrollHeight, scrollTop, clientHeight }: HTMLElement) => {
  if (scrollHeight + scrollTop - clientHeight < OLDER_WITHIN_PX) void loadOlder()
}

export const OpenChat = ({ id, me }: { id: number; me: number }) => {
  const messages = useStore((state) => state.conversation?.messages ?? NO_MESSAGES)
  const now = useNow()

  useEffect(() => {
    void openConversation(id)
    return closeConversation
  }, [id])

  return (
    <>
      <div
        className="messages"
        onScroll={(event) => {
          loadOlderNearTop(event.currentTarget)
        }}
      >
        <ol>
          {messages.map((message, index) => {
            const next = messages[index + 1]
            const mine = message.sender === me
            const last = next?.sender !== message.sender || startsNewTime(next, message)
            return (
              <li key={message.id} className={`${mine ? 'mine' : ''} ${last ? 'last' : ''}`}>
                {startsNewTime(message, messages[index - 1]) && (
                  <time dateTime={new Date(message.sent_at * 1000).toISOString()}>
                    {sentAt(message.sent_at, now)}
                  </time>
                )}
                <div className="bubble">{message.content}</div>
              </li>
            )
          })}
        </ol>
      </div>
      <Composer chat={id} />
    </>
  )
}
