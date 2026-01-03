require("dotenv").config();
const mongoose = require("mongoose");
const Room = require("./room.js");

async function test() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const newRoom = new Room({
      roomName: "Test Room1 random code",
    });
    await newRoom.save();
    console.log("Room created:", newRoom);
  } catch (error) {
    console.error("Error creating room:", error);
  } finally {
    mongoose.connection.close();
  }
}

test();
