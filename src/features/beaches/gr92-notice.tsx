import { Link } from '@tanstack/react-router'

import { useLocale, useMessages } from '@/i18n/locale-context'
import { beachMessages } from '@/i18n/messages/beach'
import { getGr92Note, GR92_PATH } from '@/lib/gr92'

type Gr92NoticeProps = {
  beachCode: string
}

/** Shown only on the beaches the ITREM guide names as GR-92 stage points. */
export function Gr92Notice({ beachCode }: Gr92NoticeProps) {
  const { gr92: messages } = useMessages(beachMessages)
  const note = getGr92Note(beachCode, useLocale())
  if (!note) return null

  return (
    <p
      className="rounded-xl bg-ocean-50 px-4 py-3 text-sm text-gray-900"
      role="note"
    >
      <span className="font-semibold">{messages.title}</span> {note}{' '}
      <Link
        className="underline decoration-gray-400 underline-offset-2 hover:text-ocean-700 focus-visible:ring-2 focus-visible:ring-ocean-500 focus-visible:outline-none"
        to={GR92_PATH}
      >
        {messages.seeStages}
      </Link>
    </p>
  )
}
