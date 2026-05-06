import * as SignalR from "@microsoft/signalr";

let connection: SignalR.HubConnection | null = null;

export const initializeSignalR = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    console.warn("No token found, cannot initialize SignalR");
    return null;
  }

  if (!connection) {
    console.log("Initializing SignalR connection...");
    connection = new SignalR.HubConnectionBuilder()
      .withUrl("http://localhost:5247/hubs/chat", {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 0, 0, 5000, 5000, 10000])
      .configureLogging(SignalR.LogLevel.Information)
      .build();

    connection.onreconnecting((error) => {
      console.warn("SignalR reconnecting:", error);
    });

    connection.onreconnected((connectionId) => {
      console.log("SignalR reconnected with connectionId:", connectionId);
    });

    connection.onclose((error) => {
      console.warn("SignalR connection closed:", error);
      connection = null;
    });
  }

  if (connection.state === SignalR.HubConnectionState.Disconnected) {
    try {
      await connection.start();
      console.log("✅ SignalR connected successfully");
    } catch (error) {
      console.error("❌ Failed to connect to SignalR:", error);
      connection = null;
      return null;
    }
  }

  return connection;
};

export const getSignalRConnection = () => connection;

export const disconnectSignalR = async () => {
  if (connection) {
    try {
      await connection.stop();
      connection = null;
      console.log("SignalR disconnected");
    } catch (error) {
      console.error("Failed to disconnect SignalR:", error);
    }
  }
};

export const updateAstrologerStatus = async (status: string) => {
  console.log("🔄 updateAstrologerStatus called with:", status);
  const conn = await initializeSignalR();
  if (!conn) throw new Error("SignalR not connected");

  try {
    console.log("📤 Invoking UpdateMyStatus on server...");
    await conn.invoke("UpdateMyStatus", status);
    console.log("✅ Status update invoked successfully");
  } catch (error) {
    console.error("❌ Failed to update status via SignalR:", error);
    throw error;
  }
};

export const onAstrologerStatusChanged = async (
  callback: (data: { astrologerId: string; status: string }) => void
) => {
  // Ensure connection is initialized before setting up listener
  const conn = await initializeSignalR();
  if (!conn) {
    console.warn("Failed to initialize SignalR connection");
    return () => {};
  }

  conn.on("AstrologerStatusChanged", callback);
  console.log("Listener registered for AstrologerStatusChanged");

  return () => {
    conn.off("AstrologerStatusChanged", callback);
    console.log("Listener unregistered for AstrologerStatusChanged");
  };
};
