import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Command, Ellipsis, MessageSquare, Moon, MoreHorizontal, PanelLeftClose, Plus,
  Search, Settings2, Sun, Trash2, Pencil, X,
} from 'lucide-react'
import { getConversationGroup } from '../utils/chat.js'

const GROUPS = ['Today', 'Yesterday', 'Previous 7 days', 'Earlier']

export default function Sidebar({
  chats,
  activeId,
  onNewChat,
  onSelect,
  onSearch,
  onRename,
  onDelete,
  onSettings,
  theme,
  onThemeToggle,
  onClose,
  onMobileClose,
  mobileOpen,
  onOpenPalette,
  searchFocusSignal,
}) {
  const [query, setQuery] = useState('')
  const [menuId, setMenuId] = useState(null)
  const searchRef = useRef(null)
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return chats.filter((chat) => !needle || chat.title.toLowerCase().includes(needle) || chat.messages.some((message) => message.content.toLowerCase().includes(needle)))
  }, [chats, query])
  const grouped = GROUPS.map((group) => [group, filtered.filter((chat) => getConversationGroup(chat.updatedAt) === group)])
  const isEmpty = chats.length === 0

  useEffect(() => {
    if (searchFocusSignal > 0) searchRef.current?.focus()
  }, [searchFocusSignal])

  function chooseChat(id) {
    onSelect(id)
    setMenuId(null)
    onMobileClose()
  }

  return (
    <>
      <AnimatePresence>
        {mobileOpen && <motion.button className="mobile-backdrop" aria-label="Close navigation" onClick={onMobileClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
      </AnimatePresence>
      <aside
        className={`sidebar ${mobileOpen ? 'sidebar-mobile-open' : ''}`}
        aria-label="Conversation sidebar"
      >
        <div className="sidebar-top">
          <button type="button" className="brand-lockup" onClick={onNewChat} aria-label="Forma home">
            <span className="brand-tile"><span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span></span>
            <span className="brand-name">forma<span className="brand-period">.</span></span>
          </button>
          <button type="button" className="icon-button sidebar-close" aria-label="Close sidebar" onClick={onClose}><PanelLeftClose size={17} /></button>
        </div>

        <button type="button" className="new-chat-button" onClick={onNewChat}>
          <Plus size={16} strokeWidth={2.2} />
          <span>New conversation</span>
          <kbd>Ctrl ⇧ O</kbd>
        </button>

        <div className="sidebar-search">
          <Search size={15} />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              onSearch(event.target.value)
            }}
            placeholder="Search conversations"
            aria-label="Search conversations"
          />
          {query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); onSearch('') }}><X size={14} /></button> : <kbd>/</kbd>}
        </div>

        <div className="conversation-list">
          <div className="list-heading"><span>YOUR WORKSPACE</span><button type="button" className="icon-button tiny-button" aria-label="Open command palette" onClick={onOpenPalette}><Command size={13} /></button></div>
          {isEmpty ? (
            <div className="sidebar-empty">
              <span className="empty-icon"><MessageSquare size={17} /></span>
              <strong>A little room to think.</strong>
              <span>Your conversations will live here.</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="search-empty">No conversations found for “{query}”.</div>
          ) : grouped.map(([group, items]) => items.length > 0 && (
            <section className="conversation-group" key={group}>
              <h2>{group}</h2>
              {items.map((chat) => (
                <div className={`conversation-item-wrap ${activeId === chat.id ? 'is-active' : ''}`} key={chat.id}>
                  <button type="button" className="conversation-item" onClick={() => chooseChat(chat.id)}>
                    <MessageSquare size={14} />
                    <span>{chat.title || 'Untitled conversation'}</span>
                  </button>
                  <button
                    type="button"
                    className="conversation-menu-button"
                    aria-label={`Options for ${chat.title}`}
                    aria-expanded={menuId === chat.id}
                    onClick={(event) => { event.stopPropagation(); setMenuId(menuId === chat.id ? null : chat.id) }}
                  >
                    <Ellipsis size={15} />
                  </button>
                  <AnimatePresence>
                    {menuId === chat.id && (
                      <motion.div className="conversation-menu" initial={{ opacity: 0, scale: 0.96, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -4 }}>
                        <button type="button" onClick={() => { onRename(chat); setMenuId(null) }}><Pencil size={14} /> Rename</button>
                        <button type="button" className="menu-danger" onClick={() => { onDelete(chat); setMenuId(null) }}><Trash2 size={14} /> Delete</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </section>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-bottom-actions">
            <button type="button" className="sidebar-link" onClick={onSettings}><Settings2 size={16} /><span>Settings</span></button>
            <button type="button" className="sidebar-link theme-link" onClick={onThemeToggle}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>Switch to {theme === 'dark' ? 'light' : 'dark'}</span>
            </button>
          </div>
          <div className="profile-card">
            <div className="profile-avatar">P</div>
            <div className="profile-copy"><strong>Personal space</strong><span>Local workspace</span></div>
            <button type="button" className="icon-button profile-menu" aria-label="Profile options" onClick={onSettings}><MoreHorizontal size={17} /></button>
          </div>
          <div className="sidebar-footer-note"><span className="local-indicator" /> All chats saved on this device</div>
        </div>
      </aside>
    </>
  )
}
