const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomName: { type: String, default: "" },
  roomCode: {
    type: String,
    required: true,
    unique: true,
    default: () => Math.random().toString(36).substring(2, 8).toUpperCase(),
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Room", roomSchema);
