import { useState } from "react";
import axios from "axios";
function Auth({ setAuthData }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log(email, password);
    const endpoint = isLogin ? "login" : "register";
    const payload = isLogin
      ? { email, password }
      : { username, email, password };

    try {
      const response = await axios.post(
        `http://localhost:5000/api/auth/${endpoint}`,
        payload
      );

      if (isLogin) {
        const { token, user } = response.data;
        localStorage.setItem("token", token);
        localStorage.setItem("username", user.username);
        alert("เข้าสู่ระบบสำเร็จ");
        window.location.reload();
      } else {
        alert("สมัครสมาชิกสำเร็จ");
        setIsLogin(true);
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          {isLogin ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="ชื่อผู้ใช้"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}
          <input
            type="email"
            placeholder="อีเมล"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            placeholder="รหัสผ่าน"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition duration-200"
          >
            {isLogin ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}
          </button>
        </form>
        <p
          onClick={() => setIsLogin(!isLogin)}
          className="text-center mt-4 text-blue-500 cursor-pointer hover:underline"
        >
          {isLogin ? "ยังไม่มีบัญชี? สมัครสมาชิก" : "มีบัญชีแล้ว? เข้าสู่ระบบ"}
        </p>
      </div>
    </div>
  );
}

export default Auth;
