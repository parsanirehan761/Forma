import { motion } from 'framer-motion'

export default function TypingIndicator() {
  return (
    <motion.div
      className="typing-row"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label="Demo response is being prepared"
      role="status"
    >
      <div className="assistant-avatar small-avatar">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      </div>
      <div className="typing-bubble">
        <span /><span /><span />
      </div>
      <span className="typing-label">Demo is thinking</span>
    </motion.div>
  )
}
