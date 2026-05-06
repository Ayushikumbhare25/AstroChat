// import { Link } from "react-router-dom";
// import { Star, Languages, Briefcase, MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import type { Astrologer } from "@/data/astrologers";

// const statusLabel = (a: Astrologer) => {
//   if (!a.online) return { text: "Offline", color: "bg-muted-foreground" };
//   if (a.busy) return { text: "Busy", color: "bg-yellow-500" };
//   return { text: "Online", color: "bg-green-500" };
// };

// const AstrologerCard = ({ astrologer }: { astrologer: Astrologer }) => {
//   const status = statusLabel(astrologer);
//   const canChat = astrologer.online && !astrologer.busy;

//   return (
//     <div className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col">
//       <div className="flex items-start gap-4">
//         <div className="relative">
//           <Avatar className="h-16 w-16 border-2 border-primary/20">
//             <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
//               {astrologer.avatar}
//             </AvatarFallback>
//           </Avatar>
//           <span
//             className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-card ${status.color}`}
//             title={status.text}
//           />
//         </div>

//         <div className="flex-1 min-w-0">
//           <h3 className="font-semibold text-foreground truncate">{astrologer.name}</h3>
//           <div className="flex flex-wrap gap-1 mt-1">
//             {astrologer.expertise.slice(0, 3).map((e) => (
//               <Badge key={e} variant="secondary" className="text-xs font-normal">
//                 {e}
//               </Badge>
//             ))}
//           </div>
//           <div className="flex items-center gap-1 mt-2 text-sm">
//             <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
//             <span className="font-medium text-foreground">{astrologer.rating}</span>
//             <span className="text-muted-foreground text-xs">
//               ({astrologer.reviews.toLocaleString()})
//             </span>
//           </div>
//         </div>
//       </div>

//       <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
//         <div className="flex items-center gap-2">
//           <Languages className="h-3.5 w-3.5" />
//           <span className="truncate">{astrologer.languages.join(", ")}</span>
//         </div>
//         <div className="flex items-center gap-2">
//           <Briefcase className="h-3.5 w-3.5" />
//           <span>Exp: {astrologer.experience} years</span>
//         </div>
//       </div>

//       <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-3">
//         <div>
//           <div className="text-xs text-muted-foreground">Chat</div>
//           <div className="text-sm font-semibold text-foreground">
//             ₹{astrologer.pricePerMin}/min
//           </div>
//         </div>
//         <Link to={`/chat/${astrologer.id}`} className="flex-1">
//           <Button
//             size="sm"
//             className="w-full gap-1.5"
//             variant={canChat ? "default" : "secondary"}
//             disabled={!canChat}
//           >
//             <MessageCircle className="h-4 w-4" />
//             {canChat ? "Chat" : status.text}
//           </Button>
//         </Link>
//       </div>
//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { Star, Languages, Briefcase, MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import type { Astrologer } from "@/data/astrologers";

// const statusLabel = (a: Astrologer) => {
//   if (!a.online) return { text: "Offline", color: "bg-muted-foreground" };
//   if (a.busy) return { text: "Busy", color: "bg-yellow-500" };
//   return { text: "Online", color: "bg-green-500" };
// };

// const AstrologerCard = ({ astrologer }: { astrologer: Astrologer }) => {
//   const status = statusLabel(astrologer);
//   const canChat = astrologer.online && !astrologer.busy;

//   return (
//     <div className="bg-card rounded-2xl border border-border p-5 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col">
//       <div className="flex items-start gap-4">
//         <div className="relative">
//           <Avatar className="h-16 w-16 border-2 border-primary/20">
//             <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
//               {astrologer.avatar}
//             </AvatarFallback>
//           </Avatar>
//           <span
//             className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-card ${status.color}`}
//             title={status.text}
//           />
//         </div>

