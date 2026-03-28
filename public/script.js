let risk = "High";

const loadingMessages = [
  "Analyzing risks...",
  "Contacting quantum realm...",
  "Predicting future...",
  "Exploring alternate timelines...",
  "Simulating possibilities...",
  "Calculating probabilities...",
  "Scanning outcomes...",
  "Decoding your destiny..."
];

function setRisk(r) {
  risk = r;
  document.querySelectorAll(".risk-buttons button").forEach(btn => {
    btn.classList.remove("active");
    if (btn.innerText === r) btn.classList.add("active");
  });
}

/*
async function simulate() {
  const input = document.getElementById("input").value;
  const context = document.getElementById("context").value;
  const outputBox = document.getElementById("output");

  outputBox.innerHTML = "🔮 Consulting timelines...";

  const res = await fetch("http://localhost:3001/simulate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ input, context, risk })
  });

  const data = await res.json();

  renderTimelines(data.output);
}
*/

let loadingInterval = null;
let currentRequest = null;

async function simulate() {
  if (currentRequest) return;

  const btn = document.getElementById("simulateBtn");
  const loader = document.getElementById("loader");
  const loadingText = document.getElementById("loading-text");
  const outputBox = document.getElementById("output");

  btn.disabled = true;

  // ✅ SHOW LOADER
  loader.classList.remove("hidden");

  // ✅ START LOOP
  let i = 0;
  loadingText.innerText = loadingMessages[i];

  if (loadingInterval) clearInterval(loadingInterval);

  loadingInterval = setInterval(() => {
    i = (i + 1) % loadingMessages.length;
    loadingText.innerText = loadingMessages[i];
  }, 2000);

  try {
    currentRequest = fetch("http://localhost:3001/simulate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: document.getElementById("input").value,
        context: document.getElementById("context").value,
        risk
      })
    });

    const res = await currentRequest;
    const data = await res.json();

    // ✅ WAIT FOR DOM RENDER (CRITICAL FIX)
    renderTimelines(data.output);
    loadHistory();

    await new Promise(resolve => requestAnimationFrame(resolve));

    // ✅ NOW SAFE TO HIDE
    stopLoader();

  } catch (err) {
    outputBox.innerText = "❌ Error connecting to server.";
    stopLoader();
  }

  currentRequest = null;
}

function stopLoader() {
  const loader = document.getElementById("loader");
  const btn = document.getElementById("simulateBtn");

  if (loadingInterval) {
    clearInterval(loadingInterval);
    loadingInterval = null;
  }

  loader.classList.add("hidden");
  btn.disabled = false;
}

/* 🔥 PARSER FUNCTION */
function renderTimelines(text) {
  const outputBox = document.getElementById("output");

  // Split timelines
  const t1 = text.split("=== TIMELINE 1")[1]?.split("=== TIMELINE 2")[0];
  const t2 = text.split("=== TIMELINE 2")[1]?.split("=== TIMELINE 3")[0];
  const t3Raw = text.split("=== TIMELINE 3")[1];

  // Extract action plan from timeline 3
  let t3 = t3Raw;
  let actionPlan = "";

  if (t3Raw && t3Raw.includes("=== ACTION PLAN")) {
    t3 = t3Raw.split("=== ACTION PLAN")[0];
    actionPlan = t3Raw.split("=== ACTION PLAN")[1];
  }

  outputBox.innerHTML = `
    <div class="timeline-container">

      ${createCard("The Bold Leap", t1, "optimistic")}
      ${createCard("The Calculated Sprint", t2, "realistic")}
      ${createCard("The Hard Landing", t3, "pessimistic")}

    </div>

    ${actionPlan ? createActionBox(actionPlan) : ""}
  `;
}

function createCard(title, content, type) {
  if (!content) return "";

  // Extract probability
  const probMatch = content.match(/Probability:\s*(\d+%)/);
  const probability = probMatch ? probMatch[1] : "";

  return `
    <div class="timeline-card ${type}">
      <div class="card-title">${title}</div>
      <div class="prob-label">Probability: ${probability}</div>
      <div>${formatContent(content)}</div>
    </div>
  `;
}

