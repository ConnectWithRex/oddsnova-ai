
const API_BASE = "https://oddsnova-api.samuelabaku5.workers.dev";

const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");

let conversation = [];

function addMessage(message, type) {
  const div = document.createElement("div");
  div.className = `message ${type}-message`;
  div.textContent = message;
  chatArea.appendChild(div);
  div.scrollIntoView({ behavior: "smooth", block: "end" });
  return div;
}

function todayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function getFootballData(live = false) {
  const url = live
    ? `${API_BASE}/live`
    : `${API_BASE}/fixtures?date=${todayDate()}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Football API returned status ${response.status}`);
  }

  const data = await response.json();

  if (data.errors && Object.keys(data.errors).length > 0) {
    throw new Error(JSON.stringify(data.errors));
  }

  return data;
}

function formatMatches(data, live = false) {
  const matches = data.response || [];

  if (matches.length === 0) {
    return live
      ? "There are currently no live football matches available."
      : "No football fixtures were returned for today.";
  }

  let output = live
    ? "🔴 ODDSNOVA LIVE MATCH CENTRE"
    : "⚽ ODDSNOVA TODAY'S FOOTBALL FIXTURES";

  output += `\n\nMatches found: ${matches.length}\n`;
  output += "\n━━━━━━━━━━━━━━━━━━━━\n";

  matches.slice(0, 25).forEach((match, index) => {
    const fixture = match.fixture || {};
    const league = match.league || {};
    const teams = match.teams || {};
    const goals = match.goals || {};

    const home = teams.home?.name || "Home team";
    const away = teams.away?.name || "Away team";

    const homeScore = goals.home;
    const awayScore = goals.away;

    const score =
      homeScore === null || homeScore === undefined
        ? "vs"
        : `${homeScore} - ${awayScore}`;

    const status = fixture.status?.long || "Unknown";
    const time = fixture.date
      ? new Date(fixture.date).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Lagos"
        }) + " WAT"
      : "Time unavailable";

    output += `\n${index + 1}. ${home} ${score} ${away}\n`;
    output += `🏆 ${league.name || "Unknown league"}\n`;
    output += `📍 ${status}\n`;
    output += `🕒 ${time}\n`;
    output += "\n━━━━━━━━━━━━━━━━━━━━\n";
  });

  if (matches.length > 25) {
    output += `\nShowing 25 of ${matches.length} matches.`;
  }

  output += "\n\nODDSNOVA DATA REPORT";
  output += "\nSource: API-Football";
  output += "\nThese are live data results, not guaranteed predictions.";

  return output;
}

async function analyseRequest(message) {
  const text = message.toLowerCase();

  // Detect prediction requests
  const predictionKeywords = [
    "predict",
    "prediction",
    "analyse match",
    "analyze match",
    "match analysis",
    "probability"
  ];

  const wantsPrediction = predictionKeywords.some(word =>
    text.includes(word)
  );

  // Find fixture ID in the user's message
  const fixtureMatch = message.match(/\b\d{5,10}\b/);

  if (wantsPrediction) {
    if (!fixtureMatch) {
      return "Please enter a valid fixture ID. Example: Predict 1593735";
    }

    const fixtureId = fixtureMatch[0];

    try {
      const response = await fetch(
        `${API_BASE}/predictions?fixture=${fixtureId}`
      );

      if (!response.ok) {
        return "Unable to retrieve predictions. Please try again.";
      }

      const data = await response.json();

    if (!data.response || data.response.length === 0) {
  return "No prediction data is available for this fixture.";
}
    
      const match = data.response[0];
      const prediction = match.predictions;
      const homeWin = parseFloat(prediction.percent.home);
const draw = parseFloat(prediction.percent.draw);
const awayWin = parseFloat(prediction.percent.away);

const confidence = Math.max(homeWin, draw, awayWin);

let risk = "High";

if (confidence >= 60) {
  risk = "Low";
} else if (confidence >= 45) {
  risk = "Medium";
}
      const home = match.teams.home;
      const away = match.teams.away;

      return `
ODDSNOVA MATCH ANALYSIS

${home.name} vs ${away.name}

WIN PROBABILITIES

${home.name}: ${prediction.percent.home}
Draw: ${prediction.percent.draw}
${away.name}: ${prediction.percent.away}

RECOMMENDATION

${prediction.advice || "No recommendation available"}

CONFIDENCE INDICATOR

${confidence}% strongest outcome probability

RISK CLASSIFICATION

${risk}

TEAM FORM

${home.name}: ${home.last_5?.form || "N/A"}
${away.name}: ${away.last_5?.form || "N/A"}

HEAD-TO-HEAD COMPARISON

${match.comparison?.h2h?.home || "N/A"} vs ${match.comparison?.h2h?.away || "N/A"}

ODDSNOVA NOTE:
These estimates are supplied by API-Football.
They are not guaranteed outcomes.
      `;

    } catch (error) {
      return "Prediction service error. Please try again later.";
    }
  }

  // Existing live match detection
  const liveKeywords = [
    "live",
    "playing now",
    "currently playing",
    "live score",
    "live match"
  ];

  const isLive = liveKeywords.some(word => text.includes(word));

  const data = await getFootballData(isLive);

  return formatMatches(data, isLive);
}

async function sendMessage() {
  const message = userInput.value.trim();

  if (!message) return;

  const welcome = chatArea.querySelector(".welcome-message");
  if (welcome) welcome.remove();

  addMessage(message, "user");

  conversation.push({
    role: "user",
    content: message
  });

  userInput.value = "";
  userInput.style.height = "45px";

  const loading = addMessage(
    "Connecting to ODDSNOVA Football Intelligence...",
    "ai"
  );

  try {
    const result = await analyseRequest(message);

    loading.textContent = result;

    conversation.push({
      role: "assistant",
      content: result
    });

  } catch (error) {
    loading.textContent =
      "ODDSNOVA CONNECTION ERROR\n\n" +
      "We could not retrieve football data.\n\n" +
      "Details: " + error.message +
      "\n\nPlease check your internet connection and try again.";

    console.error("ODDSNOVA error:", error);
  }
}

function quickAsk(question) {
  userInput.value = question;
  sendMessage();

  document.querySelector(".sidebar").classList.remove("show");
}

function newChat() {
  conversation = [];

  chatArea.innerHTML = `
    <div class="welcome-message">
      <h3>What would you like to analyse?</h3>
      <p>Ask ODDSNOVA about any sport, match or betting market.</p>
    </div>
  `;

  userInput.value = "";
  document.querySelector(".sidebar").classList.remove("show");
}

function toggleSidebar() {
  document.querySelector(".sidebar").classList.toggle("show");
}

userInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

userInput.addEventListener("input", function() {
  this.style.height = "auto";
  this.style.height = Math.min(this.scrollHeight, 130) + "px";
});
