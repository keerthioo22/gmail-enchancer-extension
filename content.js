function waitForComposeBox() {
  console.log("⏳ Waiting for Gmail compose box...");
  const composeBox = document.querySelector('div[aria-label="Message Body"].editable');

  if (composeBox) {
    console.log("✅ Compose box found.");
    addSmartButtons(composeBox);
  } else {
    setTimeout(waitForComposeBox, 1000);
  }
}

function addSmartButtons(composeBox) {
  if (document.getElementById("smartReplyBtn")) return;

  const btnContainer = document.createElement("div");
  btnContainer.style.marginTop = "10px";

  const smartBtn = document.createElement("button");
  smartBtn.innerText = "💬 Smart Reply";
  smartBtn.id = "smartReplyBtn";
  Object.assign(smartBtn.style, {
    marginRight: "10px",
    padding: "6px 10px",
    borderRadius: "4px",
    border: "none",
    backgroundColor: "#6a0dad",
    color: "white",
    cursor: "pointer"
  });

  const grammarBtn = document.createElement("button");
  grammarBtn.innerText = "📝 Improve Grammar";
  grammarBtn.id = "grammarBtn";
  Object.assign(grammarBtn.style, {
    padding: "6px 10px",
    borderRadius: "4px",
    border: "none",
    backgroundColor: "#007bff",
    color: "white",
    cursor: "pointer"
  });

  btnContainer.appendChild(smartBtn);
  btnContainer.appendChild(grammarBtn);
  composeBox.parentElement.appendChild(btnContainer);

  smartBtn.addEventListener("click", () => handleGmailEnhance(composeBox, "reply"));
  grammarBtn.addEventListener("click", () => handleGmailEnhance(composeBox, "grammar"));
}

async function handleGmailEnhance(composeBox, type) {
  const text = composeBox.innerText || composeBox.textContent;

  if (!text || text.trim() === "") {
    alert("❗The reply box is empty. Please type something first.");
    return;
  }

  chrome.storage.sync.get("openaiKey", async ({ openaiKey }) => {
    if (!openaiKey) {
      alert("❗Set your API key in the extension popup.");
      return;
    }

    const prompt = type === "reply"
      ? `Write a professional and polite reply to the following email:\n\n${text}`
      : `Correct the grammar and improve clarity of the following email:\n\n${text}`;

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openaiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 300
        })
      });

      const data = await response.json();
      const suggestion = data.choices?.[0]?.message?.content?.trim();

      if (suggestion) {
        composeBox.innerText = suggestion;
      } else {
        alert("⚠️ No response from OpenAI. Check console for details.");
        console.log("OpenAI API response:", data);
      }
    } catch (err) {
      console.error("❌ API error:", err);
      alert("❌ Error connecting to OpenAI. Check your network/API key.");
    }
  });
}

waitForComposeBox();
