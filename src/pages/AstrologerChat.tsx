// import { useEffect, useRef, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import API from "@/api/axios";
// import Navbar from "@/components/Navbar";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import { Badge } from "@/components/ui/badge";
// import { ArrowLeft, Send, MessageCircle } from "lucide-react";
// import { useChatSignalR } from "@/hooks/use-chat-signalr";
// import { sendMessageRealtime } from "@/api/chat";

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

// const AstrologerChat = () => {
//   const { id } = useParams();
//   const chatId = id || "";

//   const [text, setText] = useState("");
//   const [sending, setSending] = useState(false);
//   const scrollRef = useRef<HTMLDivElement>(null);
//   const [chatInfo, setChatInfo] = useState<any>(null);

//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "{}") || {};
//   const currentUserId = String(
//     user?.Id ||
//       user?.id ||
//       user?._id ||
//       user?.userId ||
//       user?.UserId ||
//       user?.ID ||
//       "",
//   );
//   const currentUserRole = String(user?.Role || user?.role || user?.ROLE || "");

//   // Use SignalR for real-time chat
//   const {
//     isConnected,
//     messages,
//     setMessages,
//     isTyping,
//     typingUser,
//     startTyping,
//     stopTyping,
//   } = useChatSignalR(chatId);

//   const normalizeMessage = (message: any): Message => ({
//     id: String(message.id || message.Id || message._id || ""),
//     chatId: String(message.chatId || message.ChatId || ""),
//     content: message.content ?? message.Content ?? "",
//     senderId: String(message.senderId || message.SenderId || ""),
//     senderName: message.senderName || message.SenderName || "",
//     senderRole: message.senderRole || message.SenderRole || "",
//     messageType: message.messageType || message.MessageType || "",
//     isRead: message.isRead ?? message.IsRead ?? false,
//     isAiGenerated: message.isAiGenerated ?? message.IsAiGenerated ?? false,
//     createdAt: message.createdAt || message.CreatedAt || "",
//   } as Message);

//   const fetchChat = async () => {
//     try {
//       if (!chatId) return;
//       const res = await API.get(`/chat/${chatId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setChatInfo(res.data);
//       setMessages(
//         (res.data.messages || []).map((msg: any) => normalizeMessage(msg)),
//       );
//     } catch (err) {
//       console.log("FETCH ERROR:", err);
//     }
//   };

//   useEffect(() => {
//     if (!chatId) return;
//     fetchChat();
//   }, [chatId]);

//   useEffect(() => {
//     scrollRef.current?.scrollTo({
//       top: scrollRef.current.scrollHeight,
//       behavior: "smooth",
//     });
//   }, [messages]);

//   const sendMessage = async () => {
//     if (!text.trim() || !chatId) return;
//     setSending(true);

//     try {
//       // Send via SignalR for real-time delivery
//       await sendMessageRealtime(chatId, text);
//       setText("");

//       // Stop typing indicator
//       stopTyping();
//     } catch (err) {
//       console.log("SEND ERROR:", err);
//       // Fallback to REST API if SignalR fails
//       try {
//         const res = await API.post(
//           "/chat/send",
//           {
//             chatId,
//             content: text,
//             senderId: currentUserId,
//             senderRole: currentUserRole || "User",
//           },
//           { headers: { Authorization: `Bearer ${token}` } },
//         );
//         setMessages((prev) => [...prev, normalizeMessage(res.data)]);
//         setText("");
//       } catch (fallbackErr) {
//         console.log("FALLBACK SEND ERROR:", fallbackErr);
//       }
//     } finally {
//       setSending(false);
//     }
//   };

//   const handleInputChange = (value: string) => {
//     setText(value);

//     // Handle typing indicators
//     if (value.trim() && !isTyping) {
//       startTyping();
//     } else if (!value.trim() && isTyping) {
//       stopTyping();
//     }
//   };

//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   };

//   // const isMine = (m: Message) =>
//   //   String(m.senderId) === currentUserId;
//   const isMine = (m: Message) =>
//     String(m.senderId) === currentUserId;

