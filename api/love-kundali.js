
const {
  generateLoveHoroscope,
  generateKundaliMatching
} = require("../lib/ai-engine");

// ======================================
// FORMAT READING FOR FRONTEND
// ======================================

function formatReading(reading) {
  const sections = Array.isArray(reading.sections)
    ? reading.sections
    : [];

  const formattedSections = sections.map(section => {
    return (
      section.title +
      "\n\n" +
      section.content
    );
  });

  let reply = formattedSections.join("\n\n");

  if (reading.gunaMilan) {
    reply +=
      "\n\nGUNA MILAN STATUS\n\n" +
      reading.gunaMilan.status +
      "\n" +
      reading.gunaMilan.explanation;
  }

  reply +=
    "\n\nDISCLAIMER\n\n" +
    reading.disclaimer;

  return reply;
}

// ======================================
// MAIN API
// ======================================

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
      success: false,
      error: "Method not allowed."
    });
  }

  try {
    const body = req.body || {};

    const message = body.message;
    const feature = body.feature;

    // ==================================
    // INPUT VALIDATION
    // ==================================

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        error: "Please enter a message under 2000 characters."
      });
    }

    if (
      !["love-horoscope", "kundali-matching"].includes(feature)
    ) {
      return res.status(400).json({
        success: false,
        error: "Please select a supported astrology feature."
      });
    }

    const calculation = body.calculation || null;

    // ==================================
    // LOVE HOROSCOPE
    // ==================================

    if (feature === "love-horoscope") {
      if (!calculation || calculation.success !== true) {
        return res.status(400).json({
          success: false,
          error: "A successful birth chart is required for Love Horoscope."
        });
      }

      const reading = generateLoveHoroscope(
        calculation,
        message.trim()
      );

      return res.status(200).json({
        success: true,
        feature: "love-horoscope",
        reply: formatReading(reading),
        reading
      });
    }

    // ==================================
    // KUNDALI MATCHING
    // ==================================

    if (feature === "kundali-matching") {
      const partnerCalculation =
        body.partnerCalculation || null;

      if (
        !calculation ||
        calculation.success !== true ||
        !partnerCalculation ||
        partnerCalculation.success !== true
      ) {
        return res.status(400).json({
          success: false,
          error:
            "Successful birth chart calculations for both people are required."
        });
      }

      const reading = generateKundaliMatching(
        calculation,
        partnerCalculation,
        message.trim()
      );

      return res.status(200).json({
        success: true,
        feature: "kundali-matching",
        reply: formatReading(reading),
        reading
      });
    }

    return res.status(400).json({
      success: false,
      error: "Unsupported feature."
    });

  } catch (error) {
    console.error(
      "Sai Nakshatra Love/Kundali Engine Error:",
      error.message
    );

    return res.status(400).json({
      success: false,
      error:
        error.message ||
        "Unable to generate this reading. Please check the birth details."
    });
  }
};

