import { type ReactNode, useEffect, useId, useRef } from 'react'
import { RoundButton } from './buttons.tsx'
import './Sheet.css'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
}

export const Sheet = ({ title, onClose, children }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="sheet glass"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={({ clientY, currentTarget }) => {
        if (clientY && clientY < currentTarget.getBoundingClientRect().top) onClose()
      }}
    >
      <div className="sheet-bar">
        <RoundButton icon="close" label="Close" look="flat" onClick={onClose} />
        <h2 id={titleId}>{title}</h2>
      </div>
      {children}
    </dialog>
  )
}