//         <div className="flex-1 min-w-0">
//           <h3 className="font-semibold text-foreground truncate">{astrologer.name}</h3>
//           <div className="flex flex-wrap gap-1 mt-1">
//             {astrologer.expertise.slice(0, 3).map((e) => (
//               <Badge key={e} variant="secondary" className="text-xs font-normal">
//                 {e}
//               </Badge>
//             ))}
//           </div>
//           <div className="flex items-center gap-1 mt-2 text-sm">
//             <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
//             <span className="font-medium text-foreground">{astrologer.rating}</span>
//             <span className="text-muted-foreground text-xs">
//               ({astrologer.reviews.toLocaleString()})
//             </span>
//           </div>
//         </div>
//       </div>

//       <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
//         <div className="flex items-center gap-2">
//           <Languages className="h-3.5 w-3.5" />
//           <span className="truncate">{astrologer.languages.join(", ")}</span>
//         </div>
//         <div className="flex items-center gap-2">
//           <Briefcase className="h-3.5 w-3.5" />
//           <span>Exp: {astrologer.experience} years</span>
//         </div>
//       </div>

//       <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-3">
//         <div>
//           <div className="text-xs text-muted-foreground">Chat</div>
//           <div className="text-sm font-semibold text-foreground">
//             ₹{astrologer.pricePerMin}/min
//           </div>
//         </div>
//         <Link to={`/chat/${astrologer.id}`} className="flex-1">
//           <Button
//             size="sm"
//             className="w-full gap-1.5"
//             variant={canChat ? "default" : "secondary"}
//             disabled={!canChat}
//           >
//             <MessageCircle className="h-4 w-4" />
//             {canChat ? "Chat" : status.text}
//           </Button>
//         </Link>
//       </div>
//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";

// const AstrologerCard = ({ astrologer }: { astrologer: any }) => {

//   const isOnline = astrologer?.status === "Online";

//   return (
//     <div className="border p-4 rounded">

//       <h3>{astrologer?.name || "Astrologer"}</h3>

//       <p>
//         Languages: {(astrologer?.languages || []).join(", ") || "English"}
//       </p>

//       <p>
//         Status: {isOnline ? "Online" : "Offline"}
//       </p>

//       <Link to={`/chat/${astrologer?.id}`}>
//         <Button disabled={!isOnline}>
//           <MessageCircle className="h-4 w-4" />
//           {isOnline ? "Chat" : "Offline"}
//         </Button>
//       </Link>

//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";

// const AstrologerCard = ({ astrologer }: { astrologer: any }) => {
//   const user = JSON.parse(localStorage.getItem("user") || "{}");

//   const isOnline = astrologer?.status === "Online";

//   return (
//     <div className="border p-4 rounded">

//       <h3>
//         {astrologer?.name || user?.username || "Astrologer"}
//       </h3>

//       <p>
//         Languages: {(astrologer?.languages || []).join(", ") || "English"}
//       </p>

//       <p>
//         Status: {isOnline ? "Online" : "Offline"}
//       </p>

//       <Link to={`/chat/${astrologer?.id}`}>
//         <Button disabled={!isOnline}>
//           <MessageCircle className="h-4 w-4" />
//           {isOnline ? "Chat" : "Offline"}
//         </Button>
//       </Link>

//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";

// const AstrologerCard = ({ astrologer }: { astrologer: any }) => {
//   const user = JSON.parse(localStorage.getItem("user") || "{}");

//   const isOnline = astrologer?.status === "Online";

//   return (
//     <div className="border p-4 rounded">

//       <h3>
//         {astrologer?.name || user?.username || "Astrologer"}
//       </h3>

//       <p>
//         Languages: {(astrologer?.languages || []).join(", ") || "English"}
//       </p>

//       <p>
//         Status: {isOnline ? "Online" : "Offline"}
//       </p>

//       <Link to={`/chat/${astrologer?.id}`}>
//         <Button disabled={!isOnline}>
//           <MessageCircle className="h-4 w-4" />
//           {isOnline ? "Chat" : "Offline"}
//         </Button>
//       </Link>

