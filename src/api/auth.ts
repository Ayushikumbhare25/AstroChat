// import API from "./axios";

// export const registerUser = (data) => {
//   return API.post("/auth/register", data);
// };

// export const loginUser = (data) => {
//   return API.post("/auth/login", data);
// };
// export const getAstrologers = async () => {
//   const res = await API.get("/astrologer");
//   return res.data;
// };

// //  UPDATE PROFILE
// export const updateProfile = async (data: any, token: string) => {
//   const res = await API.put("/astrologer/profile", data, {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
//   return res.data;
// };

// export const updateStatus = async (status: string, token: string) => {
//   const res = await API.put(
//     "/astrologer/status",
//     { status },
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );
//   return res.data;
// };


// export const sendMessage = async (chatId: string, content: string) => {
//   const token = localStorage.getItem("token");

//   const res = await API.post(
//     "/message/send",
//     {
//       chatId,
//       content,
//     },
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );

//   return res.data;
// };

// export const getChatById = async (chatId: string) => {
//   const token = localStorage.getItem("token");

//   const res = await API.get(`/chat/${chatId}`, {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   return res.data;
// };
import API from "./axios";

// Register a new user
export const registerUser = async (data) => {
  try {
    const response = await API.post("/auth/register", data);
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Registration error:", error);
    throw error; // Propagate the error for further handling
  }
};

// Login user
export const loginUser = async (data) => {
  try {
    const response = await API.post("/auth/login", data);
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Login error:", error);
    throw error; // Propagate the error for further handling
  }
};

// Get list of astrologers
export const getAstrologers = async () => {
  try {
    const response = await API.get("/astrologer");
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Fetch astrologers error:", error);
    throw error; // Propagate the error for further handling
  }
};

// Update astrologer profile
export const updateProfile = async (data, token) => {
  try {
    const response = await API.put("/astrologer/profile", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Profile update error:", error);
    throw error; // Propagate the error for further handling
  }
};

// Update astrologer status
export const updateStatus = async (status, token) => {
  try {
    const response = await API.put(
      "/astrologer/status",
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Status update error:", error);
    throw error; // Propagate the error for further handling
  }
};

// Send a message in a chat
export const sendMessage = async (chatId, content) => {
  const token = localStorage.getItem("token");
  try {
    const response = await API.post(
      "/message/send",
      {
        chatId,
        content,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Send message error:", error);
    throw error; // Propagate the error for further handling
  }
};

// export const sendMessage = async (chatId: string, content: string) => {
//   const token = localStorage.getItem("token");
//   const user = JSON.parse(localStorage.getItem("user") || "{}");

//   const res = await API.post(
//     "/chat/send", // ✅ correct endpoint
//     {
//       chatId,
//       content,
//       senderId: user.id,
//       senderRole: user.role,
//     },
//     {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     }
//   );

//   return res.data;
// };
// Get chat by ID
export const getChatById = async (chatId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await API.get(`/chat/${chatId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data; // Return the data from the response
  } catch (error) {
    console.error("Fetch chat by ID error:", error);
    throw error; // Propagate the error for further handling
  }
};