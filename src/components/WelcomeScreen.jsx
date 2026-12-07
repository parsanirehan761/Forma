import { motion } from 'framer-motion'
import { ArrowUpRight, Code2, Lightbulb, PenLine, Sparkles } from 'lucide-react'

const suggestions = [
  { icon: PenLine, label: 'Write something', detail: 'Find the right words for an idea', prompt: 'Help me write a thoughtful introduction for a new project.' },
  { icon: Lightbulb, label: 'Explain a concept', detail: 'Make a tricky topic feel simple', prompt: 'Explain a complex concept in a clear, beginner-friendly way.' },
  { icon: Code2, label: 'Generate code', detail: 'Turn a rough idea into a first draft', prompt: 'Show me a clean React component for a responsive navigation bar.' },
  { icon: Sparkles, label: 'Brainstorm ideas', detail: 'Explore a few fresh directions', prompt: 'Help me brainstorm some fresh ideas for a creative project.' },
]

export default function WelcomeScreen({ onPrompt }) {
  return (
    <motion.div
      className="welcome-screen"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="welcome-orbit" aria-hidden="true">
        <div className="orbit-ring orbit-ring-one" />
        <div className="orbit-ring orbit-ring-two" />
        <div className="orbit-core"><span className="brand-mark"><i /><i /><i /><i /></span></div>
        <span className="orbit-spark spark-one">✦</span>
        <span className="orbit-spark spark-two">✧</span>
      </div>
      <span className="eyebrow welcome-eyebrow"><span className="status-dot" /> YOUR CREATIVE SPACE</span>
      <h1>How can I help<br className="mobile-break" /> you today?</h1>
      <p className="welcome-subtitle">Ask anything. Explore ideas. Build something amazing.</p>

      <div className="suggestion-grid">
        {suggestions.map(({ icon: Icon, label, detail, prompt }, index) => (
          <motion.button
            type="button"
            className="suggestion-card"
            key={label}
            onClick={() => onPrompt(prompt)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + index * 0.06, duration: 0.28 }}
            whileHover={{ y: -3, transition: { duration: 0.18 } }}
            whileTap={{ scale: 0.985 }}
          >
            <span className="suggestion-icon"><Icon size={17} strokeWidth={1.8} /></span>
            <span className="suggestion-copy"><strong>{label}</strong><small>{detail}</small></span>
            <ArrowUpRight size={15} className="suggestion-arrow" />
          </motion.button>
        ))}
      </div>
      <p className="welcome-footnote"><Sparkles size={13} /> A calm space to think out loud</p>
    </motion.div>
  )
}
