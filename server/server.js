require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const Room = require("./models/room.js");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const Message = require("./models/Message.js");
const app = express();
app.use(cors());
app.use(express.json());

const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const PORT = 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("Connection error ", err));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", //เปลี่ยนเป็น  url react
    methods: ["GET", "POST"],
  },
});

//user เชื่อมเข้ามา
io.on("connection", (socket) => {
  console.log("User Connected: ", socket.id);

  //user กดเข้าห้อง
  socket.on("join_room", (roomCode) => {
    socket.join(roomCode);
    console.log(`User ${socket.id} joined room: ${roomCode}`);
  });

  //user ส่งข้อความ
  socket.on("send_message", async (data) => {
    //data ประกอบด้วย {room : "DRZDM7",message: 'Hello', author:"Krit"}
    try {
      const newMessage = new Message({
        roomCode: data.room,
        author: data.author,
        message: data.message,
        time: data.time,
      });
      await newMessage.save();
      socket.to(data.room).emit("receive_message", data);
    } catch (err) {
      console.error("ERROR", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

// user

//สร้างห้องใหม่
app.post("/api/rooms", async (req, res) => {
  try {
    const newRoom = new Room();
    await newRoom.save();
    res.status(201).json({
      message: "สร้างห้องสำเร็จ",
      data: newRoom,
    });
  } catch (error) {
    res.status(500).json({
      message: "เกิดข้อผิดพลาด",
      error: error.message,
    });
  }
});

app.get("/api/rooms/:code", async (req, res) => {
  try {
    const room = await Room.findOne({
      roomCode: req.params.code.toUpperCase(),
    });
    if (!room) {
      return res
        .status(400)
        .json({ message: "ไม่พบห้องนี้ กรุณาเช็ครหัสอีกครั้ง" });
    }
    res.json({ message: "เข้าห้องสำเร็จ", room });
  } catch (error) {
    res.status(500).json({
      message: "เกิดข้อผิดพลาด",
      error: error.message,
    });
  }
});

app.get("/api/messages/:roomCode", async (req, res) => {
  console.log(req.params.roomCode);
  try {
    const messages = await Message.find({
      roomCode: req.params.roomCode,
    });
    console.log(messages);
    res.json(messages);
  } catch (err) {
    res.status(500).send(err);
  }
});

app.post("/api/auth/register", async (req, res) => {
  console.log("Hello");
  try {
    const { username, email, password } = req.body;

    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res
        .status(400)
        .json({ message: "มีชื่อผู้ใช้หรืออีเมลนี้ในระบบแล้ว" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = User({
      username,
      email,
      password: hashedPassword,
    });
    await newUser.save();

    res.status(200).json({ message: "สมัครสมาชิกสำเร็จ" });
  } catch (err) {
    res.status(500).json({ message: "เกิดข้อผิดพลาด", error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "ไม่พบผู้ใช้ในระบบ" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "รหัสผ่านไม่ถูกต้อง" });
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWTSECRETKEY,
      { expiresIn: "1d" }
    );
    res.json({
      message: "เข้าสู่ระบบสำเร็จ",
      token,
      user: { id: user._id, username: user.username },
    });
  } catch (err) {
    res.status(500).json({
      message: "เกิดข้อผิดพลาด",
      error: err.message,
    });
  }
});

server.listen(PORT, () => {
  console.log("Server is running on port", PORT);
});
