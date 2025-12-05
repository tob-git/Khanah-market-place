const mongoose = require("mongoose");

const RatingSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  createdAt: { type: Date, default: Date.now }
});

// Ensure one rating per buyer per order item
RatingSchema.index({ order: 1, product: 1, buyer: 1 }, { unique: true });

module.exports = mongoose.model("Rating", RatingSchema);