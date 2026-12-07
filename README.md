# Forma

A polished, responsive chat workspace built with React and Vite. Forma is a frontend-only demo: it does not connect to an AI service or send conversation data to a server. Replies are generated locally with a small demo response engine.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, or preview it locally with `npm run preview`.

## Features

- Separate conversations with generated titles, search, rename, delete, and clear actions
- LocalStorage persistence for chat history and theme preference
- Markdown and highlighted code rendering, copy, regenerate, and response feedback
- Dark and light themes, responsive sidebar drawer, and mobile-friendly composer
- Deep-teal, aqua, and rust palette with a subtle animated ambient background
- Command palette (`Ctrl + K`), new conversation (`Ctrl + Shift + O`), and sidebar toggle (`Ctrl + B`)
- Local demo response notice, typing state, toast messages, and confirmation dialogs

Attachments and voice input are visual demo controls and do not upload or record anything.
