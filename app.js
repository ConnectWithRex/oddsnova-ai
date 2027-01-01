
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

function sendMessage() {
  const message = userInput.value.trim();
  if (!message) return;

  const welcome = chatArea.querySelector(".welcome-message");
  if (welcome) welcome.remove();

  addMessage(message, "user");
  conversation.push({ role: "user", content: message });

  userInput.value = "";
  userInput.style.height = "45px";

  const loading = addMessage("Analysing your request...", "ai");

  setTimeout(() => {
    loading.textContent =
      "ODDSNOVA ANALYSIS\n\n" +
      "Your request: " + message + "\n\n" +
      "STATUS: Sports data connection pending.\n\n" +
      "Our prediction engine is ready for statistical calculations, " +
      "but live fixtures, team statistics and bookmaker feeds have not " +
      "yet been connected. I won't invent match predictions.\n\n" +
      "NEXT: Connect live sports data to enable genuine match analysis.";

    conversation.push({
      role: "assistant",
      content: loading.textContent
    });
  }, 800);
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