//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { Star, Languages, MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// const AstrologerCard = ({ astrologer }: { astrologer: any }) => {

  // ✅ status from backend
  // const isOnline = astrologer?.status === "Online";

  // const status = {
  //   text: isOnline ? "Online" : "Offline",
  //   color: isOnline ? "bg-green-500" : "bg-gray-400",
  // };

  // const canChat = isOnline;

  // return (
    // <div className="bg-card rounded-2xl border p-5 shadow-sm flex flex-col">

    //   {/* TOP */}
    //   <div className="flex items-start gap-4">
    //     <div className="relative">
    //       <Avatar className="h-16 w-16">
    //         <AvatarFallback className="text-lg">
    //           {astrologer?.displayName?.[0] || "A"}
    //         </AvatarFallback>
    //       </Avatar>

    //       <span
    //         className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full ${status.color}`}
    //         title={status.text}
    //       />
    //     </div>

    //     <div className="flex-1">
    //       {/* ✅ NAME FIX */}
    //       <h3 className="font-semibold">
    //         {astrologer?.displayName || "Astrologer"}
    //       </h3>

    //       {/* ✅ STATUS */}
    //       <Badge className="mt-1 text-xs">
    //         {status.text}
    //       </Badge>

    //       {/* ✅ RATING */}
    //       <div className="flex items-center gap-1 mt-2 text-sm">
    //         <Star className="h-3.5 w-3.5 text-yellow-500" />
    //         <span>{astrologer?.rating || 5}</span>
    //       </div>
    //     </div>
    //   </div>

    //   {/* DETAILS */}
    //   <div className="mt-4 text-sm text-muted-foreground">
    //     <div className="flex items-center gap-2">
    //       <Languages className="h-4 w-4" />
    //       <span>
    //         {(astrologer?.languages || []).join(", ") || "English"}
    //       </span>
    //     </div>
    //   </div>

    //   {/* BUTTON */}
    //   <div className="mt-4 pt-4 border-t flex justify-between items-center">

    //     <div>
    //       <p className="text-xs text-muted-foreground">Status</p>
    //       <p className="font-semibold">{status.text}</p>
    //     </div>

    //     <Link to={`/chat/${astrologer.id}`}>
    //       <Button disabled={!canChat}>
    //         <MessageCircle className="h-4 w-4" />
    //         {canChat ? "Chat" : "Offline"}
    //       </Button>
    //     </Link>

    //   </div>

    // </div>
//     <div className="border p-4 rounded-xl">
//       <h2>{astrologer.displayName || "Astrologer"}</h2>

//       <p>
//         Languages:{" "}
//         {astrologer.languages?.length
//           ? astrologer.languages.join(", ")
//           : "N/A"}
//       </p>

//       <p>Status: {astrologer.status}</p>
//       <p>Rating: ⭐ {astrologer.rating}</p>
//     </div>
//   );
// };

// export default AstrologerCard;
// import { Link } from "react-router-dom";
// import { Star, Languages, MessageCircle } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// const AstrologerCard = ({ astrologer }: { astrologer: any }) => {
//   const isOnline = astrologer?.status === "Online";

//   const status = {
//     text: isOnline ? "Online" : "Offline",
//     color: isOnline ? "bg-green-500" : "bg-gray-400",
//   };

//   const canChat = isOnline;

//   return (
//     <div className="bg-card border p-5 rounded-2xl shadow-sm hover:shadow-lg transition">

//       {/* TOP */}
//       <div className="flex gap-4 items-center">
//         <div className="relative">
//           <Avatar className="h-14 w-14">
//             <AvatarFallback>
//               {astrologer.displayName?.charAt(0) || "A"}
//             </AvatarFallback>
//           </Avatar>

//           {/* STATUS DOT */}
//           <span
//             className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ${status.color}`}
//           />
//         </div>

//         <div>
//           <h3 className="font-semibold text-lg">
//             {astrologer.displayName || "Astrologer"}
//           </h3>

//           <p className="text-xs text-muted-foreground">
//             {status.text}
//           </p>
//         </div>
//       </div>

//       {/* BIO */}
//       <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
//         {astrologer.bio || "No bio available"}
//       </p>

//       {/* SPECIALIZATION */}
//       <div className="flex flex-wrap gap-1 mt-3">
//         {(astrologer.specializations || []).slice(0, 3).map((s: string) => (
//           <Badge key={s}>{s}</Badge>
//         ))}
//       </div>