//   const formatTime = (iso?: string) => {
//     if (!iso) return "";
//     return new Date(iso).toLocaleTimeString([], {
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   };

//   return (
//     <div className="min-h-screen bg-background flex flex-col">
//       <Navbar />
//       <div className="pt-20 pb-4 px-4 flex-1 flex flex-col">
//         <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
//           {/* Header */}
//           <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
//             <Link to="/astrologers">
//               <Button size="icon" variant="ghost" className="h-9 w-9">
//                 <ArrowLeft className="h-4 w-4" />
//               </Button>
//             </Link>
//             <Avatar className="h-11 w-11 border-2 border-primary/20">
//               <AvatarFallback className="bg-primary/10 text-primary font-semibold">
//                 <MessageCircle className="h-5 w-5" />
//               </AvatarFallback>
//             </Avatar>
//             <div className="flex-1 min-w-0">
//               <div className="flex items-center gap-2">
//                 <div>
//                   <h2 className="font-semibold text-foreground truncate">
//                     Live Chat
//                   </h2>
//                   {/* <p className="text-sm text-muted-foreground truncate">
//                     Chat with {user?.role === "Astrologer" ? chatInfo?.userName : chatInfo?.astrologerName || "Know about your future"}
//                   </p> */}
//                   <p className="text-sm text-muted-foreground truncate">
//                      Know more about your future
//                   </p>
//                   {/* <p className="text-sm text-muted-foreground truncate">
//                     Chat with{" "}
//                     {user?.role === "Astrologer"
//                       ? chatInfo?.UserName || "User"
//                       : chatInfo?.astrologerName || "Astrologer"}
//                   </p> */}
//                 </div>
//                 <Badge
//                   variant={isConnected ? "default" : "destructive"}
//                   className="text-xs font-normal"
//                 >
//                   {isConnected ? "Connected" : "Disconnected"}
//                 </Badge>
//               </div>
//               {isTyping && typingUser && (
//                 <p className="text-xs text-muted-foreground">
//                   {typingUser} is typing...
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Messages */}
//           <div
//             ref={scrollRef}
//             className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/30 min-h-[55vh]"
//           >
//             {messages.length === 0 ? (
//               <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-12">
//                 <MessageCircle className="h-10 w-10 mb-3 opacity-40" />
//                 <p className="text-sm">No messages yet</p>
//                 <p className="text-xs mt-1">
//                   Send a message to start the conversation
//                 </p>
//               </div>
//             ) : (
//               messages.map((m, idx) => {
//                 const mine = isMine(m);
//                 return (
//                   <div
//                     key={m.id || idx}
//                     className={`flex ${mine ? "justify-end" : "justify-start"}`}
//                   >
//                     <div
//                       className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
//                         mine
//                           ? "bg-primary text-primary-foreground rounded-br-sm"
//                           : "bg-card text-foreground rounded-bl-sm border border-border"
//                       }`}
//                     >
//                       <p className="leading-relaxed whitespace-pre-wrap break-words">
//                         {m.content}
//                       </p>
//                       {m.createdAt && (
//                         <div
//                           className={`text-[10px] mt-1 ${
//                             mine
//                               ? "text-primary-foreground/70"
//                               : "text-muted-foreground"
//                           }`}
//                         >
//                           {formatTime(m.createdAt)}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })
//             )}
//           </div>

