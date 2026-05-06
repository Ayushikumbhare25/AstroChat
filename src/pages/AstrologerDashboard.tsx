// import { useEffect, useState } from "react";
// import Navbar from "@/components/Navbar";
// import { Button } from "@/components/ui/button";
// import { useNavigate } from "react-router-dom";
// import { updateStatus } from "@/api/auth";
// import API from "@/api/axios";

// const AstrologerDashboard = () => {
//   const [chats, setChats] = useState<any[]>([]);
//   const [status, setStatus] = useState("Offline");
//   const navigate = useNavigate();
//   useEffect(() => {
//   const fetchChats = async () => {
//     try {
//       const token = localStorage.getItem("token"); // ✅ define
//       const user = JSON.parse(localStorage.getItem("user") || "{}"); // ✅ define

//       const astrologerId = user.astrologerId;

//       const res = await API.get(
//         `/chat/astrologer/${astrologerId}`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       setChats(res.data);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   fetchChats();
// }, []);
//   useEffect(() => {
//     setChats([
//       { id: 1, user: "Rahul", question: "Marriage kab hoga?" },
//       { id: 2, user: "Priya", question: "Career guidance chahiye" },
//     ]);
//   }, []);

//   const toggleStatus = async () => {
//     const token = localStorage.getItem("token");

//     const newStatus = status === "Online" ? "Offline" : "Online"; // inside function

//     try {
//       await updateStatus(newStatus, token!);
//       setStatus(newStatus);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   return (
//     <div>
//       <Navbar />

//       <div className="p-6 mt-16 max-w-5xl mx-auto">
//         {/* HEADER */}
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-2xl font-bold">Astrologer Dashboard</h1>

//           <Button onClick={() => navigate("/complete-profile")}>
//             Edit Profile
//           </Button>
//           <Button onClick={toggleStatus}>{status}</Button>
//         </div>

//         {/* CHAT LIST */}
//         <div className="space-y-4">
//           {chats.map((chat) => (
//             <div
//               key={chat.id}
//               className="border p-4 rounded-lg flex justify-between items-center"
//             >
//               <div>
//                 <h3 className="font-semibold">{chat.user}</h3>
//                 <p className="text-sm text-muted-foreground">{chat.question}</p>
//               </div>

//               <Button onClick={() => navigate(`/astro-chat/${chat.id}`)}>
//                 Open Chat
//               </Button>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AstrologerDashboard;

// import { useEffect, useState } from "react";
// import Navbar from "@/components/Navbar";
// import { Button } from "@/components/ui/button";
// import { useNavigate } from "react-router-dom";
// import { updateStatus } from "@/api/auth";
// import API from "@/api/axios";

// const AstrologerDashboard = () => {
//   const [chats, setChats] = useState<any[]>([]);
//   const [status, setStatus] = useState("Offline");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchChats = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const user = JSON.parse(localStorage.getItem("user") || "{}");
//         const res = await API.get(
//           `/chat/astrologer/${user.astrologerId}`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );
//         console.log("chats",res.data);

//         setChats(res.data); // ✅ only this
//       } catch (err) {
//         console.log(err);
//       }
//     };

//     fetchChats();
//   }, []);

//   const toggleStatus = async () => {
//     const token = localStorage.getItem("token");
//     const newStatus = status === "Online" ? "Offline" : "Online";

//     try {
//       await updateStatus(newStatus, token!);
//       setStatus(newStatus);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   return (
//     <div>
//       <Navbar />

//       <div className="p-6 mt-16 max-w-5xl mx-auto">
//         {/* HEADER */}
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-2xl font-bold">Astrologer Dashboard</h1>

//           <Button onClick={() => navigate("/complete-profile")}>
//             Edit Profile
//           </Button>

//           <Button onClick={toggleStatus}>{status}</Button>
//         </div>

//         {/* CHAT LIST */}
//         <div className="space-y-4">
//           {chats.map((chat) => (
//             <div
//               key={chat.id}
//               className="border p-4 rounded-lg flex justify-between items-center"
//             >
//               <div>
//                 <h3 className="font-semibold">{chat.userName}</h3>
//                 <p className="text-sm text-muted-foreground">
//                   {chat.topic || "No topic"}
//                 </p>
//               </div>

//               <Button onClick={() => navigate(`/chat/${chat.id}`)}>
//                 Open Chat
//               </Button>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AstrologerDashboard;
// import { useEffect, useState } from "react";
// import Navbar from "@/components/Navbar";
// import { Button } from "@/components/ui/button";
// import { useNavigate } from "react-router-dom";
// import { updateStatus } from "@/api/auth";
// import API from "@/api/axios";

// const AstrologerDashboard = () => {
//   const [chats, setChats] = useState<any[]>([]);
//   const [status, setStatus] = useState("Offline");
//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchChats = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const user = JSON.parse(localStorage.getItem("user") || "{}");

//         const res = await API.get(
//           `/chat/astrologer/${user.astrologerId}`,
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         console.log("CHAT LIST:", res.data); //  debug

