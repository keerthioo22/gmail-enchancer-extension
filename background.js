chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "generateReply") {
    chrome.storage.sync.get("openaiKey", ({ openaiKey }) => {
      fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: message.prompt }],
          max_tokens: 150
        })
      })
        .then(res => res.json())
        .then(data => sendResponse({ reply: data.choices[0].message.content }))
        .catch(err => sendResponse({ reply: "Error: " + err.message }));

      return true; // keep sendResponse alive
    });
  }
  return true;
});
