
const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");

let conversation = [];

function addMessage(message, type) {
  const div = document.createElement("div");

  div.className = `message ${type}-message`;
  div.textContent = message;

  chatArea.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;

  return div;
}

function sendMessage() {
  const message = userInput.value.trim();

  if (!message) return;

  addMessage(message, "user");
  conversation.push({
    role: "user",
    content: message
  });

  userInput.value = "";

  const response = addMessage(
    "ODDSNOVA AI is preparing your analysis engine. Live sports data and prediction services have not been connected yet. No match predictions will be invented. Please connect the sports data and AI backend during the next setup stage.",
    "ai"
  );

  conversation.push({
    role: "assistant",
    content: response.textContent
  });
}

function quickAsk(question) {
  userInput.value = question;
  sendMessage();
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
