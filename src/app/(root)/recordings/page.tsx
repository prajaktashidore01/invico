"use client";

import LoaderUI from "@/components/LoaderUI";
import RecordingCard from "@/components/RecordingCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import useGetCalls from "@/hooks/useGetCalls";
import { CallRecording } from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileVideo, Film, Video } from "lucide-react";
import { useTheme } from "next-themes";

function RecordingsPage() {
  const { calls, isLoading } = useGetCalls();
  const [recordings, setRecordings] = useState<CallRecording[]>([]);
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchRecordings = async () => {
      if (!calls) return;

      try {
        const callData = await Promise.all(calls.map((call) => call.queryRecordings()));
        const allRecordings = callData.flatMap((call) => call.recordings);

        setRecordings(allRecordings);
      } catch (error) {
        console.log("Error fetching recordings:", error);
      }
    };

    fetchRecordings();
  }, [calls]);

  if (isLoading) return <LoaderUI />;

  return (
    <div className="relative min-h-screen bg-background transition-colors duration-300 overflow-hidden font-sans">
      
      {mounted && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
          <motion.div
            initial={{ backgroundPosition: "0px 0px" }}
            animate={{ backgroundPosition: "40px 40px" }}
            transition={{
              repeat: Infinity,
              duration: 5,
              ease: "linear",
            }}
            className="absolute inset-0 opacity-[0.03] dark:opacity-[0.07]"
            style={{
              backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
              color: theme === "dark" ? "#ffffff" : "#000000",
            }}
          />
        </div>
      )}

      <div className="relative z-20 container max-w-7xl mx-auto px-6 py-12">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-muted-foreground">
              Session Recordings
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Film className="w-4 h-4" />
              {recordings.length} {recordings.length === 1 ? "archive" : "archives"} available for review
            </p>
          </div>

          <div className="hidden md:block">
            <div className="h-px w-32 bg-gradient-to-r from-border to-transparent" />
          </div>
        </motion.div>

        {/* GRID */}
        <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
          {recordings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-12">
              {recordings.map((r, index) => (
                <motion.div
                  key={r.end_time}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.3 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <RecordingCard recording={r} />
                </motion.div>
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-[50vh] border-2 border-dashed border-border rounded-xl bg-card/30"
            >
              <div className="bg-muted/50 p-6 rounded-full mb-4">
                <FileVideo className="w-12 h-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">No Recordings Found</h3>
              <p className="text-muted-foreground mt-2 max-w-xs text-center">
                Past interviews will appear here once the recording processing is complete.
              </p>
            </motion.div>
          )}
        </ScrollArea>
      </div>
    </div>
  );
}

export default RecordingsPage;