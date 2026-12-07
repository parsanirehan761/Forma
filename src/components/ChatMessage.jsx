import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Check, Copy, RotateCw, ThumbsDown, ThumbsUp } from 'lucide-react'
import { formatTime } from '../utils/chat.js'

export default function ChatMessage({ message, isLastAssistant, onRegenerate, onToast, onFeedback }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      onToast('Message copied to clipboard.')
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      onToast('Could not access the clipboard. Select and copy the message instead.')
    }
  }

  return (
    <motion.article
      className={`message-row ${isUser ? 'user-row' : 'assistant-row'}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
    >
      {!isUser && (
        <div className="assistant-avatar">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
        </div>
      )}
      <div className="message-content">
        <div className={`message-meta ${isUser ? 'user-meta' : ''}`}>
          <span>{isUser ? 'You' : 'Forma'}</span>
          <time dateTime={new Date(message.createdAt).toISOString()}>{formatTime(message.createdAt)}</time>
        </div>
        <div className={`message-bubble ${isUser ? 'user-bubble' : 'assistant-bubble'}`}>
          {isUser ? (
            <p>{message.content}</p>
          ) : (
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>
        <div className={`message-actions ${isUser ? 'user-message-actions' : ''}`}>
          <button type="button" className="message-action" aria-label="Copy message" onClick={copyMessage} title="Copy message">
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
          {!isUser && (
            <>
            <button type="button" className={`message-action ${message.feedback === 'up' ? 'feedback-active' : ''}`} aria-label="Helpful response" onClick={() => onFeedback(message.id, message.feedback === 'up' ? null : 'up')} title="Helpful">
              <ThumbsUp size={14} />
            </button>
            <button type="button" className={`message-action ${message.feedback === 'down' ? 'feedback-active' : ''}`} aria-label="Not helpful response" onClick={() => onFeedback(message.id, message.feedback === 'down' ? null : 'down')} title="Not helpful">
              <ThumbsDown size={14} />
            </button>
            {isLastAssistant && (
              <button type="button" className="message-action" aria-label="Regenerate response" onClick={onRegenerate} title="Regenerate">
                <RotateCw size={14} />
              </button>
            )}
            </>
          )}
        </div>
      </div>
    </motion.article>
  )
}
