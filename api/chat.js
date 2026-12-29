
const {
  generatePersonalHoroscope,
  generateWeeklyHoroscope,
  generateBirthChartInterpretation
} = require("../lib/horoscope");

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
      result = generateWeeklyHoroscope(calculation);
    } else if (
      requestText.includes("birth chart") ||
      requestText.includes("interpretation") ||
      requestText.includes("explain my chart")
    ) {
      result = generateBirthChartInterpretation(calculation);
    } else {
      result = generatePersonalHoroscope(calculation);
    }

    const reply = [
      "SAI NAKSHATRA",
      "",
      result.type === "weekly-horoscope"
        ? "YOUR WEEKLY HOROSCOPE"
        : result.type === "birth-chart-interpretation"
          ? "YOUR BIRTH CHART INTERPRETATION"
          : "YOUR PERSONAL HOROSCOPE",
      "",
      `Rashi: ${result.profile.rashi}`,
      `Nakshatra: ${result.profile.nakshatra}`,
      `Pada: ${result.profile.pada}`,
      "",
      ...result.sections.flatMap(section => [
        section.title,
        typeof section.content === "string"
          ? section.content
          : JSON.stringify(section.interpretation || section),
        ""
      ]),
      "GUIDANCE",
      result.disclaimer
    ].join("\n");

    return res.status(200).json({
      success: true,
      reply,
      reading: result,
      engine: "Sai Nakshatra Internal Engine"
    });

  } catch (error) {
    console.error("Sai Nakshatra Horoscope Error:", error.message);

    return res.status(500).json({
      error: "Unable to generate the horoscope. Please try again."
    });
  }
};

