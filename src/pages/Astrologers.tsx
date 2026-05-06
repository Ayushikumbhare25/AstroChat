import { useMemo, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import AstrologerCard from "@/components/AstrologerCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Sparkles } from "lucide-react";
import { getAstrologers } from "@/api/auth";
import {
  initializeSignalR,
  onAstrologerStatusChanged,
} from "@/api/signalr";


type Filter = "all" | "online" | "top";

const Astrologers = () => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [astrologers, setAstrologers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ FETCH DATA
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAstrologers();
        setAstrologers(data);

        // Initialize SignalR for real-time status updates
        await initializeSignalR();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 🔥 LISTEN FOR REAL-TIME STATUS CHANGES
  useEffect(() => {
    let unsubscribe: (() => void) | null = null;

    const setupListener = async () => {
      console.log("📡 Setting up real-time status listener...");
      unsubscribe = await onAstrologerStatusChanged((data) => {
        console.log("✅ Status changed for astrologer:", data);
        setAstrologers((prev) => {
          const updated = prev.map((astrologer) =>
            astrologer.id === data.astrologerId
              ? { ...astrologer, status: data.status }
              : astrologer
          );
          console.log("Updated astrologers list:", updated);
          return updated;
        });
      });
      console.log("✅ Real-time listener setup complete");
    };

    setupListener().catch((err) =>
      console.error("❌ Failed to setup status listener:", err)
    );

    return () => {
      if (unsubscribe) {
        console.log("Unsubscribing from status changes");
        unsubscribe();
      }
    };
  }, []);

  // FILTER LOGIC
  const filtered = useMemo(() => {
    let list = astrologers;

    if (filter === "online") {
      list = list.filter((a) => a.status === "Online");
    }

    if (query.trim()) {
      const q = query.toLowerCase();

      list = list.filter((a) =>
        (a.displayName || "").toLowerCase().includes(q) ||
        (a.languages || []).some((l: string) =>
          l.toLowerCase().includes(q)
        )
      );
    }

    return list;
  }, [query, filter, astrologers]);

  const onlineCount = astrologers.filter((a) => a.status === "Online").length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">

          {/* HEADER */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              {onlineCount} astrologers online now
            </div>

            <h1 className="text-3xl font-bold">
              Chat with Astrologers
            </h1>

            <p className="mt-3 text-muted-foreground">
              Connect with astrologers for guidance
            </p>
          </div>

          {/* SEARCH + FILTER */}
          <div className="flex gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" />
              <Input
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="flex gap-2">
              {(["all", "online"] as Filter[]).map((f) => (
                <Button
                  key={f}
                  onClick={() => setFilter(f)}
                  variant={filter === f ? "default" : "outline"}
                >
                  {f}
                </Button>
              ))}
            </div>
          </div>

          {/* LIST */}
          {loading ? (
            <p>Loading...</p>
          ) : filtered.length === 0 ? (
            <p>No astrologers found</p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filtered.map((a) => (
                <AstrologerCard key={a.id} astrologer={a} />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Astrologers;