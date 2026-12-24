import { useState } from 'react'
import { send } from '../state/store.ts'
import { Icon } from '../ui/Icon.tsx'
import './Composer.css'

export const Composer = ({ chat }: { chat: number }) => {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async () => {
    if (sending || !text.trim()) return
    setSending(true)
    if (await send(chat, text)) setText('')
    setSending(false)
  }

  return (
    <form
      className="composer glass"
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <input
        aria-label="Message"
        placeholder="Message"
        autoComplete="off"
        enterKeyHint="send"
        value={text}
        readOnly={sending}
        onChange={(event) => {
          setText(event.target.value)
        }}
      />
      <button type="submit" aria-label="Send">
        <Icon name="send" size={20} />
      </button>
    </form>
  )
}