//       {/* LANGUAGES */}
//       <div className="flex items-center gap-2 mt-3 text-sm">
//         <Languages className="h-4 w-4" />
//         <span>
//           {astrologer.languages?.length
//             ? astrologer.languages.join(", ")
//             : "N/A"}
//         </span>
//       </div>

//       {/* RATING */}
//       <div className="flex items-center gap-2 mt-2 text-sm">
//         <Star className="h-4 w-4 text-yellow-500" />
//         <span>{astrologer.rating || 5}</span>
//       </div>

//       {/* CHAT BUTTON */}
//       <div className="mt-4">
//         <Link to={`/chat/${astrologer.id}`}>
//           <Button
//             className="w-full"
//             disabled={!canChat}
//             variant={canChat ? "default" : "secondary"}
//           >
//             <MessageCircle className="h-4 w-4 mr-2" />
//             {canChat ? "Start Chat" : "Offline"}
//           </Button>
//         </Link>
//       </div>

//     </div>
//   );
// };

// export default AstrologerCard;
import { Star, Languages, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import API from "@/api/axios";

const AstrologerCard = ({ astrologer }: { astrologer: any }) => {
  const isOnline = astrologer?.status === "Online";
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const status = {
    text: isOnline ? "Online" : "Offline",
    color: isOnline ? "bg-green-500" : "bg-gray-400",
  };

  // const startChat = async () => {
  //   try {
  //     const res = await API.post(
  //       "/chat", // ✅ create chat endpoint
  //       { astrologerId: astrologer.id },
  //       { headers: { Authorization: `Bearer ${token}` } }
  //     );

  //     // ✅ navigate with valid chatId from backend
  //     navigate(`/chat/${res.data.id}`);
  //   } catch (err) {
  //     console.error("Chat create error:", err);
  //   }
  // };
  const startChat = async () => {
    try {
      const res = await API.post(
        "/chat",
        { PreferredAstrologerId: astrologer.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/chat/${res.data.id}`);
    } catch (err) {
      console.error("Chat create error:", err);
    }
  };


  return (
    <div className="bg-card border p-5 rounded-2xl shadow-sm hover:shadow-lg transition">
      {/* TOP */}
      <div className="flex gap-4 items-center">
        <div className="relative">
          <Avatar className="h-14 w-14">
            <AvatarFallback>
              {astrologer.displayName?.charAt(0) || "A"}
            </AvatarFallback>
          </Avatar>
          <span
            className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ${status.color}`}
          />
        </div>
        <div>
          <h3 className="font-semibold text-lg">
            {astrologer.displayName || "Astrologer"}
          </h3>
          <p className="text-xs text-muted-foreground">{status.text}</p>
        </div>
      </div>

      {/* BIO */}
      <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
        {astrologer.bio || "No bio available"}
      </p>

      {/* SPECIALIZATION */}
      <div className="flex flex-wrap gap-1 mt-3">
        {(astrologer.specializations || []).slice(0, 3).map((s: string) => (
          <Badge key={s}>{s}</Badge>
        ))}
      </div>

      {/* LANGUAGES */}
      <div className="flex items-center gap-2 mt-3 text-sm">
        <Languages className="h-4 w-4" />
        <span>
          {astrologer.languages?.length
            ? astrologer.languages.join(", ")
            : "N/A"}
        </span>
      </div>

      {/* RATING */}
      <div className="flex items-center gap-2 mt-2 text-sm">
        <Star className="h-4 w-4 text-yellow-500" />
        <span>{astrologer.rating || 5}</span>
      </div>

      {/* CHAT BUTTON */}
      <div className="mt-4">
        <Button
          className="w-full"
          disabled={!isOnline}
          variant={isOnline ? "default" : "secondary"}
          onClick={startChat} //  use function instead of Link
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          {isOnline ? "Start Chat" : "Offline"}
        </Button>
        
         {/* <Button onClick={startChat}>Start Chat</Button> */}
      </div>
    </div>
  );
};

export default AstrologerCard;
