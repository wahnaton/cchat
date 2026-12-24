import { useEffect, useRef, useState } from 'react'
import { createInvite } from '../state/api.ts'
import { inviteLink, replaceRoute } from '../state/route.ts'
import { report } from '../state/store.ts'
import { RoundButton, WideButton } from '../ui/buttons.tsx'
import { Icon } from '../ui/Icon.tsx'
import './AddFriendSheet.css'
import { FriendSearch } from './FriendSearch.tsx'

const canShare: boolean = 'share' in navigator

const close = () => {
  replaceRoute({ name: 'chats' })
}

export const AddFriendSheet = ({ username }: { username: string }) => {
  const dialog = useRef<HTMLDialogElement>(null)
  const [link, setLink] = useState<string>()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
    createInvite().then(({ code }) => {
      setLink(inviteLink(code))
    }, report)
  }, [])

  const share = async (url: string) => {
    if (canShare) {
      await navigator.share({ url }).catch(() => undefined)
      return
    }
    await navigator.clipboard.writeText(url)
    setCopied(true)
  }

  return (
    <dialog ref={dialog} className="sheet glass" aria-labelledby="add-friend-title" onClose={close}>
      <RoundButton icon="close" label="Close" look="flat" onClick={close} />
      <h2 id="add-friend-title">Add a Friend</h2>
      <p>You’re @{username}</p>
      <FriendSearch />
      <p>Not on CrapChat yet? Send them your link.</p>
      <p className="invite-link">{link?.replace(/^https?:\/\//, '')}</p>
      <WideButton disabled={!link} onClick={() => link && void share(link)}>
        <Icon name="share" />
        {copied ? 'Link Copied' : 'Share Link'}
      </WideButton>
    </dialog>
  )
}
