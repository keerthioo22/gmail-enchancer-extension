document.getElementById("setKey").addEventListener("click", () => {
  const key = document.getElementById("apiKey").value;
  chrome.storage.sync.set({ openaiKey: key }, () => {
    alert("API Key saved!");
  });
});

document.getElementById("generateReply").addEventListener("click", () => {
  chrome.storage.sync.get("openaiKey", (data) => {
    const apiKey = data.openaiKey;

    if (!apiKey) {
      alert("Please save your OpenAI API key first.");
      return;
    }

    // Ask content script for Gmail reply body
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { type: "GET_EMAIL_CONTENT" }, (response) => {
        if (!response || !response.body) {
          alert("Could not extract email content. Open a Gmail reply box first.");
          return;
        }

        const prompt = `Generate a professional reply to this email:\n\n${response.body}`;

        fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 200,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            const reply = data.choices?.[0]?.message?.content;
            if (reply) {
              alert("AI Reply:\n" + reply);
            } else {
              alert("OpenAI did not return a reply.");
            }
          })
          .catch((err) => {
            console.error(err);
            alert("Error connecting to OpenAI.");
          });
      });
    });
  });
});

document.getElementById("checkGrammar").addEventListener("click", () => {
  alert("Grammar check triggered! (You can implement grammar correction next.)");
});
