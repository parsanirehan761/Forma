import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown, Command, Menu, MoreHorizontal, PanelLeft, Sparkles, Trash2,
} from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import ChatInput from './components/ChatInput.jsx'
import TypingIndicator from './components/TypingIndicator.jsx'
import WelcomeScreen from './components/WelcomeScreen.jsx'
import { CommandPalette, Dialog, Toast } from './components/Overlays.jsx'
import {
  createId, getDemoReply, getTitle, STORAGE_KEY, THEME_KEY,
} from './utils/chat.js'
import './App.css'

const ChatMessage = lazy(() => import('./components/ChatMessage.jsx'))

function readChats() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return []
  const parsed = JSON.parse(saved)
  if (!Array.isArray(parsed)) return []
  return parsed.filter((chat) => chat && typeof chat.id === 'string' && Array.isArray(chat.messages))
}

function MessageSkeleton() {
  return (
    <div className="message-skeleton" role="status" aria-label="Loading messages">
      <span className="skeleton-avatar" />
      <span className="skeleton-lines"><i /><i /><i /></span>
    </div>
  )
}

function ChatWorkspace() {
  const navigate = useNavigate()
  const location = useLocation()
  const activeId = location.pathname.startsWith('/c/') ? decodeURIComponent(location.pathname.slice(3)) : null
  const [chats, setChats] = useState(readChats)
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [dialog, setDialog] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false)
  const [loadingId, setLoadingId] = useState(null)
  const [inputValue, setInputValue] = useState('')
  const [toast, setToast] = useState('')
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [searchFocusSignal, setSearchFocusSignal] = useState(0)
  const endRef = useRef(null)
  const toastTimer = useRef(null)
  const responseTimer = useRef(null)
  const activeChat = chats.find((chat) => chat.id === activeId) || null
  const messages = activeChat?.messages || []

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats))
  }, [chats])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', theme === 'light' ? '#AFDDE5' : '#003135')
  }, [theme])

  useEffect(() => () => {
    window.clearTimeout(toastTimer.current)
    window.clearTimeout(responseTimer.current)
  }, [])

  useEffect(() => {
    if (activeId && !activeChat && !loadingId) navigate('/', { replace: true })
  }, [activeChat, activeId, loadingId, navigate])

  useEffect(() => {
    if (messages.length || loadingId) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length, loadingId])

  useEffect(() => {
    function onKeyDown(event) {
      const isMac = navigator.platform.toUpperCase().includes('MAC')
      const mod = isMac ? event.metaKey : event.ctrlKey
      if (mod && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((current) => !current)
      } else if (mod && event.shiftKey && event.key.toLowerCase() === 'o') {
        event.preventDefault()
        startNewChat()
      } else if (mod && event.key.toLowerCase() === 'b') {
        event.preventDefault()
        setSidebarOpen((current) => !current)
        setMobileSidebarOpen(false)
      } else if (event.key === 'Escape') {
        setPaletteOpen(false)
        setDialog(null)
        setMobileSidebarOpen(false)
        setHeaderMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const showToast = useCallback((message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }, [])

  const startNewChat = useCallback(() => {
    setInputValue('')
    setHeaderMenuOpen(false)
    setMobileSidebarOpen(false)
    navigate('/')
    window.setTimeout(() => document.querySelector('.composer textarea')?.focus(), 80)
  }, [navigate])

  function updateChat(id, updater) {
    setChats((current) => current.map((chat) => chat.id === id ? updater(chat) : chat))
  }

  function scheduleDemoReply(chatId, prompt) {
    setLoadingId(chatId)
    window.clearTimeout(responseTimer.current)
    responseTimer.current = window.setTimeout(() => {
      const createdAt = Date.now()
      updateChat(chatId, (chat) => ({
        ...chat,
        updatedAt: createdAt,
        messages: [...chat.messages, { id: createId(), role: 'assistant', content: getDemoReply(prompt), createdAt }],
      }))
      setLoadingId((current) => current === chatId ? null : current)
    }, 850)
  }

  function sendMessage(text) {
    const content = text.trim()
    if (!content || loadingId) return
    const now = Date.now()
    let chatId = activeChat?.id

    if (!chatId) {
      chatId = createId()
      const firstChat = {
        id: chatId,
        title: getTitle(content),
        createdAt: now,
        updatedAt: now,
        messages: [{ id: createId(), role: 'user', content, createdAt: now }],
      }
      setChats((current) => [firstChat, ...current])
      navigate(`/c/${chatId}`)
    } else {
      updateChat(chatId, (chat) => ({
        ...chat,
        title: chat.messages.length ? chat.title : getTitle(content),
        updatedAt: now,
        messages: [...chat.messages, { id: createId(), role: 'user', content, createdAt: now }],
      }))
    }
    scheduleDemoReply(chatId, content)
  }

  function regenerateResponse() {
    if (!activeChat || loadingId) return
    const lastUser = [...messages].reverse().find((message) => message.role === 'user')
    if (!lastUser) return
    const lastUserIndex = messages.findIndex((message) => message.id === lastUser.id)
    updateChat(activeChat.id, (chat) => ({ ...chat, messages: chat.messages.slice(0, lastUserIndex + 1) }))
    scheduleDemoReply(activeChat.id, lastUser.content)
  }

  function handleFeedback(messageId, feedback) {
    if (!activeChat) return
    updateChat(activeChat.id, (chat) => ({
      ...chat,
      messages: chat.messages.map((message) => message.id === messageId ? { ...message, feedback } : message),
    }))
  }

  function confirmDialog(value) {
    if (!dialog) return
    if (dialog.type === 'rename') {
      updateChat(dialog.chat.id, (chat) => ({ ...chat, title: value, updatedAt: Date.now() }))
      showToast('Conversation renamed.')
    } else if (dialog.type === 'delete') {
      setChats((current) => current.filter((chat) => chat.id !== dialog.chat.id))
      if (activeId === dialog.chat.id) navigate('/')
      showToast('Conversation deleted.')
    } else if (dialog.type === 'clear') {
      updateChat(dialog.chat.id, (chat) => ({ ...chat, messages: [], updatedAt: Date.now() }))
      showToast('Conversation cleared.')
    } else if (dialog.type === 'clear-all') {
      setChats([])
      navigate('/')
      showToast('All conversations cleared.')
    }
    setDialog(null)
  }

  function handleDelete(chat) {
    setDialog({ type: 'delete', chat })
  }

  const hasMessages = messages.length > 0
  const lastAssistantId = [...messages].reverse().find((message) => message.role === 'assistant')?.id
  const showHeader = !!activeChat

  return (
    <div className={`app-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      <Sidebar
        chats={chats}
        activeId={activeId}
        onNewChat={startNewChat}
        onSelect={(id) => { setInputValue(''); navigate(`/c/${id}`) }}
        onSearch={() => {}}
        onRename={(chat) => setDialog({ type: 'rename', chat })}
        onDelete={handleDelete}
        onSettings={() => setDialog({ type: 'settings' })}
        theme={theme}
        onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        onClose={() => { setMobileSidebarOpen(false); setSidebarOpen(false) }}
        onMobileClose={() => setMobileSidebarOpen(false)}
        mobileOpen={mobileSidebarOpen}
        onOpenPalette={() => setPaletteOpen(true)}
        searchFocusSignal={searchFocusSignal}
      />

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <button type="button" className="icon-button sidebar-toggle" onClick={() => { setSidebarOpen((current) => !current); setMobileSidebarOpen(false) }} aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}>
              {sidebarOpen ? <PanelLeft size={17} /> : <Menu size={18} />}
            </button>
            <button type="button" className="mobile-menu-button icon-button" onClick={() => setMobileSidebarOpen(true)} aria-label="Open conversations"><Menu size={19} /></button>
            {showHeader ? (
              <div className="active-chat-title"><span>{activeChat.title}</span></div>
            ) : <div className="workspace-title">Workspace <span className="title-slash">/</span> <span>New conversation</span></div>}
          </div>
          <div className="topbar-right">
            <span className="demo-badge"><span /> DEMO MODE</span>
            <span className="topbar-divider" />
            <button type="button" className="icon-button topbar-command" aria-label="Open command palette" title="Command palette (Ctrl + K)" onClick={() => setPaletteOpen(true)}><Command size={16} /></button>
            {showHeader && (
              <div className="header-menu-anchor">
                <button type="button" className="icon-button" aria-label="Conversation options" aria-expanded={headerMenuOpen} onClick={() => setHeaderMenuOpen((current) => !current)}><MoreHorizontal size={18} /></button>
                <AnimatePresence>
                  {headerMenuOpen && (
                    <motion.div className="header-dropdown" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>
                      <button type="button" onClick={() => { setDialog({ type: 'rename', chat: activeChat }); setHeaderMenuOpen(false) }}><span>Rename conversation</span></button>
                      <button type="button" onClick={() => { setDialog({ type: 'clear', chat: activeChat }); setHeaderMenuOpen(false) }}><span>Clear messages</span></button>
                      <button type="button" className="dropdown-danger" onClick={() => { handleDelete(activeChat); setHeaderMenuOpen(false) }}><Trash2 size={14} /><span>Delete conversation</span></button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

        <div className="chat-viewport" onScroll={(event) => {
          const element = event.currentTarget
          setShowScrollButton(element.scrollHeight - element.scrollTop - element.clientHeight > 260)
        }}>
          {hasMessages ? (
            <div className="conversation-content">
              <div className="demo-notice"><Sparkles size={14} /><span><strong>Local demo response</strong> — Forma is a UI demo. Replies are generated on your device, not by an AI model.</span></div>
              <div className="message-list">
                <Suspense fallback={<MessageSkeleton />}>
                  {messages.map((message) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      isLastAssistant={message.id === lastAssistantId && !loadingId}
                      onRegenerate={regenerateResponse}
                      onToast={showToast}
                      onFeedback={handleFeedback}
                    />
                  ))}
                </Suspense>
                {loadingId === activeId && <TypingIndicator />}
              </div>
              <div ref={endRef} className="scroll-end" />
            </div>
          ) : (
            <>
              <WelcomeScreen onPrompt={(prompt) => { setInputValue(prompt); window.setTimeout(() => document.querySelector('.composer textarea')?.focus(), 40) }} />
              <div ref={endRef} className="scroll-end" />
            </>
          )}
        </div>

        <AnimatePresence>
          {showScrollButton && hasMessages && (
            <motion.button className="scroll-bottom-button" type="button" aria-label="Scroll to latest message" onClick={() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}>
              <ArrowDown size={15} />
            </motion.button>
          )}
        </AnimatePresence>
        <ChatInput onSend={sendMessage} disabled={Boolean(loadingId)} onToast={showToast} value={inputValue} setValue={setInputValue} />
      </main>

      <Dialog
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirm={confirmDialog}
        onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        theme={theme}
        onClear={() => setDialog({ type: 'clear-all' })}
        onToast={showToast}
      />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNewChat={startNewChat}
        onSettings={() => setDialog({ type: 'settings' })}
        onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        theme={theme}
        onSearch={() => { setMobileSidebarOpen(true); setSidebarOpen(true); setSearchFocusSignal((current) => current + 1) }}
      />
      <Toast message={toast} />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ChatWorkspace />
    </BrowserRouter>
  )
}
