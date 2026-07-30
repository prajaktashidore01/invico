"use client";

import LoaderUI from "@/components/LoaderUI";
import MeetingRoom from "@/components/MeetingRoom";
import MeetingSetup from "@/components/MeetingSetup";
import useGetCallById from "@/hooks/useGetCallById";
import { useUser } from "@clerk/nextjs";
import { StreamCall, StreamTheme } from "@stream-io/video-react-sdk";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useTheme } from "next-themes";

function MeetingPage() {
  const { id } = useParams();
  const router = useRouter();
  const callId = id as string;
  const { isLoaded } = useUser();
  const { call, isCallLoading } = useGetCallById(callId);
  const { theme } = useTheme();

  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isLoaded || isCallLoading) return <LoaderUI />;

  // --- ERROR STATE: CALL NOT FOUND ---
  if (!call) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background transition-colors duration-300 overflow-hidden font-sans">
        {/* Reuse Background for consistency */}
        {mounted && (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
            <motion.div
              initial={{ backgroundPosition: "0px 0px" }}
              animate={{ backgroundPosition: "40px 40px" }}
              transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
              className="absolute inset-0 opacity-[0.05]"
              style={{
                backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
                backgroundSize: "40px 40px",
                color: theme === "dark" ? "#ffffff" : "#000000",
              }}
            />
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 bg-card border border-destructive/20 shadow-2xl rounded-2xl p-8 max-w-md w-full text-center"
        >
          <div className="flex justify-center mb-6">
            <div className="bg-destructive/10 p-4 rounded-full">
              <AlertTriangle className="w-12 h-12 text-destructive" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Meeting Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The meeting ID provided does not exist or has expired. Please check the URL and try again.
          </p>
          <button
            onClick={() => router.push("/")}
            className="w-full py-3 px-4 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  // --- MAIN MEETING INTERFACE ---
  return (
    <div className="h-screen w-full bg-background relative overflow-hidden">
      {/* Background (Visible during Setup, likely covered during Call) */}
      {mounted && !isSetupComplete && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
           <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
          <motion.div
            initial={{ backgroundPosition: "0px 0px" }}
            animate={{ backgroundPosition: "40px 40px" }}
            transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
              color: theme === "dark" ? "#ffffff" : "#000000",
            }}
          />
        </div>
      )}

      <StreamCall call={call}>
        <StreamTheme>
          <AnimatePresence mode="wait">
            {!isSetupComplete ? (
              <motion.div
                key="setup"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.4 }}
                className="relative z-10 h-full flex items-center justify-center"
              >
                <MeetingSetup onSetupComplete={() => setIsSetupComplete(true)} />
              </motion.div>
            ) : (
              <motion.div
                key="room"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="h-full w-full"
              >
                <MeetingRoom />
              </motion.div>
            )}
          </AnimatePresence>
        </StreamTheme>
      </StreamCall>
    </div>
  );
}

export default MeetingPage;