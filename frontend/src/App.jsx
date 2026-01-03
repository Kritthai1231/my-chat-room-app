import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import axios from "axios";
import Auth from "./Auth.jsx";
const socket = io.connect("http://localhost:5000");
function App() {
  const [username, setUsername] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [showChat, setShowChat] = useState(false);

  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const messagesEndRef = useRef(null);
  const [authData, setAuthData] = useState({
    token: localStorage.getItem("token"),
    username: localStorage.getItem("username"),
  });
  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessageList((list) => [...list, data]);
    });

    return () => socket.off("receive_message");
  }, []);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageList]);
  const handleLogout = () => {
    localStorage.clear();
    setAuthData({ token: null, username: null });
    window.location.reload();
  };

  if (!authData.token) {
    return <Auth setAuthData={setAuthData} />;
  }
  const sendMessage = async () => {
    console.log("HELO");
    if (currentMessage !== "") {
      const messageData = {
        room: roomCode,
        author: username,
        message: currentMessage,
        time:
          new Date(Date.now()).getHours() +
          ":" +
          new Date(Date.now()).getMinutes() +
          ":" +
          new Date(Date.now()).getDate() +
          "-" +
          (new Date(Date.now()).getMonth() + 1) +
          "-" +
          new Date(Date.now()).getFullYear(),
      };
      await socket.emit("send_message", messageData);

      setMessageList((list) => [...list, messageData]);
      setCurrentMessage("");
    }
  };
  const joinRoom = async () => {
    setUsername(authData.username);
    if (username !== "" && roomCode !== "") {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/rooms/${roomCode}`
        );

        if (response.data) {
          const msgResponse = await axios.get(
            `http://localhost:5000/api/messages/${roomCode}`
          );
          setMessageList(msgResponse.data);

          socket.emit("join_room", roomCode);
          setShowChat(true);
        }
      } catch {
        alert("ไม่พบรหัสห้องนี้!");
      }
    }
  };

  const createRoom = async () => {
    try {
      const response = await axios.post("http://localhost:5000/api/rooms");
      if (response.data) {
        alert(
          `สร้างห้องสำเร็จ! รหัสห้องของคุณคือ: ${response.data.data.roomCode}`
        );
        console.log(response);
        setUsername(authData.username);
        setRoomCode(response.data.data.roomCode);
        socket.emit("join_room", roomCode);
        setShowChat(true);
      }
    } catch {
      alert("เกิดข้อผิดพลาดในการสร้างห้อง!");
    }
  };

  const handleExitRoom = () => {
    if (window.confirm("คุณแน่ใจหรือว่าต้องการออกจากห้องแชท?")) {
      alert("ออกจากห้องแชทเรียบร้อยแล้ว");

      window.location.reload();
    } else {
      alert("ยกเลิกการออกจากห้องแชท");
    }
  };

  return (
    <div className="bg-gray-200 h-full font-sans">
      <nav className=" w-200 bg-blue-400 h-12 flex justify-between items-center px-4 mb-4  ">
        <h1 className=" font-bold text-lg">สวัสดีคุณ: {authData.username}</h1>
        <button
          className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
          onClick={handleLogout}
        >
          Logout
        </button>
      </nav>
      {!showChat ? (
        <div className="flex flex-col items-center justify-center gap-2">
          <h3 className="text-xl font-bold">Chat APP</h3>
          <div className=" flex gap-2">
            <input
              className="rounded-md bg-slate-100 text-black p-2 mb-4"
              type="text"
              placeholder="รหัสห้อง..."
              onChange={(e) => setRoomCode(e.target.value)}
            />

            <button
              className="flex items-center justify-center bg-blue-300  rounded-md w-30 h-10 p-3 hover:bg-blue-400 "
              onClick={joinRoom}
            >
              เข้าห้องแชท
            </button>
          </div>
          <button
            className="flex items-center justify-center bg-blue-600  rounded-md w-30 h-10 p-3 hover:bg-blue-700"
            onClick={createRoom}
          >
            สร้างห้อง
          </button>
        </div>
      ) : (
        <div className="chat-window  flex flex-col items-center gap-2 p-4">
          {/* Component ของห้องแชท */}

          <h1>
            ห้อง: {roomCode} (ผู้ใช้:{authData.username})
          </h1>
          <div className="chat-body w-full max-w-2xl mx-auto p-4 space-y-4">
            {messageList.map((msgContent, index) => {
              const isOwnMessage = username === msgContent.author;
              return (
                <div
                  key={index}
                  className={`flex ${
                    isOwnMessage ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs p-3 rounded-lg ${
                      isOwnMessage
                        ? "bg-blue-500 text-white"
                        : "bg-gray-300 text-black"
                    }`}
                  >
                    <p>{msgContent.message}</p>
                    <div className="text-xs mt-1 opacity-75">
                      {msgContent.time} - {msgContent.author}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex gap-2 ">
            <input
              className="rounded-md bg-slate-100 text-black p-2 mb-4"
              type="text"
              value={currentMessage}
              placeholder="พิมพ์ข้อความ"
              onChange={(event) => setCurrentMessage(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && sendMessage()}
            />
            <button
              className="bg-green-500 text-white w-20 h-10 rounded-md hover:bg-green-600"
              onClick={sendMessage}
            >
              ส่ง
            </button>
          </div>

          <button
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600"
            onClick={handleExitRoom}
          >
            ออกจากห้อง
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
