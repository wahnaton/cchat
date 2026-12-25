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
      <textarea
        rows={1}
        aria-label="Message"
        placeholder="Message"
        autoComplete="off"
        enterKeyHint="send"
        value={text}
        readOnly={sending}
        onChange={(event) => {
          setText(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
          event.preventDefault()
          void submit()
        }}
      />
      <button type="submit" aria-label="Send" disabled={!text.trim()}>
        <Icon name="send" size={20} />
      </button>
    </form>
  )
}
