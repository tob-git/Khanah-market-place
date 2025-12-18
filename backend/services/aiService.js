const { GoogleGenAI } = require("@google/genai");

class AIService {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if(apiKey){
      this.ai = new GoogleGenAI(apiKey);
    }
    else{
      this.ai = new GoogleGenAI({});
    }
    this.modelName = "gemini-2.5-flash";
    this.maxRetries = 3;
    this.baseDelay = 1000;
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

      const result = await this.callAIModelWithRetry(prompt);
      return result;
    } catch (error) {
      console.error("AI Service Error:", error);

      if (error.status === 503) {
        return {
          summary: "AI service is temporarily overloaded. Please try again in a few moments.",
          sentiment: "neutral",
          positivePoints: [],
          concerns: [],
          recommendation: "Check back soon for an AI-generated summary of customer reviews.",
          totalReviews: reviews.length,
          error: "service_unavailable"
        };
      }

      return {
        summary: "Unable to generate AI summary at this time. Please check the reviews below.",
        sentiment: "neutral",
        positivePoints: [],
        concerns: [],
        recommendation: "Read individual customer reviews for detailed insights.",
        totalReviews: reviews.length,
        error: "generation_failed"
      };
    }
  }

  async callAIModelWithRetry(prompt, attempt = 1) {
    try {
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: prompt,
      });

      const text = response.text;
      const cleaned = text.replace(/```json|```/g, "").trim();

      return JSON.parse(cleaned);
    } catch (error) {
      console.error(`Gemini API Error (attempt ${attempt}/${this.maxRetries}):`, error.message);

      const isRetryable = 
        error.status === 503 || 
        error.status === 429 || 
        error.code === 'ECONNRESET' ||
        error.code === 'ETIMEDOUT';

      if (isRetryable && attempt < this.maxRetries) {
        const delay = this.baseDelay * Math.pow(2, attempt - 1);
        console.log(`Retrying in ${delay}ms...`);
        
        await this.sleep(delay);
        return this.callAIModelWithRetry(prompt, attempt + 1);
      }

      throw error;
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
module.exports = new AIService();
