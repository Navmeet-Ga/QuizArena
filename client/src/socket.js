import { io } from "socket.io-client";
const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
export function createSocket() {
  return io(URL, { auth: { token: localStorage.getItem("qa_token") } });
}
