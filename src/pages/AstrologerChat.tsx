// import { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import API from "@/api/axios";

// const ChatPage = () => {
//   const { id } = useParams(); // chatId
//   const [messages, setMessages] = useState<any[]>([]);
//   const [text, setText] = useState("");

//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "{}");

//   const fetchChat = async () => {
//     try {
//       const res = await API.get(`/chat/${id}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       setMessages(res.data.messages || []);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   useEffect(() => {
//     fetchChat();
//     const interval = setInterval(fetchChat, 2000);
//     return () => clearInterval(interval);
//   }, [id]);

//   const sendMessage = async () => {
//     if (!text.trim()) return;

//     try {
//       const res = await API.post(
//         "/chat/send",
//         {
//           chatId: id,
//           content: text,
//           senderId: user.id,
//           senderRole: user.role,
//         },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setMessages((prev) => [...prev, res.data]);
//       setText("");
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   return (
//     <div className="p-4">
//       <h2 className="font-bold mb-4">Chat</h2>

//       <div className="h-96 overflow-y-auto border p-3 space-y-2">
//         {messages.map((m) => (
//           <div
//             key={m.id}
//             className={`p-2 rounded ${
//               m.senderId === user.id
//                 ? "bg-blue-500 text-white ml-auto"
//                 : "bg-gray-200"
//             }`}
//           >
//             {m.content}
//           </div>
//         ))}
//       </div>

//       <div className="flex gap-2 mt-3">
//         <input
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           className="border p-2 flex-1"
//         />
//         <button onClick={sendMessage}>Send</button>
//       </div>
//     </div>
//   );
// };

// export default ChatPage;
// import { useEffect, useState } from "react";
// import { useParams } from "react-router-dom";
// import API from "@/api/axios";

// const AstrologerChat = () => {
//   const { id } = useParams();
//   const chatId = id || "";

//   const [messages, setMessages] = useState<any[]>([]);
//   const [text, setText] = useState("");

//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "{}") || {};

//   const fetchChat = async () => {
//     try {
//       if (!chatId) return;

//       const res = await API.get(`/chat/${chatId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       setMessages(res.data.messages || []);
//     } catch (err) {
//       console.log("FETCH ERROR:", err);
//     }
//   };
//   console.log(user);
//   console.log(chatId);

//   useEffect(() => {
//     fetchChat();
//     const interval = setInterval(fetchChat, 2000);
//     return () => clearInterval(interval);
//   }, [chatId]);

//   const sendMessage = async () => {
//     if (!text.trim() || !chatId) return;

//     try {
//       const res = await API.post(
//         "/chat/send", //FIXED
//         {
//           chatId: chatId,
//           content: text,
//           senderId: user?.id,
//           senderRole: user?.role || "User",
//         },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setMessages((prev) => [...prev, res.data]);
//       setText("");
//     } catch (err) {
//       console.log("SEND ERROR:", err);
//     }
//   };

//   return (
//     <div className="p-4">
//       <h2 className="font-bold mb-4">Chat</h2>

//       <div className="h-96 overflow-y-auto border p-3 space-y-2">
//         {messages.map((m) => (
//           <div
//             key={m.id}
//             className={`p-2 rounded ${
//               m.senderId === user?.id
//                 ? "bg-blue-500 text-white ml-auto"
//                 : "bg-gray-200"
//             }`}
//           >
//             {m.content}
//           </div>
//         ))}
//       </div>

//       <div className="flex gap-2 mt-3">
//         <input
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           className="border p-2 flex-1"
//         />
//         <button onClick={sendMessage}>Send</button>
//       </div>
//     </div>
//   );
// };

// export default AstrologerChat;
// src/pages/AstrologerChat.tsx
import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "@/api/axios";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Send, MessageCircle } from "lucide-react";
import { useChatSignalR } from "@/hooks/use-chat-signalr";
import { sendMessageRealtime } from "@/api/chat";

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

