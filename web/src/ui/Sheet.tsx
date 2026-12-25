import { type ReactNode, useEffect, useId, useRef } from 'react'
import { RoundButton } from './buttons.tsx'
import './Sheet.css'
import { useSwipeDown } from './useSwipeDown.ts'

interface Props {
  title: string
  bar?: ReactNode
  onClose: () => void
  children: ReactNode
}

export const Sheet = ({ title, bar, onClose, children }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const swipe = useSwipeDown(dialog, onClose)

  useEffect(() => {
    dialog.current?.showModal()
    dialog.current?.focus()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="sheet glass"
      tabIndex={-1}
      {...(bar ? { 'aria-label': title } : { 'aria-labelledby': titleId })}
      onClose={onClose}
      onClick={({ clientY, currentTarget }) => {
        if (clientY && clientY < currentTarget.getBoundingClientRect().top) onClose()
      }}
    >
      <div className={`sheet-bar ${bar ? 'custom' : ''}`} {...swipe}>
        {bar}
        <RoundButton icon="close" label="Close" look={bar ? 'glass' : 'flat'} onClick={onClose} />
        {!bar && <h2 id={titleId}>{title}</h2>}
      </div>
      <div className="sheet-content">{children}</div>
    </dialog>
  )
}
