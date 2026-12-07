export const STORAGE_KEY = 'forma-chat-conversations-v1'
export const THEME_KEY = 'forma-chat-theme-v1'

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function getTitle(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim()
  return cleaned.length > 36 ? `${cleaned.slice(0, 36).trimEnd()}…` : cleaned
}

export function getConversationGroup(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysAgo = Math.round((startOfToday - startOfDate) / 86_400_000)

  if (daysAgo <= 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  if (daysAgo < 8) return 'Previous 7 days'
  return 'Earlier'
}

export function getDemoReply(prompt) {
  const topic = prompt.replace(/\s+/g, ' ').trim()
  const lower = topic.toLowerCase()

  if (/\b(code|function|component|javascript|react|python|html|css)\b/.test(lower)) {
    return `Here’s a small starting point for **${topic.slice(0, 72)}**:\n\n\`\`\`js\nfunction getStarted() {\n  // Replace this example with your own requirements.\n  return { ready: true, message: 'A clear first step' }\n}\n\`\`\`\n\nBreak the problem into the smallest useful pieces, then test each one as you go.\n\n> This is a locally generated demo response — no AI service is connected.`
  }

  if (/\b(write|draft|email|story|essay|post)\b/.test(lower)) {
    return `A useful first draft for **${topic.slice(0, 72)}** starts with a clear point, a human tone, and one next step.\n\n- **Lead with the idea:** say what matters in one sentence.\n- **Add a little context:** give the reader a reason to care.\n- **Close with intention:** make the takeaway or action easy to find.\n\nShare an audience or tone and you can shape the draft further.\n\n> This is a locally generated demo response — no AI service is connected.`
  }

  return `A helpful way to explore **${topic.slice(0, 96)}** is to start with the outcome you want, then work backward:\n\n1. **Name the goal** — what would a useful answer help you do?\n2. **Find the key pieces** — identify the ideas, constraints, or decisions involved.\n3. **Choose one next step** — make it small enough to try right away.\n\nIf you add a little more context, this demo can help you sketch a more focused direction.\n\n> This is a locally generated demo response — no AI service is connected.`
}

export function formatTime(timestamp) {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp))
}
