import { useEffect, useState } from 'react'
import { createInvite } from '../state/api.ts'
import { inviteLink } from '../state/route.ts'
import { report } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Icon } from '../ui/Icon.tsx'
import './InviteLink.css'

const canShare: boolean = 'share' in navigator

export const InviteLink = () => {
  const [link, setLink] = useState<string>()
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    createInvite().then(({ code }) => {
      setLink(inviteLink(code))
    }, report)
  }, [])

  const share = async (url: string) => {
    try {
      if (canShare) {
        await navigator.share({ url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true)
    }
  }

  return (
    <div className="invite-link">
      <WideButton look="flat" disabled={!link} onClick={() => link && void share(link)}>
        <Icon name="share" size={18} />
        {copied ? 'Link Copied' : 'Invite your friends!'}
      </WideButton>
      {failed && <p>{link}</p>}
    </div>
  )
}
