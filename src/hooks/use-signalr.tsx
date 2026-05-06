import { useEffect, useState } from "react";
import {
  initializeSignalR,
  disconnectSignalR,
  onAstrologerStatusChanged,
} from "@/api/signalr";

interface AstrologerStatusUpdate {
  astrologerId: string;
  status: string;
}

export const useSignalR = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [statusUpdates, setStatusUpdates] = useState<AstrologerStatusUpdate[]>(
    []
  );

  useEffect(() => {
    const connect = async () => {
      const conn = await initializeSignalR();
      if (conn) {
        setIsConnected(true);

        // Listen for status changes
        const unsubscribe = onAstrologerStatusChanged((data) => {
          console.log("Status update received:", data);
          setStatusUpdates((prev) => [...prev, data]);
        });

        return () => {
          unsubscribe();
          disconnectSignalR();
        };
      }
    };

    connect();
  }, []);

  return {
    isConnected,
    statusUpdates,
  };
};