const AstrologerChat = () => {
  const { id } = useParams();
  const chatId = id || "";

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [chatInfo, setChatInfo] = useState<any>(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}") || {};
  const currentUserId = String(
    user?.Id ||
      user?.id ||
      user?._id ||
      user?.userId ||
      user?.UserId ||
      user?.ID ||
      "",
  );
  const currentUserRole = String(user?.Role || user?.role || user?.ROLE || "");

  // Use SignalR for real-time chat
  const {
    isConnected,
    messages,
    setMessages,
    isTyping,
    typingUser,
    startTyping,
    stopTyping,
  } = useChatSignalR(chatId);

  const normalizeMessage = (message: any): Message => ({
    id: String(message.id || message.Id || message._id || ""),
    chatId: String(message.chatId || message.ChatId || ""),
    content: message.content ?? message.Content ?? "",
    senderId: String(message.senderId || message.SenderId || ""),
    senderName: message.senderName || message.SenderName || "",
    senderRole: message.senderRole || message.SenderRole || "",
    messageType: message.messageType || message.MessageType || "",
    isRead: message.isRead ?? message.IsRead ?? false,
    isAiGenerated: message.isAiGenerated ?? message.IsAiGenerated ?? false,
    createdAt: message.createdAt || message.CreatedAt || "",
  } as Message);

  const fetchChat = async () => {
    try {
      if (!chatId) return;
      const res = await API.get(`/chat/${chatId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChatInfo(res.data);
      setMessages(
        (res.data.messages || []).map((msg: any) => normalizeMessage(msg)),
      );
    } catch (err) {
      console.log("FETCH ERROR:", err);
    }
  };

  useEffect(() => {
    if (!chatId) return;
    fetchChat();
  }, [chatId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !chatId) return;
    setSending(true);

    try {
      // Send via SignalR for real-time delivery
      await sendMessageRealtime(chatId, text);
      setText("");

      // Stop typing indicator
      stopTyping();
    } catch (err) {
      console.log("SEND ERROR:", err);
      // Fallback to REST API if SignalR fails
      try {
        const res = await API.post(
          "/chat/send",
          {
            chatId,
            content: text,
            senderId: currentUserId,
            senderRole: currentUserRole || "User",
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setMessages((prev) => [...prev, normalizeMessage(res.data)]);
        setText("");
      } catch (fallbackErr) {
        console.log("FALLBACK SEND ERROR:", fallbackErr);
      }
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (value: string) => {
    setText(value);

    // Handle typing indicators
    if (value.trim() && !isTyping) {
      startTyping();
    } else if (!value.trim() && isTyping) {
      stopTyping();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // const isMine = (m: Message) =>
  //   String(m.senderId) === currentUserId;
  const isMine = (m: Message) =>
    String(m.senderId) === currentUserId;

  const formatTime = (iso?: string) => {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="pt-20 pb-4 px-4 flex-1 flex flex-col">
        <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
            <Link to="/astrologers">
              <Button size="icon" variant="ghost" className="h-9 w-9">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <Avatar className="h-11 w-11 border-2 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                <MessageCircle className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div>
                  <h2 className="font-semibold text-foreground truncate">
                    Live Chat
                  </h2>
                  {/* <p className="text-sm text-muted-foreground truncate">
                    Chat with {user?.role === "Astrologer" ? chatInfo?.userName : chatInfo?.astrologerName || "Know about your future"}
                  </p> */}
                  <p className="text-sm text-muted-foreground truncate">
                     Know more about your future
                  </p>
                  {/* <p className="text-sm text-muted-foreground truncate">
                    Chat with{" "}
                    {user?.role === "Astrologer"
                      ? chatInfo?.UserName || "User"
                      : chatInfo?.astrologerName || "Astrologer"}
                  </p> */}
                </div>
                <Badge
                  variant={isConnected ? "default" : "destructive"}
                  className="text-xs font-normal"
                >
                  {isConnected ? "Connected" : "Disconnected"}
                </Badge>
              </div>
              {isTyping && typingUser && (
                <p className="text-xs text-muted-foreground">
                  {typingUser} is typing...
                </p>
              )}
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/30 min-h-[55vh]"
          >
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-12">
                <MessageCircle className="h-10 w-10 mb-3 opacity-40" />
                <p className="text-sm">No messages yet</p>
                <p className="text-xs mt-1">
                  Send a message to start the conversation
                </p>
              </div>
            ) : (
              messages.map((m, idx) => {
                const mine = isMine(m);
                return (
                  <div
                    key={m.id || idx}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        mine
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-card text-foreground rounded-bl-sm border border-border"
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap break-words">
                        {m.content}
                      </p>
                      {m.createdAt && (
                        <div
                          className={`text-[10px] mt-1 ${
                            mine
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}
                        >
                          {formatTime(m.createdAt)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-border bg-card flex items-center gap-2"
          >
            <Input
              placeholder="Type your message..."
              value={text}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!isConnected || sending}
            />
            <Button
              type="submit"
              size="icon"
              disabled={sending || !text.trim() || !isConnected}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AstrologerChat;
