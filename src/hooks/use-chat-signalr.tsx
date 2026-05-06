import { useEffect, useState, useCallback } from "react";
import * as SignalR from "@microsoft/signalr";
import { initializeSignalR, getSignalRConnection } from "@/api/signalr";
import { joinChatRoom, leaveChatRoom } from "@/api/chat";

interface Message {
  id: string;
  chatId?: string;
  content: string;
  senderId: string;
  senderName?: string;
  senderRole: string;
  messageType?: string;
  isRead?: boolean;
  isAiGenerated?: boolean;
  createdAt: string;
}

export const useChatSignalR = (chatId: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  // Initialize SignalR and join chat room
  useEffect(() => {
    if (!chatId) return;

    let connection: SignalR.HubConnection | null = null;

    const handleReceiveMessage = (message: any) => {
      const normalizedMessage: Message = {
        id: String(message.id || message.Id || message._id || ""),
        chatId: String(message.chatId || message.ChatId || ""),
        content: message.content ?? message.Content ?? "",
        senderId: String(message.senderId || message.SenderId || ""),
        senderName: message.senderName || message.SenderName || "",
        senderRole: message.senderRole || message.SenderRole || "",
        messageType: message.messageType || message.MessageType || "",
        isRead: message.isRead ?? message.IsRead ?? false,
        isAiGenerated: message.isAiGenerated ?? message.IsAiGenerated ?? false,
        createdAt: message.createdAt || message.CreatedAt || ""
      };

      console.log("🔥 Received message via SignalR:", normalizedMessage);
      setMessages(prev => {
        const exists = prev.some(m => m.id === normalizedMessage.id);
        if (exists) return prev;
        return [...prev, normalizedMessage];
      });
    };

    const handleUserTyping = (data: { userId: string; username: string; isTyping: boolean }) => {
      setIsTyping(data.isTyping);
      setTypingUser(data.isTyping ? data.username : null);
    };

    const handleError = (error: string) => {
      console.error("Chat error:", error);
    };

    const setupChat = async () => {
      try {
        const conn = await initializeSignalR();
        if (!conn) {
          console.error("Failed to initialize SignalR for chat");
          return;
        }

        connection = conn;
        setIsConnected(connection.state === SignalR.HubConnectionState.Connected);

        connection.onreconnecting((err) => {
          console.warn("SignalR reconnecting:", err);
          setIsConnected(false);
        });

        connection.onreconnected(() => {
          console.log("SignalR reconnected");
          setIsConnected(true);
        });

        connection.onclose(() => {
          console.warn("SignalR connection closed");
          setIsConnected(false);
        });

        // Join the chat room
        await joinChatRoom(chatId);

        connection.on("ReceiveMessage", handleReceiveMessage);
        connection.on("UserTyping", handleUserTyping);
        connection.on("Error", handleError);
      } catch (error) {
        console.error("Failed to setup chat SignalR:", error);
      }
    };

    setupChat();

    return () => {
      if (connection) {
        connection.off("ReceiveMessage", handleReceiveMessage);
        connection.off("UserTyping", handleUserTyping);
        connection.off("Error", handleError);
      }
      leaveChatRoom(chatId).catch(err => console.error("Failed to leave chat room:", err));
    };
  }, [chatId]);

  // Send typing indicator
  const startTyping = useCallback(async () => {
    const connection = getSignalRConnection();
    if (connection && chatId) {
      try {
        await connection.invoke("StartTyping", chatId);
      } catch (error) {
        console.error("Failed to send typing indicator:", error);
      }
    }
  }, [chatId]);

  const stopTyping = useCallback(async () => {
    const connection = getSignalRConnection();
    if (connection && chatId) {
      try {
        await connection.invoke("StopTyping", chatId);
      } catch (error) {
        console.error("Failed to stop typing indicator:", error);
      }
    }
  }, [chatId]);

  return {
    isConnected,
    messages,
    setMessages,
    isTyping,
    typingUser,
    startTyping,
    stopTyping,
  };
};