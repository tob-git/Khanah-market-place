const axios = require('axios');

class AIService {
  constructor() {
    // Using OpenAI-like API structure for flexibility
    this.apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
    this.baseURL = process.env.AI_API_BASE_URL || 'https://api.openai.com/v1';
  }

  async generateReviewSummary(reviews, productName) {
    try {
    // If no reviews, return a helpful message
    if (!reviews || reviews.length === 0) {
      return {
        summary: "No customer reviews available yet for this product. This is a demo of how AI summary would look with real customer reviews.",
        sentiment: "neutral",
        positivePoints: ["Demo: Would show positive feedback highlights"],
        concerns: ["Demo: Would highlight customer concerns"],
        recommendation: "Be the first to review this product! Once customers leave reviews, AI will analyze and summarize their feedback here.",
        totalReviews: 0,
        isDemo: true
      };
    }

      // Prepare review text for analysis
      const reviewTexts = reviews.map(review => `${review.title}: ${review.comment}`).join('\n---\n');
      
      // For demo purposes, I'll create a mock AI response generator
      // In production, you would call actual AI API like OpenAI
      const mockAIResponse = this.generateMockReviewSummary(reviews, productName);
      
      return mockAIResponse;

    } catch (error) {
      console.error('AI Service Error:', error);
      return {
        summary: "Unable to generate summary at this time. Please review individual comments.",
        sentiment: "neutral",
        positivePoints: [],
        concerns: [],
        recommendation: "Check individual customer comments for detailed feedback."
      };
    }
  }

  // Method for real AI API integration (OpenAI example)
  async callOpenAI(prompt) {
    if (!this.apiKey) {
      throw new Error('AI API key not configured');
    }

    try {
      const response = await axios.post(`${this.baseURL}/chat/completions`, {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that analyzes customer reviews and provides summaries.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.3
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      return JSON.parse(response.data.choices[0].message.content);
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw error;
    }
  }

  // Mock AI response generator for reviews (replace with actual AI API call)
  generateMockReviewSummary(reviews, productName) {
    const totalReviews = reviews.length;

    // Analyze review sentiment based on keywords and ratings
    const positiveKeywords = ['good', 'great', 'excellent', 'love', 'amazing', 'perfect', 'recommend', 'quality', 'fast', 'satisfied', 'worth', 'happy'];
    const negativeKeywords = ['bad', 'poor', 'terrible', 'hate', 'awful', 'broken', 'slow', 'disappointed', 'defective', 'waste', 'expensive', 'cheap'];
    
    let positiveCount = 0;
    let negativeCount = 0;
    const positivePoints = new Set();
    const concerns = new Set();

    reviews.forEach(review => {
      const text = `${review.title} ${review.comment}`.toLowerCase();
      
      // Count sentiment indicators
      positiveKeywords.forEach(word => {
        if (text.includes(word)) {
          positiveCount++;
          if (text.includes('quality')) positivePoints.add('Excellent product quality');
          if (text.includes('fast') || text.includes('quick')) positivePoints.add('Fast delivery and service');
          if (text.includes('recommend')) positivePoints.add('Highly recommended by customers');
          if (text.includes('worth') || text.includes('value')) positivePoints.add('Great value for money');
          if (text.includes('happy') || text.includes('satisfied')) positivePoints.add('High customer satisfaction');
        }
      });

      negativeKeywords.forEach(word => {
        if (text.includes(word)) {
          negativeCount++;
          if (text.includes('broken') || text.includes('defective')) concerns.add('Some quality control issues reported');
          if (text.includes('slow')) concerns.add('Delivery delays mentioned by some customers');
          if (text.includes('expensive') || text.includes('price')) concerns.add('Price concerns from some buyers');
          if (text.includes('cheap') && text.includes('quality')) concerns.add('Build quality concerns');
        }
      });

      // Add additional insights
      if (text.includes('delivery')) positivePoints.add('Reliable delivery service');
      if (text.includes('packaging')) positivePoints.add('Good packaging and presentation');
      if (text.includes('expectation')) concerns.add('Mixed customer expectations');
      if (text.includes('return')) concerns.add('Some customers needed to return items');
    });

    // Determine overall sentiment based on keywords only
    let sentiment;
    if (positiveCount > negativeCount * 2) {
      sentiment = 'positive';
    } else if (negativeCount > positiveCount * 2) {
      sentiment = 'negative';
    } else {
      sentiment = 'neutral';
    }

    // Generate summary based on analysis
    let summary;
    let recommendation;

    if (sentiment === 'positive') {
      summary = `Based on ${totalReviews} customer reviews, this product receives excellent feedback. Customers are highly satisfied with their purchase and frequently mention positive experiences.`;
      recommendation = `Highly recommended! Most customers express satisfaction with their purchase. This product consistently meets customer expectations based on review feedback.`;
    } else if (sentiment === 'negative') {
      summary = `Based on ${totalReviews} customer reviews, this product has received mixed to negative feedback with several concerns raised by customers.`;
      recommendation = `Consider carefully before purchasing. Multiple customers have raised concerns. Review individual feedback to understand potential issues.`;
    } else {
      summary = `Based on ${totalReviews} customer reviews, this product receives mixed feedback from buyers with both positive and negative experiences reported.`;
      recommendation = `Mixed reviews suggest this product may work well for some but not others. Check individual reviews to see if it matches your specific needs.`;
    }

    // Add verified purchase insights
    const verifiedReviews = reviews.filter(r => r.isVerifiedPurchase);
    const verifiedPercentage = Math.round((verifiedReviews.length / totalReviews) * 100);

    return {
      summary,
      sentiment,
      positivePoints: Array.from(positivePoints).slice(0, 4),
      concerns: Array.from(concerns).slice(0, 3),
      recommendation,
      totalReviews,
      verifiedPurchasePercentage: verifiedPercentage,
      analysisDate: new Date().toISOString()
    };
  }
}

module.exports = new AIService();