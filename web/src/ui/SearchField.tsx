import { useRef } from 'react'
import { Icon } from './Icon.tsx'
import './SearchField.css'

interface Props {
  label: string
  placeholder: string
  look?: 'glass' | 'glass solid'
  typed: string
  onType: (typed: string) => void
}

export const SearchField = ({ label, placeholder, look = 'glass solid', typed, onType }: Props) => {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className={`search-field ${look}`}>
      <Icon name="search" size={20} />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={placeholder}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        value={typed}
        onChange={(event) => {
          onType(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
      {typed && (
        <button
          type="button"
          className="clear-button"
          aria-label="Clear"
          onClick={() => {
            onType('')
            input.current?.focus()
          }}
        >
          <Icon name="close" size={10} />
        </button>
      )}
    </div>
  )
}
