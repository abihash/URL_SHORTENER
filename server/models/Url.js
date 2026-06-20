const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: [true, "Original URL is required"],
    trim: true,
    validate: {
      validator: (value) => /^(https?:\/\/).+/i.test(value),
      message: "Please enter a valid URL that starts with http:// or https://",
    },
  },
  shortId: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  clicks: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Url", urlSchema);