//           {/* Input */}
//           <form
//             onSubmit={(e) => {
//               e.preventDefault();
//               sendMessage();
//             }}
//             className="p-3 border-t border-border bg-card flex items-center gap-2"
//           >
//             <Input
//               placeholder="Type your message..."
//               value={text}
//               onChange={(e) => handleInputChange(e.target.value)}
//               onKeyPress={handleKeyPress}
//               disabled={!isConnected || sending}
//             />
//             <Button
//               type="submit"
//               size="icon"
//               disabled={sending || !text.trim() || !isConnected}
//             >
//               <Send className="h-4 w-4" />
//             </Button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AstrologerChat;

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

  const [handoverNotice, setHandoverNotice] =
    useState<string | null>(null);

  const [isWaitingForAstrologer, setIsWaitingForAstrologer] =
    useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const [chatInfo, setChatInfo] = useState<any>(null);

  const token = localStorage.getItem("token");

  const user =
    JSON.parse(localStorage.getItem("user") || "{}") || {};

  const currentUserId = String(
    user?.Id ||
      user?.id ||
      user?._id ||
      user?.userId ||
      user?.UserId ||
      user?.ID ||
      ""
  );

  const currentUserRole = String(
    user?.Role ||
      user?.role ||
      user?.ROLE ||
      ""
  );

  // ====================================================
  // SIGNALR
  // ====================================================

  const {
    isConnected,
    messages,
    setMessages,
    isTyping,
    typingUser,
    handoverMessage,
    waitingForAstrologer,
    startTyping,
    stopTyping,
  } = useChatSignalR(chatId);

  // ====================================================
  // NORMALIZE MESSAGE
  // ====================================================

  const normalizeMessage = (
    message: any
  ): Message => ({
    id: String(
      message.id ||
        message.Id ||
        message._id ||
        ""
    ),

    chatId: String(
      message.chatId ||
        message.ChatId ||
        ""
    ),

    content:
      message.content ??
      message.Content ??
      "",

    senderId: String(
      message.senderId ||
        message.SenderId ||
        ""
    ),

    senderName:
      message.senderName ||
      message.SenderName ||
      "",

    senderRole:
      message.senderRole ||
      message.SenderRole ||
      "",

    messageType:
      message.messageType ||
      message.MessageType ||
      "",

    isRead:
      message.isRead ??
      message.IsRead ??
      false,

    isAiGenerated:
      message.isAiGenerated ??
      message.IsAiGenerated ??
      false,

    createdAt:
      message.createdAt ||
      message.CreatedAt ||
      "",
  });

  // ====================================================
  // FETCH CHAT
  // ====================================================

  const fetchChat = async () => {
    try {
      if (!chatId) return;

      const res = await API.get(
        `/chat/${chatId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setChatInfo(res.data);

      setMessages(
        (res.data.messages || []).map(
          (msg: any) =>
            normalizeMessage(msg)
        )
      );
    } catch (err) {
      console.log("FETCH ERROR:", err);
    }
  };

  useEffect(() => {
    if (!chatId) return;

    fetchChat();
  }, [chatId]);

  // ====================================================
  // AUTO SCROLL
  // ====================================================

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top:
        scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  // ====================================================
  // WATCH SYSTEM EVENTS
  // ====================================================

  useEffect(() => {
    const lastMessage =
      messages[messages.length - 1];

    if (!lastMessage) return;

    // Astrologer disconnected
    if (
      lastMessage.content.includes(
        "Finding another astrologer"
      )
    ) {
      setIsWaitingForAstrologer(true);
      setHandoverNotice(
        "Finding another astrologer..."
      );
    }

    // New astrologer joined
    if (
      lastMessage.content.includes(
        "joined the chat"
      )
    ) {
      setIsWaitingForAstrologer(false);

      setHandoverNotice(
        lastMessage.content
      );

      setTimeout(() => {
        setHandoverNotice(null);
      }, 5000);
    }
  }, [messages]);

  // ====================================================
  // SEND MESSAGE
  // ====================================================

  const sendMessage = async () => {
    if (!text.trim() || !chatId)
      return;

    setSending(true);

    try {
      await sendMessageRealtime(
        chatId,
        text
      );

      setText("");

      stopTyping();
    } catch (err) {
      console.log("SEND ERROR:", err);

      try {
        const res = await API.post(
          "/chat/send",
          {
            chatId,
            content: text,
            senderId: currentUserId,
            senderRole:
              currentUserRole ||
              "User",
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessages((prev) => [
          ...prev,
          normalizeMessage(res.data),
        ]);

        setText("");
      } catch (fallbackErr) {
        console.log(
          "FALLBACK SEND ERROR:",
          fallbackErr
        );
      }
    } finally {
      setSending(false);
    }
  };

  // ====================================================
  // TYPING
  // ====================================================

  const handleInputChange = (
    value: string
  ) => {
    setText(value);

    if (
      value.trim() &&
      !isTyping
    ) {
      startTyping();
    } else if (
      !value.trim() &&
      isTyping
    ) {
      stopTyping();
    }
  };

  const handleKeyPress = (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ====================================================
  // HELPERS
  // ====================================================

  const isMine = (m: Message) =>
    String(m.senderId) ===
    currentUserId;

  const formatTime = (
    iso?: string
  ) => {
    if (!iso) return "";

    return new Date(
      iso
    ).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ====================================================
  // UI
  // ====================================================

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <div className="pt-20 pb-4 px-4 flex-1 flex flex-col">
        <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col bg-card rounded-2xl border border-border shadow-sm overflow-hidden">

          {/* HEADER */}

          <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
            <Link to="/astrologers">
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9"
              >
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

                  <p className="text-sm text-muted-foreground truncate">
                    {user?.role ===
                    "Astrologer"
                      ? chatInfo?.userName ||
                        "User"
                      : chatInfo?.astrologerName ||
                        "Astrologer"}
                  </p>
                </div>

                <Badge
                  variant={
                    isConnected
                      ? "default"
                      : "destructive"
                  }
                  className="text-xs font-normal"
                >
                  {isConnected
                    ? "Connected"
                    : "Disconnected"}
                </Badge>
              </div>

              {isTyping &&
                typingUser && (
                  <p className="text-xs text-muted-foreground">
                    {typingUser} is typing...
                  </p>
                )}
            </div>
          </div>

          {/* WAITING BANNER */}

          {isWaitingForAstrologer && (
            <div className="bg-yellow-500 text-white text-sm px-4 py-2 text-center">
              Finding another astrologer for you...
            </div>
          )}

          {/* HANDOVER NOTICE */}

          {handoverNotice && (
            <div className="bg-green-500 text-white text-sm px-4 py-2 text-center">
              {handoverNotice}
            </div>
          )}

          {/* MESSAGES */}

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-muted/30 min-h-[55vh]"
          >
            {messages.length ===
            0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground py-12">
                <MessageCircle className="h-10 w-10 mb-3 opacity-40" />

                <p className="text-sm">
                  No messages yet
                </p>

                <p className="text-xs mt-1">
                  Send a message to start the conversation
                </p>
              </div>
            ) : (
              messages.map(
                (m, idx) => {

                  // SYSTEM MESSAGE

                  if (
                    m.senderRole ===
                      "System" ||
                    m.messageType ===
                      "System" ||
                    m.messageType ===
                      "Handover"
                  ) {
                    return (
                      <div
                        key={
                          m.id ||
                          idx
                        }
                        className="flex justify-center"
                      >
                        <div className="bg-muted text-muted-foreground text-xs px-3 py-2 rounded-full">
                          {
                            m.content
                          }
                        </div>
                      </div>
                    );
                  }

                  const mine =
                    isMine(m);

                  return (
                    <div
                      key={
                        m.id ||
                        idx
                      }
                      className={`flex ${
                        mine
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                          mine
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-card text-foreground rounded-bl-sm border border-border"
                        }`}
                      >
                        <p className="leading-relaxed whitespace-pre-wrap break-words">
                          {
                            m.content
                          }
                        </p>

                        {m.createdAt && (
                          <div
                            className={`text-[10px] mt-1 ${
                              mine
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatTime(
                              m.createdAt
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>

          {/* INPUT */}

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
              onChange={(e) =>
                handleInputChange(
                  e.target.value
                )
              }
              onKeyPress={
                handleKeyPress
              }
              disabled={
                !isConnected ||
                sending ||
                isWaitingForAstrologer
              }
            />

            <Button
              type="submit"
              size="icon"
              disabled={
                sending ||
                !text.trim() ||
                !isConnected ||
                isWaitingForAstrologer
              }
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