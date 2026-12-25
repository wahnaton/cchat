import { type SubmitEvent, useCallback, useRef, useState } from 'react'
import { rename } from '../state/store.ts'
import { RoundButton, SmallButton } from '../ui/buttons.tsx'
import { Icon } from '../ui/Icon.tsx'
import './ProfileName.css'

const LONGEST_NAME = 100

const EditName = ({ name, onDone }: { name: string; onDone: () => void }) => {
  const input = useRef<HTMLInputElement>(null)
  const [typed, setTyped] = useState(name)
  const [saving, setSaving] = useState(false)
  const next = typed.trim()

  const startAtEnd = useCallback((field: HTMLInputElement | null) => {
    input.current = field
    field?.focus()
    field?.setSelectionRange(field.value.length, field.value.length)
  }, [])

  const save = async (event: SubmitEvent) => {
    event.preventDefault()
    if (!next || saving) return
    setSaving(true)
    const saved = next === name || (await rename(next))
    setSaving(false)
    if (saved) onDone()
  }

  return (
    <form className="edit-name" onSubmit={(event) => void save(event)}>
      <div className="sheet-action">
        <SmallButton type="submit" disabled={!next || saving}>
          Done
        </SmallButton>
      </div>
      <label className="name-field">
        <span aria-hidden="true">{typed || 'Name'}</span>
        <input
          ref={startAtEnd}
          aria-label="Name"
          placeholder="Name"
          autoCapitalize="words"
          autoComplete="off"
          data-1p-ignore
          data-bwignore
          data-lpignore="true"
          enterKeyHint="done"
          maxLength={LONGEST_NAME}
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value)
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            event.preventDefault()
            onDone()
          }}
        />
      </label>
      {typed && (
        <button
          type="button"
          className="clear-button"
          aria-label="Clear name"
          onClick={() => {
            setTyped('')
            input.current?.focus()
          }}
        >
          <Icon name="close" size={10} />
        </button>
      )}
    </form>
  )
}

export const ProfileName = ({ name }: { name: string }) => {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <EditName
        name={name}
        onDone={() => {
          setEditing(false)
        }}
      />
    )
  }
  return (
    <>
      <div className="sheet-action">
        <RoundButton
          icon="pencil"
          label="Edit name"
          look="flat"
          onClick={() => {
            setEditing(true)
          }}
        />
      </div>
      <h2>{name}</h2>
    </>
  )
}
