const shapes = {
  back: (
    <>
      <path
        d="M15 4.5L7.5 12l7.5 7.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  close: (
    <>
      <path
        d="M5.5 5.5l13 13M18.5 5.5l-13 13"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </>
  ),
  check: (
    <>
      <path
        d="M4.5 12.8l5 5L19.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  plus: (
    <>
      <path
        d="M12 4.5v15M4.5 12h15"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
    </>
  ),
  compose: (
    <>
      <path
        d="M12.5 4.5H7A2.8 2.8 0 0 0 4.2 7.3V17A2.8 2.8 0 0 0 7 19.8h9.7a2.8 2.8 0 0 0 2.8-2.8v-5.5M10 14.2l.6-2.7 8.3-8.3a1.4 1.4 0 0 1 2 0 1.4 1.4 0 0 1 0 2l-8.3 8.4z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  search: (
    <>
      <path
        d="M16 16l4.5 4.5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </>
  ),
  send: (
    <>
      <path
        d="M12 19V5.5M6 11.2l6-6 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  chevron: (
    <>
      <path
        d="M9 5.5l6.5 6.5L9 18.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  lock: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="11" rx="2.8" fill="currentColor" />
      <path d="M8 11V7.4a4 4 0 0 1 8 0V11" fill="none" stroke="currentColor" strokeWidth="2.1" />
    </>
  ),
  unlocked: (
    <>
      <rect x="2.8" y="10.4" width="14.4" height="11" rx="2.8" fill="currentColor" />
      <path
        d="M13.6 11V7.4a4 4 0 0 1 8 0v2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </>
  ),
  chat: (
    <>
      <path
        d="M12 3C6.4 3 2 6.7 2 11.3c0 2.7 1.5 5 3.8 6.5.1 1.2-.5 2.5-1.5 3.4 2 .1 3.7-.6 5-1.8.9.2 1.8.3 2.7.3 5.6 0 10-3.7 10-8.4S17.6 3 12 3z"
        fill="currentColor"
      />
    </>
  ),
  people: (
    <>
      <circle cx="8.5" cy="8" r="3.7" fill="currentColor" />
      <path
        d="M1.5 19c0-3.8 3.1-6 7-6s7 2.2 7 6c0 .6-.4 1-1 1h-12c-.6 0-1-.4-1-1z"
        fill="currentColor"
      />
      <circle cx="17" cy="9" r="2.9" fill="currentColor" />
      <path
        d="M17 13.2c3.2 0 5.5 1.8 5.5 5 0 .5-.4.8-.8.8h-4.5c0-2.3-.8-4.2-2.2-5.5.6-.2 1.3-.3 2-.3z"
        fill="currentColor"
      />
    </>
  ),
  pencil: (
    <>
      <path
        d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.5 0l1 1a1.8 1.8 0 0 1 0 2.5L8.5 19z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </>
  ),
  toilet: (
    <>
      <path d="M5 2.5h5.2c.6 0 1 .4 1 1V11H4V3.5c0-.6.4-1 1-1z" fill="currentColor" />
      <path
        d="M4 12.5h16.2c.5 0 .8.4.8.8 0 3-2 5.2-4.8 6l.6 2.2H6.5l.6-3.2C5.2 17.2 4 15 4 12.5z"
        fill="currentColor"
      />
    </>
  ),
  house: (
    <>
      <path
        d="M12 2.8l10 8.6-1.4 1.5-1.4-1.2V20c0 .8-.6 1.3-1.3 1.3h-3.7v-6h-4.4v6H6.1c-.7 0-1.3-.5-1.3-1.3v-8.3l-1.4 1.2L2 11.4z"
        fill="currentColor"
      />
    </>
  ),
  briefcase: (
    <>
      <path
        d="M8.5 6V4.8C8.5 3.8 9.3 3 10.3 3h3.4c1 0 1.8.8 1.8 1.8V6H20c1.1 0 2 .9 2 2v4.2H2V8c0-1.1.9-2 2-2zm1.8 0h3.4V4.8h-3.4z"
        fill="currentColor"
      />
      <path
        d="M2 13.7h7.8v1.5h4.4v-1.5H22V18c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2z"
        fill="currentColor"
      />
    </>
  ),
  location: (
    <>
      <path
        d="M21 3L3 10.7l8 2.3 2.3 8z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </>
  ),
  share: (
    <>
      <path
        d="M12 15V3.5M7.8 7.3L12 3.2l4.2 4.1M8 10.5H6.5a1.5 1.5 0 0 0-1.5 1.5v7a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
}

export type IconName = keyof typeof shapes

export const Shape = ({ name }: { name: IconName }) => shapes[name]

export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <Shape name={name} />
  </svg>
)
