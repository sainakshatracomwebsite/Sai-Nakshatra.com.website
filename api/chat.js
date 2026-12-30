
const {
  generateBirthChartReading,
  generatePersonalReading,
  generateWeeklyReflection
} = require("../lib/ai-engine");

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

    const requestText = message.trim().toLowerCase();

    let result;

    if (
      requestText.includes("weekly horoscope") ||
      requestText.includes("this week") ||
      requestText.includes("week ahead")
    ) {
      result = generateWeeklyReflection(calculation);

    } else if (
      requestText.includes("birth chart") ||
      requestText.includes("interpretation") ||
      requestText.includes("explain my chart")
    ) {
      result = generateBirthChartReading(calculation);

    } else {
      result = generatePersonalReading(calculation);
    }

    const reply = [
      "SAI NAKSHATRA",
      "",
      result.type === "weekly-reflection"
        ? "YOUR WEEKLY REFLECTION"
        : result.type === "birth-chart-reading"
          ? "YOUR BIRTH CHART INTERPRETATION"
          : "YOUR PERSONAL READING",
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
      error: "Unable to generate the reading. Please try again."
    });
  }
};

