import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight, Check, Command, Keyboard, Moon, Plus, Search, Settings2, Sun, Trash2, X,
} from 'lucide-react'

export function Dialog({ dialog, onClose, onConfirm, onThemeToggle, theme, onClear, onToast }) {
  const [name, setName] = useState(dialog?.chat?.title || '')
  const inputRef = useRef(null)

  useEffect(() => {
    if (dialog?.type === 'rename') {
      setName(dialog.chat?.title || '')
      inputRef.current?.focus()
    }
  }, [dialog?.chat?.id, dialog?.type])

  const isRename = dialog?.type === 'rename'
  const isDelete = dialog?.type === 'delete' || dialog?.type === 'clear-all'

  function submit(event) {
    event.preventDefault()
    if (isRename) {
      const trimmed = name.trim()
      if (!trimmed) return
      onConfirm(trimmed)
      return
    }
    onConfirm()
  }

  return (
    <AnimatePresence>
      {dialog && (
      <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
        <motion.section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.2 }}>
          <div className="modal-heading">
            <div className={`modal-icon ${isDelete ? 'modal-icon-danger' : ''}`}>{isDelete ? <Trash2 size={18} /> : <Settings2 size={18} />}</div>
            <button type="button" className="icon-button modal-close" onClick={onClose} aria-label="Close dialog"><X size={17} /></button>
          </div>
          {isRename ? (
            <form onSubmit={submit}>
              <h2 id="modal-title">Rename conversation</h2>
              <p className="modal-description">Give this thread a name that’s easy to find later.</p>
              <label className="field-label" htmlFor="conversation-name">Conversation name</label>
              <input ref={inputRef} id="conversation-name" className="modal-input" value={name} onChange={(event) => setName(event.target.value)} maxLength={70} />
              <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-primary" disabled={!name.trim()}>Save name</button></div>
            </form>
          ) : dialog.type === 'clear-all' ? (
            <form onSubmit={submit}>
              <h2 id="modal-title">Clear all conversations?</h2>
              <p className="modal-description">Every conversation and message saved in this browser will be removed. This can’t be undone.</p>
              <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-danger">Clear everything</button></div>
            </form>
          ) : isDelete ? (
            <form onSubmit={submit}>
              <h2 id="modal-title">Delete conversation?</h2>
              <p className="modal-description">“{dialog.chat?.title}” and its messages will be removed from this device. This can’t be undone.</p>
              <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Keep it</button><button type="submit" className="button-danger">Delete conversation</button></div>
            </form>
          ) : dialog.type === 'clear' ? (
            <form onSubmit={submit}>
              <h2 id="modal-title">Clear this conversation?</h2>
              <p className="modal-description">All messages in this conversation will be removed. Its title will stay in your history.</p>
              <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" className="button-danger">Clear messages</button></div>
            </form>
          ) : (
            <div>
              <h2 id="modal-title">Your workspace</h2>
              <p className="modal-description">A few details about how Forma works on this device.</p>
              <div className="settings-section">
                <div className="settings-row-copy"><strong>Appearance</strong><span>Choose the look that feels right.</span></div>
                <button type="button" className="appearance-toggle" onClick={onThemeToggle}>{theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}{theme === 'dark' ? 'Dark' : 'Light'}<span className="toggle-indicator" /></button>
              </div>
              <div className="settings-info"><span className="settings-info-icon"><Check size={14} /></span><div><strong>Private by design</strong><p>Your conversations are stored in this browser only. They are never sent to a server.</p></div></div>
              <div className="settings-section demo-engine">
                <div className="settings-row-copy"><strong>Response engine</strong><span>Local demo · no AI connected</span></div>
                <button type="button" className="text-button" onClick={() => { onClose(); onToast('This app uses a local demo response engine. No AI API is connected.') }}>Learn more <ArrowRight size={13} /></button>
              </div>
              <button type="button" className="clear-all-button" onClick={onClear}><Trash2 size={15} /> Clear all conversations</button>
              <div className="shortcut-note"><Keyboard size={14} /> <span>Shortcuts</span><kbd>Ctrl + K</kbd><span>New chat</span><kbd>Ctrl + Shift + O</kbd></div>
              <div className="modal-actions"><button type="button" className="button-primary" onClick={onClose}>Done</button></div>
            </div>
          )}
        </motion.section>
      </motion.div>
      )}
    </AnimatePresence>
  )
}

export function CommandPalette({ open, onClose, onNewChat, onSettings, onThemeToggle, theme, onSearch }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      window.setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  const actions = [
    { label: 'Start a new conversation', detail: 'Create a fresh thread', icon: Plus, run: onNewChat },
    { label: 'Search conversations', detail: 'Find something you discussed', icon: Search, run: () => { onClose(); onSearch() } },
    { label: 'Open settings', detail: 'Manage your workspace', icon: Settings2, run: onSettings },
    { label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, detail: 'Change the way Forma looks', icon: theme === 'dark' ? Sun : Moon, run: onThemeToggle },
  ]
  const filtered = actions.filter((action) => `${action.label} ${action.detail}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
          <motion.div className="command-palette" role="dialog" aria-modal="true" aria-label="Command palette" initial={{ opacity: 0, y: -10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.18 }}>
            <div className="palette-search"><Search size={17} /><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What would you like to do?" aria-label="Search commands" /><kbd>ESC</kbd></div>
            <div className="palette-label">QUICK ACTIONS</div>
            <div className="palette-actions">
              {filtered.length ? filtered.map(({ label, detail, icon: Icon, run }) => (
                <button type="button" className="palette-action" key={label} onClick={() => { run(); onClose() }}>
                  <span className="palette-action-icon"><Icon size={16} /></span><span className="palette-action-copy"><strong>{label}</strong><small>{detail}</small></span><ArrowRight size={14} className="palette-arrow" />
                </button>
              )) : <p className="palette-no-results">No matching actions.</p>}
            </div>
            <div className="palette-footer"><span><Command size={12} /> Navigate with your mouse</span><span>ESC to close</span></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toast({ message }) {
  return (
    <AnimatePresence>
      {message && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}><span className="toast-check"><Check size={13} /></span>{message}</motion.div>}
    </AnimatePresence>
  )
}
