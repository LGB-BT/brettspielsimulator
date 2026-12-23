import { useEffect, useState } from 'react'
import { inviteLink } from '../net/index.ts'
import { Icon } from './Icon.tsx'
import { buttonStyle } from './styles.ts'

/** Kopiert den Link zum Tisch. Er gilt für alle Runden an diesem Tisch: zum Beitreten und zum Weiterspielen. */
export function CopyLink({ code, className = buttonStyle }: { code: string; className?: string }) {
  const [isCopied, setCopied] = useState(false)
  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setCopied(false), 2500)
    return () => clearTimeout(timer)
  }, [isCopied])

  const copy = async () => {
    const link = inviteLink(code)
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      prompt('Link zum Kopieren:', link) // Zwischenablage gesperrt
    }
  }
  return (
    <button type="button" className={className} title="Link zum Tisch für Mitspielende" onClick={() => void copy()}>
      <Icon name="link" className="size-4" />
      <span aria-live="polite">{isCopied ? 'Kopiert' : 'Link kopieren'}</span>
    </button>
  )
}