//         //  safe set
//         setChats(Array.isArray(res.data) ? res.data : []);
//       } catch (err) {
//         console.log(err);
//         setChats([]);
//       }
//     };

//     fetchChats();
//   }, []);

//   const toggleStatus = async () => {
//     const token = localStorage.getItem("token");
//     const newStatus = status === "Online" ? "Offline" : "Online";

//     try {
//       await updateStatus(newStatus, token!);
//       setStatus(newStatus);
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   return (
//     <div>
//       <Navbar />

//       <div className="p-6 mt-16 max-w-5xl mx-auto">
//         {/* HEADER */}
//         <div className="flex justify-between items-center mb-6">
//           <h1 className="text-2xl font-bold">Astrologer Dashboard</h1>

//           <Button onClick={() => navigate("/complete-profile")}>
//             Edit Profile
//           </Button>

//           <Button onClick={toggleStatus}>{status}</Button>
//         </div>

//         {/* CHAT LIST */}
//         <div className="space-y-4">
//           {chats.length === 0 ? (
//             <p>No chats yet</p>
//           ) : (
//             chats.map((chat) => (
//               <div
//                 key={chat?.id || Math.random()}
//                 className="border p-4 rounded-lg flex justify-between items-center"
//               >
//                 <div>
//                   <h3 className="font-semibold">
//                     {chat?.userName || "User"}
//                   </h3>

//                   <p className="text-sm text-muted-foreground">
//                     {chat?.topic || "No topic"}
//                   </p>
//                 </div>

//                 <Button
//                   onClick={() => {
//                     if (!chat?.id) {
//                       alert("Invalid chat id");
//                       return;
//                     }

//                     console.log("OPEN CHAT ID:", chat.id); //  debug

//                     navigate(`/chat/${chat.id}`); //  correct
//                   }}
//                 >
//                   Open Chat
//                 </Button>
//               </div>
//             ))
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AstrologerDashboard;
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { updateStatus } from "@/api/auth";
import { fetchAstrologerChats } from "@/api/chat";
import { updateAstrologerStatus, initializeSignalR } from "@/api/signalr";
import API from "@/api/axios";
import { astrologers } from "@/data/astrologers";

const AstrologerDashboard = () => {
  const [chats, setChats] = useState<any[]>([]);
  const [status, setStatus] = useState("Offline");
  const navigate = useNavigate();
  useEffect(() => {
    const loadChats = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        // const data = await fetchAstrologerChats(user.id); //  use helper
        const data = await fetchAstrologerChats(user.astrologerId);
        setChats(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching chats:", err);
        setChats([]);
      }
    };

    loadChats();

    // Initialize SignalR connection
    initializeSignalR().catch((err) =>
      console.error("Failed to initialize SignalR:", err)
    );
  }, []);
  //   useEffect(() => {
  //   const loadChats = async () => {
  //     try {
  //       const token = localStorage.getItem("token");
  //       const user = JSON.parse(localStorage.getItem("user") || "{}");

  //       const res = await API.get(`/chat/astrologer/${user.id}`, {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });

  //       setChats(Array.isArray(res.data) ? res.data : []);
  //     } catch (err) {
  //       console.error("Error fetching chats:", err);
  //       setChats([]);
  //     }
  //   };

  //   loadChats();
  // }, []);

  const toggleStatus = async () => {
    const newStatus = status === "Online" ? "Offline" : "Online";

    console.log("🔄 Toggling status to:", newStatus);

    try {
      // Use SignalR for instant real-time broadcast to all connected users
      console.log(" Sending status update via SignalR...");
      await updateAstrologerStatus(newStatus);
      console.log(" Status updated successfully via SignalR");
      setStatus(newStatus);
    } catch (err) {
      console.error(" Failed to update status via SignalR:", err);
      alert("Failed to update status. Trying REST API fallback...");

      // Fallback to REST API if SignalR fails
      try {
        const token = localStorage.getItem("token");
        console.log(" Sending status update via REST API...");
        await updateStatus(newStatus, token!);
        console.log(" Status updated successfully via REST API");
        setStatus(newStatus);
      } catch (fallbackErr) {
        console.error(" Fallback also failed:", fallbackErr);
        alert("Failed to update status");
      }
    }
  };

  return (
    <div>
      <Navbar />
      <div className="p-6 mt-16 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Astrologer Dashboard</h1>
          <Button onClick={() => navigate("/complete-profile")}>
            Edit Profile
          </Button>
          <Button onClick={toggleStatus}>{status}</Button>
        </div>

        <div className="space-y-4">
          {chats.length === 0 ? (
            <p>No chats yet</p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className="border p-4 rounded-lg flex justify-between items-center"
              >
                <div>
                  <h3 className="font-semibold">{chat.userName || "User"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {/* {chat.topic || "No topic"} */}
                  </p>
                </div>
                <Button onClick={() => navigate(`/chat/${chat.id}`)}>
                  Open Chat
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AstrologerDashboard;
