
const MAX_HISTORY = 12;
const MAX_MESSAGE_LENGTH = 1000;

function cleanText(value) {
  return String(value || "").trim();
}

function detectTopic(message) {
  const text = message.toLowerCase();

  if (/tarot|cards|arcana/.test(text)) return "tarot";

  if (/kundali|birth chart|rashi|nakshatra|planet|astrology/.test(text)) {
    return "astrology";
  }

  if (/study|studies|exam|school|homework|maths|science/.test(text)) {
    return "study";
  }

  if (/friend|friendship|relationship|family|communication/.test(text)) {
    return "relationships";
  }

  if (/hello|hi|hey|good morning|good evening/.test(text)) {
    return "greeting";
  }

  return "general";
}

function buildResponse(message, history) {
  const text = message.toLowerCase();
  const topic = detectTopic(message);

  if (/^(hi|hello|hey|hii|helo)[!. ]*$/.test(text)) {
    return "Welcome to Sai Nakshatra! What would you like to explore today?";
  }

  if (/thank you|thanks|thank u/.test(text)) {
    return "You're welcome! Is there anything else you'd like to explore?";
  }

  if (topic === "study") {
    return "Let's explore your study question. Start by identifying the exact topic you find difficult. Break it into smaller parts, understand the concepts and practise with questions. What subject or chapter are you working on?";
  }

  if (topic === "astrology") {
    return "Let's explore this through the traditional lens of Vedic astrology. Astrology offers symbolic interpretations rather than scientifically established predictions. Which part would you like to understand: Rashi, Nakshatra, planets or your birth chart?";
  }

  if (topic === "tarot") {
    return "We can explore Tarot as a symbolic reflection tool. Each card can offer a different perspective, but it cannot guarantee future events. Are you interested in understanding a particular card or exploring a three-card reading?";
  }

  if (topic === "relationships") {
    return "Relationships can involve different feelings and perspectives. Clear communication, mutual respect and healthy boundaries are important. What part of the situation would you like to understand?";
  }

  if (topic === "greeting") {
    return "Welcome! I'm the Sai Nakshatra conversation assistant. You can ask me about astrology, Tarot, learning or general guidance.";
  }

  const previous = history.length > 0
    ? history[history.length - 1].message
    : "";

  if (/^(why|how|what about|explain more|tell me more|and then)/.test(text)) {
    if (previous) {
      return "Let's continue from your previous question: \"" +
        previous +
        "\". Could you tell me which particular part you'd like explained further?";
    }
  }

  return "Thanks for sharing your question. I want to understand it properly before giving guidance. Could you add a little more detail about what you're trying to understand?";
}

function generateChatReply(message, conversationHistory = []) {
  if (typeof message !== "string" || !message.trim()) {
    throw new Error("Please enter a message.");
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new Error("Your message is too long.");
  }

  if (!Array.isArray(conversationHistory)) {
    throw new Error("Invalid conversation history.");
  }

  const safeHistory = conversationHistory
    .filter(item =>
      item &&
      typeof item.message === "string" &&
      typeof item.reply === "string"
    )
    .slice(-MAX_HISTORY);

  const reply = buildResponse(message.trim(), safeHistory);

  return {
    success: true,
    reply,
    topic: detectTopic(message),
    engine: "Sai Nakshatra Conversation Engine",
    engineVersion: "1.0.0"
  };
}

module.exports = {
  generateChatReply
};

