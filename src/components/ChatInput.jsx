import { useEffect, useRef } from 'react'
import { ArrowUp, AudioLines, Paperclip } from 'lucide-react'

const MAX_LENGTH = 4000

export default function ChatInput({ onSend, disabled, onToast, value, setValue }) {
  const textareaRef = useRef(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`
  }, [value])

  function submit(event) {
    event.preventDefault()
    const message = value.trim()
    if (!message || disabled) return
    onSend(message)
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit(event)
    }
  }

  return (
    <div className="composer-wrap">
      {disabled && <div className="composer-status"><span className="mini-spinner" /> Preparing a local demo response…</div>}
      <form className="composer" onSubmit={submit}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => setValue(event.target.value.slice(0, MAX_LENGTH))}
          onKeyDown={handleKeyDown}
          placeholder="Message Forma…"
          rows={1}
          maxLength={MAX_LENGTH}
          aria-label="Write a message"
          disabled={disabled}
        />
        <div className="composer-toolbar">
          <div className="composer-tools">
            <button type="button" className="icon-button composer-tool" aria-label="Attach a file" onClick={() => onToast('Attachments are a visual demo feature for now.')}>
              <Paperclip size={16} />
            </button>
            <span className="composer-hint">Demo mode <span className="hint-divider">·</span> responses are generated locally</span>
          </div>
          <div className="composer-actions">
            {value.length > 0 && <span className="char-count">{value.length}/{MAX_LENGTH}</span>}
            <button type="button" className="icon-button voice-button" aria-label="Voice input" onClick={() => onToast('Voice input is a visual demo feature for now.')}>
              <AudioLines size={17} />
            </button>
            <button type="submit" className="send-button" aria-label="Send message" disabled={!value.trim() || disabled}>
              <ArrowUp size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </form>
      <p className="composer-disclaimer">Forma can make mistakes. Check important information.</p>
    </div>
  )
}
