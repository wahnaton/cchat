import { useEffect, useState } from 'react'
import { createInvite } from '../state/api.ts'
import { inviteLink, replaceRoute } from '../state/route.ts'
import { report } from '../state/store.ts'
import { WideButton } from '../ui/buttons.tsx'
import { Icon } from '../ui/Icon.tsx'
import { Sheet } from '../ui/Sheet.tsx'
import './AddFriendSheet.css'
import { FriendRequests } from './FriendRequests.tsx'
import { FriendSearch } from './FriendSearch.tsx'

const canShare: boolean = 'share' in navigator

const close = () => {
  replaceRoute({ name: 'chats' })
}

export const AddFriendSheet = ({ username }: { username: string }) => {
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
    <Sheet title="Add a Friend" onClose={close}>
      <p>You’re @{username}</p>
      <FriendRequests />
      <FriendSearch />
      <p>Not on CrapChat yet? Send them your link.</p>
      {failed && <p className="invite-link">{link}</p>}
      <WideButton disabled={!link} onClick={() => link && void share(link)}>
        <Icon name="share" />
        {copied ? 'Link Copied' : 'Share Link'}
      </WideButton>
    </Sheet>
  )
}
