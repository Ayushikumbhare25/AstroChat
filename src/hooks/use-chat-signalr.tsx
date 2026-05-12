// import { useEffect, useState, useCallback } from "react";
// import * as SignalR from "@microsoft/signalr";
// import { initializeSignalR, getSignalRConnection } from "@/api/signalr";
// import { joinChatRoom, leaveChatRoom } from "@/api/chat";

// interface Message {
//   id: string;
//   chatId?: string;
//   content: string;
//   senderId: string;
//   senderName?: string;
//   senderRole: string;
//   messageType?: string;
//   isRead?: boolean;
//   isAiGenerated?: boolean;
//   createdAt: string;
// }

// export const useChatSignalR = (chatId: string) => {
//   const [isConnected, setIsConnected] = useState(false);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [isTyping, setIsTyping] = useState(false);
//   const [typingUser, setTypingUser] = useState<string | null>(null);

//   // Initialize SignalR and join chat room
//   useEffect(() => {
//     if (!chatId) return;

//     let connection: SignalR.HubConnection | null = null;

//     const handleReceiveMessage = (message: any) => {
//       const normalizedMessage: Message = {
//         id: String(message.id || message.Id || message._id || ""),
//         chatId: String(message.chatId || message.ChatId || ""),
//         content: message.content ?? message.Content ?? "",
//         senderId: String(message.senderId || message.SenderId || ""),
//         senderName: message.senderName || message.SenderName || "",
//         senderRole: message.senderRole || message.SenderRole || "",
//         messageType: message.messageType || message.MessageType || "",
//         isRead: message.isRead ?? message.IsRead ?? false,
//         isAiGenerated: message.isAiGenerated ?? message.IsAiGenerated ?? false,
//         createdAt: message.createdAt || message.CreatedAt || ""
//       };

//       console.log("🔥 Received message via SignalR:", normalizedMessage);
//       setMessages(prev => {
//         const exists = prev.some(m => m.id === normalizedMessage.id);
//         if (exists) return prev;
//         return [...prev, normalizedMessage];
//       });
//     };

//     const handleUserTyping = (data: { userId: string; username: string; isTyping: boolean }) => {
//       setIsTyping(data.isTyping);
//       setTypingUser(data.isTyping ? data.username : null);
//     };

//     const handleError = (error: string) => {
//       console.error("Chat error:", error);
//     };

//     const setupChat = async () => {
//       try {
//         const conn = await initializeSignalR();
//         if (!conn) {
//           console.error("Failed to initialize SignalR for chat");
//           return;
//         }

//         connection = conn;
//         setIsConnected(connection.state === SignalR.HubConnectionState.Connected);

//         connection.onreconnecting((err) => {
//           console.warn("SignalR reconnecting:", err);
//           setIsConnected(false);
//         });

//         connection.onreconnected(() => {
//           console.log("SignalR reconnected");
//           setIsConnected(true);
//         });

//         connection.onclose(() => {
//           console.warn("SignalR connection closed");
//           setIsConnected(false);
//         });

//         // Join the chat room
//         await joinChatRoom(chatId);

//         connection.on("ReceiveMessage", handleReceiveMessage);
//         connection.on("UserTyping", handleUserTyping);
//         connection.on("Error", handleError);
//         connection.on("AstrologerDisconnected", (data) => {
//   console.log("Astrologer disconnected:", data);

//   setMessages(prev => [
//     ...prev,
//     {
//       id: crypto.randomUUID(),
//       content:
//         "Your astrologer went offline. Finding another astrologer...",
//       senderId: "system",
//       senderRole: "System",
//       createdAt: new Date().toISOString(),
//     },
//   ]);
// });
//       } catch (error) {
//         console.error("Failed to setup chat SignalR:", error);
//       }
//     };

//     setupChat();

//     return () => {
//       if (connection) {
//         connection.off("ReceiveMessage", handleReceiveMessage);
//         connection.off("UserTyping", handleUserTyping);
//         connection.off("Error", handleError);
//       }
//       leaveChatRoom(chatId).catch(err => console.error("Failed to leave chat room:", err));
//     };
//   }, [chatId]);

//   // Send typing indicator
//   const startTyping = useCallback(async () => {
//     const connection = getSignalRConnection();
//     if (connection && chatId) {
//       try {
//         await connection.invoke("StartTyping", chatId);
//       } catch (error) {
//         console.error("Failed to send typing indicator:", error);
//       }
//     }
//   }, [chatId]);

//   const stopTyping = useCallback(async () => {
//     const connection = getSignalRConnection();
//     if (connection && chatId) {
//       try {
//         await connection.invoke("StopTyping", chatId);
//       } catch (error) {
//         console.error("Failed to stop typing indicator:", error);
//       }
//     }
//   }, [chatId]);

