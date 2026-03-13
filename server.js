const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();

app.use(cors());
app.use(express.static(__dirname));

const upload = multer({ storage: multer.memoryStorage() });

const OPENROUTER_KEY = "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";

app.post("/roast", upload.single("image"), async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    const base64 = req.file.buffer.toString("base64");

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Roast Me AI"
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are a viral internet roast comedian.
Roast the person in this photo in a funny Gen-Z meme way.

Respond in this format:

Roast Level: X/10
1. roast
2. roast
3. roast
4. roast
5. roast
Final Roast: savage line`
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${req.file.mimetype};base64,${base64}`
                }
              }
            ]
          }
        ]
      })
    });

    const data = await response.json();

    if (!data.choices || !data.choices.length) {
      console.log("OpenRouter error:", data);
      return res.status(500).json({
        error: "AI response failed",
        details: data
      });
    }

    const text = data.choices[0].message.content;

    res.json({ text });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("🔥 Server running → http://localhost:3000");
});