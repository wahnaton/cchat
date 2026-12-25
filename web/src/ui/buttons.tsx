import type { ComponentProps } from 'react'
import './buttons.css'
import { Icon, type IconName } from './Icon.tsx'

type Look = 'glass' | 'glass solid' | 'primary' | 'flat' | 'card'

interface RoundProps {
  icon: IconName
  label: string
  look?: Look
}

export const RoundButton = ({
  icon,
  label,
  look = 'glass',
  ...props
}: RoundProps & ComponentProps<'button'>) => (
  <button type="button" className={`round-button ${look}`} aria-label={label} {...props}>
    <Icon name={icon} />
  </button>
)

export const RoundLink = ({
  icon,
  label,
  look = 'glass',
  ...props
}: RoundProps & ComponentProps<'a'>) => (
  <a className={`round-button ${look}`} aria-label={label} {...props}>
    <Icon name={icon} />
  </a>
)

export const SmallButton = ({ children, ...props }: ComponentProps<'button'>) => (
  <button type="button" className="small-button primary" {...props}>
    {children}
  </button>
)

export const WideButton = ({
  look = 'primary',
  children,
  ...props
}: { look?: Look } & ComponentProps<'button'>) => (
  <button type="button" className={`wide-button ${look}`} {...props}>
    {children}
  </button>
)