//   return {
//     isConnected,
//     messages,
//     setMessages,
//     isTyping,
//     typingUser,
//     startTyping,
//     stopTyping,
//   };
// };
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
  const [handoverMessage, setHandoverMessage] = useState<string | null>(null);
  const [waitingForAstrologer, setWaitingForAstrologer] = useState(false);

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
        isAiGenerated:
          message.isAiGenerated ?? message.IsAiGenerated ?? false,
        createdAt:
          message.createdAt || message.CreatedAt || new Date().toISOString(),
      };

      console.log(
        "🔥 Received message via SignalR:",
        normalizedMessage
      );

      setMessages((prev) => {
        const exists = prev.some(
          (m) => m.id === normalizedMessage.id
        );

        if (exists) return prev;

        return [...prev, normalizedMessage];
      });
    };

    const handleUserTyping = (data: {
      userId: string;
      username: string;
      isTyping: boolean;
    }) => {
      setIsTyping(data.isTyping);
      setTypingUser(
        data.isTyping ? data.username : null
      );
    };

    const handleError = (error: string) => {
      console.error("Chat error:", error);
    };

    const setupChat = async () => {
      try {
        const conn = await initializeSignalR();

        if (!conn) {
          console.error(
            "Failed to initialize SignalR for chat"
          );
          return;
        }

        connection = conn;

        setIsConnected(
          connection.state ===
            SignalR.HubConnectionState.Connected
        );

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

        // Join chat room
        await joinChatRoom(chatId);

        // Existing listeners
        connection.on(
          "ReceiveMessage",
          handleReceiveMessage
        );

        connection.on(
          "UserTyping",
          handleUserTyping
        );

        connection.on("Error", handleError);

        // ====================================================
        // NEW HANDOVER / OFFLINE FEATURES
        // ====================================================

        connection.on(
          "AstrologerDisconnected",
          (data) => {
            console.log(
              "🔴 [HANDOVER_DEBUG] AstrologerDisconnected event received:",
              data
            );
            setWaitingForAstrologer(true);
            setHandoverMessage("Finding another astrologer...");

            setMessages((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                content:
                  "Your astrologer went offline. Finding another astrologer...",
                senderId: "system",
                senderRole: "System",
                messageType: "Handover",
                createdAt:
                  new Date().toISOString(),
              },
            ]);
          }
        );

        connection.on(
          "NoAstrologerAvailable",
          (data) => {
            console.log(
              "⏳ [HANDOVER_DEBUG] NoAstrologerAvailable event received:",
              data
            );
            setWaitingForAstrologer(true);
            setHandoverMessage("All astrologers are busy. Please wait...");

            setMessages((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                content:
                  "All astrologers are busy. Please wait...",
                senderId: "system",
                senderRole: "System",
                messageType: "Handover",
                createdAt:
                  new Date().toISOString(),
              },
            ]);
          }
        );

        connection.on(
          "AstrologerHandoverCompleted",
          (data) => {
            console.log(
              "✅ [HANDOVER_DEBUG] AstrologerHandoverCompleted event received:",
              data
            );
            console.log(
              "✅ [HANDOVER_DEBUG] New astrologer details:",
              {
                name: data?.newAstrologerName,
                id: data?.newAstrologerId,
                specialization: data?.newAstrologerSpecialization,
                summary: data?.aiSummary?.substring(0, 100) + "..."
              }
            );
            setWaitingForAstrologer(false);
            const joinText = data?.newAstrologerName
              ? `${data.newAstrologerName} joined the chat`
              : "A new astrologer joined the chat";
            setHandoverMessage(joinText);

            setMessages((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                content: joinText,
                senderId: "system",
                senderRole: "System",
                messageType: "Handover",
                createdAt:
                  new Date().toISOString(),
              },
            ]);

            window.setTimeout(() => {
              setHandoverMessage(null);
            }, 5000);
          }
        );

        connection.on(
          "HandoverSummaryReceived",
          (data) => {
            console.log(
              "📋 [HANDOVER_DEBUG] HandoverSummaryReceived event received:",
              {
                chatId: data?.chatId,
                userId: data?.userId,
                userName: data?.userName,
                currentAstrologerId: data?.currentAstrologerId,
                aiSummaryLength: data?.aiSummary?.length || 0,
                recentMessagesCount: data?.recentMessages?.length || 0
              }
            );

            if (data?.recentMessages && Array.isArray(data.recentMessages)) {
              setMessages((prev) => {
                const existingIds = new Set(prev.map((m) => m.id));
                const merged = [
                  ...prev,
                  ...data.recentMessages.filter(
                    (msg: any) => !existingIds.has(String(msg.id || msg.Id || msg._id || ""))
                  ),
                ];
                return merged;
              });
            }
          }
        );
      } catch (error) {
        console.error(
          "Failed to setup chat SignalR:",
          error
        );
      }
    };

    setupChat();

    return () => {
      if (connection) {
        connection.off(
          "ReceiveMessage",
          handleReceiveMessage
        );

        connection.off(
          "UserTyping",
          handleUserTyping
        );

        connection.off("Error", handleError);

        connection.off(
          "AstrologerDisconnected"
        );

        connection.off(
          "NoAstrologerAvailable"
        );

        connection.off(
          "AstrologerHandoverCompleted"
        );

        connection.off(
          "HandoverSummaryReceived"
        );
      }

      leaveChatRoom(chatId).catch((err) =>
        console.error(
          "Failed to leave chat room:",
          err
        )
      );
    };
  }, [chatId]);

  // ====================================================
  // Typing indicators
  // ====================================================

  const startTyping = useCallback(async () => {
    const connection = getSignalRConnection();

    if (connection && chatId) {
      try {
        await connection.invoke(
          "StartTyping",
          chatId
        );
      } catch (error) {
        console.error(
          "Failed to send typing indicator:",
          error
        );
      }
    }
  }, [chatId]);

  const stopTyping = useCallback(async () => {
    const connection = getSignalRConnection();

    if (connection && chatId) {
      try {
        await connection.invoke(
          "StopTyping",
          chatId
        );
      } catch (error) {
        console.error(
          "Failed to stop typing indicator:",
          error
        );
      }
    }
  }, [chatId]);

  return {
    isConnected,
    messages,
    setMessages,
    isTyping,
    typingUser,
    handoverMessage,
    waitingForAstrologer,
    startTyping,
    stopTyping,
  };
};