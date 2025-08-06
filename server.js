// server.js
require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve frontend from public folder

// 🧠 global chat history for memory
global.chatHistory = [
  { role: "system", content: "You're AURA, a neon-themed helpful assistant with Gen Z vibes." }
];

app.post('/api/chat', async (req, res) => {
  const userMessage = req.body.message;

  // add user msg to history
  global.chatHistory.push({
    role: "user",
    content: userMessage
  });

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: global.chatHistory
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Oops, I spaced out 👽";

    // add bot reply INTO memory:
    global.chatHistory.push({
      role: "assistant",
      content: reply
    });

    res.json({ reply });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ reply: "AURA crashed lmao 💀" });
  }
});

// 🧹 optional endpoint to reset memory:
app.post('/api/reset', (req, res) => {
  global.chatHistory = [
    { role: "system", content: "You're AURA, a neon-themed helpful assistant with Gen Z vibes." }
  ];
  res.json({ status: "memory wiped" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
