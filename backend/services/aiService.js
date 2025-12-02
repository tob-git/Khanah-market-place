const { GoogleGenAI } = require("@google/genai");

class AIService {
  constructor() {
    this.ai = new GoogleGenAI({});
    this.modelName = "gemini-2.5-flash";
  }

  async generateReviewSummary(reviews, productName) {
    try {
      if (!reviews || reviews.length === 0) {
        return {
          summary:
            "No customer reviews available yet for this product. This summary will update once reviews are added.",
          sentiment: "neutral",
          positivePoints: [],
          concerns: [],
          recommendation: "Be the first to review this product!",
          totalReviews: 0,
          isDemo: true,
        };
      }

      const reviewTexts = reviews
        .map(
          (r) => `Title: ${r.title}
Comment: ${r.comment}`
        )
        .join("\n---\n");

      const prompt = `
You are an AI that analyzes customer reviews and outputs ONLY valid JSON.

Product: "${productName}"

Reviews:
${reviewTexts}

Return ONLY valid JSON in exactly this format:

{
  "summary": "...",
  "sentiment": "positive | neutral | negative",
  "positivePoints": ["...", "..."],
  "concerns": ["...", "..."],
  "recommendation": "...",
  "totalReviews": ${reviews.length}
}
`;

      const result = await this.callAIModel(prompt);
      return result;
    } catch (error) {
      console.error("AI Service Error:", error);

      return {
        summary: "Unable to generate summary at this time.",
        sentiment: "neutral",
        positivePoints: [],
        concerns: [],
        recommendation: "Check customer comments individually.",
      };
    }
  }

  async callAIModel(prompt) {
    try {
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      const text = response.text;
      const cleaned = text.replace(/```json|```/g, "").trim();

      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }
}
module.exports = new AIService();
