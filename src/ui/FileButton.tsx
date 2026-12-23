import { useRef, type ReactNode } from 'react'
import { buttonStyle } from './styles.ts'

interface FileButtonProps {
  children: ReactNode
  disabled?: boolean
  accept?: string
  directory?: boolean
  onSelect(files: File[]): void
}

export function FileButton({ children, disabled = false, accept, directory = false, onSelect }: FileButtonProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <button type="button" className={buttonStyle} disabled={disabled} onClick={() => input.current?.click()}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        webkitdirectory={directory ? '' : undefined}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          event.target.value = '' // dieselbe Auswahl soll erneut möglich sein
          if (files.length > 0) onSelect(files)
        }}
      />
    </>
  )
}