function formatContent(text) {
  return text
    .replace(/Probability:\s*\d+%/g, "")
    .replace(/- /g, "<br>• ")
    .replace(/\n/g, "<br>");
}
function createActionBox(content) {
  return `
    <div class="action-box">
      <div class="action-title">Action Plan</div>
      <div class="action-content">
        ${formatContent(content)}
      </div>

      <button class="chat-btn" onclick="openChat()">
        💬 For more, chat with bot
      </button>
    </div>
  `;
}
async function loadHistory() {
  try {
    const res = await fetch("http://localhost:3001/timelines");
    const data = await res.json();

    const historyContainer = document.querySelector(".history");

    historyContainer.innerHTML = `
      <p class="history-title">⏱ PAST TIMELINES</p>
    `;

    data.forEach(item => {
      const div = document.createElement("div");
      div.className = "history-item";

      div.innerHTML = `
        <p class="history-text">${item.input}</p>
        <span class="history-date">
          ${new Date(item.createdAt).toDateString()}
        </span>
      `;

      // ✅ UPDATED CLICK LOGIC (IMPORTANT)
      div.onclick = () => {
        document.querySelectorAll(".history-item").forEach(i => i.classList.remove("active"));
        div.classList.add("active");
        loadTimeline(item);
      };

      historyContainer.appendChild(div);
    });

  } catch (err) {
    console.error("History load error:", err);
  }
}
function newSimulation() {
  // 🔹 Clear inputs
  document.getElementById("input").value = "";
  document.getElementById("context").value = "";

  // 🔹 Reset risk
  risk = "Medium";

  document.querySelectorAll(".risk-buttons button").forEach(btn => {
    btn.classList.remove("active");
    if (btn.innerText === "Medium") {
      btn.classList.add("active");
    }
  });

  // 🔹 Clear output
  document.getElementById("output").innerHTML = "";

  // 🔹 Close chat if open
  const chatSection = document.getElementById("chat-section");
  if (chatSection) {
    chatSection.style.display = "none";
  }

  // 🔹 Show chatbot icon again
  const chatIcon = document.getElementById("chat-icon");
  if (chatIcon) {
    chatIcon.style.display = "flex";
  }

  // 🔹 Clear chat messages UI
  const chatMessages = document.getElementById("chat-messages");
  if (chatMessages) {
    chatMessages.innerHTML = "";
  }

  // 🔹 Reset backend memory
  fetch("/reset-chat");

  // 🔹 Stop loader if active
  const loader = document.getElementById("loader");
  if (loader) {
    loader.classList.add("hidden");
  }

  fetch("/reset-chat");
}
function loadTimeline(item) {
  // Restore inputs
  document.getElementById("input").value = item.input;
  document.getElementById("context").value = item.context;

  // Restore risk
  risk = item.risk;

  document.querySelectorAll(".risk-buttons button").forEach(btn => {
    btn.classList.remove("active");
    if (btn.innerText === item.risk) {
      btn.classList.add("active");
    }
  });

  // 🔥 Render previous output
  renderTimelines(item.output);
}
function openChat() {
  document.getElementById("chat-section").style.display = "flex";

  const chatIcon = document.getElementById("chat-icon");
  if (chatIcon) chatIcon.style.display = "none";
}

function closeChat() {
  document.getElementById("chat-section").style.display = "none";

  const chatIcon = document.getElementById("chat-icon");
  if (chatIcon) chatIcon.style.display = "flex";
}

async function sendMessage() {
  const input = document.getElementById("chat-input");
  const messages = document.getElementById("chat-messages");

  const text = input.value.trim();
  if (!text) return;

  // USER MESSAGE (RIGHT)
  const userDiv = document.createElement("div");
  userDiv.className = "chat-message user";
  userDiv.innerText = text;
  messages.appendChild(userDiv);

  input.value = "";

  // BOT MESSAGE (LEFT - LOADING)
  const botDiv = document.createElement("div");
  botDiv.className = "chat-message bot";
  botDiv.innerText = "Thinking...";
  messages.appendChild(botDiv);

  messages.scrollTop = messages.scrollHeight;

  try {
    const res = await fetch("/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: text })
    });

    const data = await res.json();
    botDiv.innerText = data.reply;

  } catch (err) {
    botDiv.innerText = "Error...";
  }
}


   // clear memory

window.onload = loadHistory;