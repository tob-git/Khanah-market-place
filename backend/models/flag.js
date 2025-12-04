const mongoose = require("mongoose");

const FlagSchema = new mongoose.Schema({

  flaggedUser: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // person receiving the flag

  flaggedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // person giving the flag

  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: false },

  role: { type: String, enum: ["buyer", "seller"], required: true }, // role of flagged user

  reason: { type: String, required: true },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Flag", FlagSchema);
