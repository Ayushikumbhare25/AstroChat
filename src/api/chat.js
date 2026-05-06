import API from "./axios";
import { initializeSignalR, getSignalRConnection } from "./signalr";

export const fetchAstrologerChats = async (astrologerId) => {
  const token = localStorage.getItem("token");
  const res = await API.get(`/chat/astrologer/${astrologerId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const getChatById = async (chatId) => {
  const token = localStorage.getItem("token");
  const res = await API.get(`/chat/${chatId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

// Real-time message sending via SignalR
export const sendMessageRealtime = async (chatId, content) => {
  const connection = await initializeSignalR();
  if (!connection) {
    throw new Error("SignalR connection not available");
  }

  try {
    await connection.invoke("SendMessage", {
      ChatId: chatId,
      Content: content,
      MessageType: "Text"
    });
    console.log("Message sent via SignalR");
  } catch (error) {
    console.error("Failed to send message via SignalR:", error);
    throw error;
  }
};

// Join a chat room
export const joinChatRoom = async (chatId) => {
  const connection = await initializeSignalR();
  if (!connection) {
    throw new Error("SignalR connection not available");
  }

  try {
    await connection.invoke("JoinChat", chatId);
    console.log(`Joined chat room: ${chatId}`);
  } catch (error) {
    console.error("Failed to join chat room:", error);
    throw error;
  }
};

// Leave a chat room
export const leaveChatRoom = async (chatId) => {
  const connection = await initializeSignalR();
  if (!connection) return;

  try {
    await connection.invoke("LeaveChat", chatId);
    console.log(`Left chat room: ${chatId}`);
  } catch (error) {
    console.error("Failed to leave chat room:", error);
  }
};

// Legacy REST API fallback
export const sendMessage = async (chatId, content) => {
  const token = localStorage.getItem("token");
  const res = await API.post(
    "/chat/send",
    { chatId, content },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};
