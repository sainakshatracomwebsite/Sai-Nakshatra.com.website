const {
  generateBirthChartReading,
  generatePersonalReading,
  generateWeeklyReflection,
  generateTarotReading
} = require("../lib/ai-engine");

const {
  generateChatReply
} = require("../lib/chat-engine");

module.exports = async function handler(req, res) {
  const allowedOrigins = [
    "https://sainakshatracomwebsite.github.io",
    "https://sai-nakshatracomwebsite.vercel.app"
  ];

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  try {
    const body = req.body || {};

    const feature = String(body.feature || "personal")
      .trim()
      .toLowerCase();
if (feature === "chat") {
  const result = generateChatReply(
    body.message,
    body.conversationHistory || []
  );

  return res.status(200).json({
    success: true,
    feature: "chat",
    reply: result.reply,
    topic: result.topic,
    engine: result.engine,
    engineVersion: result.engineVersion
  });
}
    // ======================================
    // TAROT READING
    // ======================================

    if (feature === "tarot") {
      const question = body.question || body.message;

      const result = generateTarotReading(
        question,
        body.selectedCards
      );

      const reply = [
        "SAI NAKSHATRA",
        "",
        "YOUR TAROT READING",
        "",
        `Your question: ${result.question}`,
        "",
        ...result.sections.flatMap(section => [
          section.title,
          section.content,
          ""
        ]),
        "GUIDANCE",
        result.disclaimer
      ].join("\n");

      return res.status(200).json({
        success: true,
        feature: "tarot",
        reply,
        reading: result,
        engine: result.engine,
        engineVersion: result.engineVersion
      });
    }

    // ======================================
    // EXISTING HOROSCOPE FEATURES
    // ======================================

    const message = body.message;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        error: "Please enter a message under 2000 characters."
      });
    }

    const calculation = body.calculation;

    if (!calculation || calculation.success !== true) {
      return res.status(400).json({
        error: "A successful birth chart calculation is required."
      });
    }

    let result;

    switch (feature) {
      case "birth-chart":
        result = generateBirthChartReading(calculation);
        break;

      case "personal":
      case "personal-horoscope":
        result = generatePersonalReading(calculation);
        break;

      case "weekly":
      case "weekly-horoscope":
        result = generateWeeklyReflection(calculation);
        break;

      default:
        return res.status(400).json({
          error: "Unsupported reading type."
        });
    }

    const headings = {
      "birth-chart-reading": "YOUR BIRTH CHART INTERPRETATION",
      "personal-reading": "YOUR PERSONAL HOROSCOPE",
      "weekly-reflection": "YOUR WEEKLY REFLECTION"
    };

    const reply = [
      "SAI NAKSHATRA",
      "",
      headings[result.type] || "YOUR READING",
      "",
      `Rashi: ${result.profile.rashi}`,
      `Nakshatra: ${result.profile.nakshatra}`,
      `Pada: ${result.profile.pada ?? "Not available"}`,
      `Ascendant: ${result.profile.ascendant || "Not available"}`,
      "",
      ...result.sections.flatMap(section => [
        section.title,
        section.content || "",
        ...(section.themes
          ? [`Themes: ${section.themes.join(", ")}`]
          : []),
        ...(section.strengths
          ? [`Strengths: ${section.strengths.join(", ")}`]
          : []),
        ...(section.challenges
          ? [`Reflection areas: ${section.challenges.join(", ")}`]
          : []),
        ""
      ]),
      "GUIDANCE",
      result.disclaimer
    ].join("\n");

    return res.status(200).json({
      success: true,
      reply,
      reading: result,
      engine: result.engine,
      engineVersion: result.engineVersion
    });

  } catch (error) {
    console.error(
      "Sai Nakshatra Engine Error:",
      error.message
    );

    return res.status(500).json({
      error: error.message || "Unable to generate the reading. Please try again."
    });
  }
};

