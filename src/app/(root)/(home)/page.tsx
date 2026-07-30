"use client";

import ActionCard from "@/components/ActionCard";
import { QUICK_ACTIONS } from "@/constants";
import { useUserRole } from "@/hooks/useUserRole";
import { useQuery } from "convex/react";
import { useState, useEffect } from "react";
import { api } from "../../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import MeetingModal from "@/components/MeetingModal";
import LoaderUI from "@/components/LoaderUI";
import { Loader2Icon, Sparkles } from "lucide-react";
import MeetingCard from "@/components/MeetingCard";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";

export default function Home() {
  const router = useRouter();
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const { isInterviewer, isCandidate, isLoading } = useUserRole();
  const interviews = useQuery(api.interviews.getMyInterviews);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"start" | "join">();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleQuickAction = (title: string) => {
    switch (title) {
      case "New Call":
        setModalType("start");
        setShowModal(true);
        break;
      case "Join Interview":
        setModalType("join");
        setShowModal(true);
        break;
      default:
        router.push(`/${title.toLowerCase()}`);
    }
  };

  if (isLoading) return <LoaderUI />;

  return (
    <div className="relative min-h-screen bg-background transition-colors duration-300 overflow-hidden font-sans selection:bg-primary/20">
      
      {/* --- DYNAMIC DOT GRID BACKGROUND --- */}
      {mounted && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {/* Fading Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background z-10" />
          
          {/* Moving Grid */}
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
        
        {/* --- HEADER SECTION --- */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mb-12 overflow-hidden rounded-3xl bg-card border border-border shadow-lg"
        >
          {/* Decorative Gradient Bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          
          <div className="p-8 md:p-12 relative">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <motion.div
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center gap-3 mb-2"
                >
                  <span className="inline-flex items-center justify-center p-2 rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                    {isInterviewer ? "Interviewer Dashboard" : "Candidate Portal"}
                  </h2>
                </motion.div>
                
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
                  Hello, <span className="text-primary">Ready to code?</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  {isInterviewer
                    ? "Manage your technical interviews, review code submissions, and grade candidates efficiently."
                    : "Track your upcoming sessions, review past performance, and prepare for your dream job."}
                </p>
              </div>

              {/* Stat/Time Pill (Visual Decoration) */}
              <div className="hidden md:block bg-background/50 backdrop-blur-md border border-border rounded-2xl p-4 min-w-[200px] text-center">
                 <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">System Status</p>
                 <div className="flex items-center justify-center gap-2 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-semibold text-foreground">Online & Active</span>
                 </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* --- MAIN CONTENT AREA --- */}
        {isInterviewer ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-bold text-foreground">Quick Actions</h3>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {QUICK_ACTIONS.map((action, index) => (
                <motion.div
                  key={action.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <ActionCard
                    action={action}
                    onClick={() => handleQuickAction(action.title)}
                  />
                </motion.div>
              ))}
            </div>

            <MeetingModal
              isOpen={showModal}
              onClose={() => setShowModal(false)}
              title={modalType === "join" ? "Join Meeting" : "Start Meeting"}
              isJoinMeeting={modalType === "join"}
            />
          </div>
        ) : (
          <div className="space-y-8">
             <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="text-2xl font-bold text-foreground">Scheduled Interviews</h3>
              <span className="text-sm text-muted-foreground">
                {interviews ? `${interviews.length} sessions` : "Loading..."}
              </span>
            </div>

            <div className="min-h-[300px]">
              {interviews === undefined ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2Icon className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : interviews.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {interviews.map((interview, index) => (
                    <motion.div
                      key={interview._id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <MeetingCard interview={interview} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-card border border-dashed border-border rounded-xl">
                  <div className="bg-primary/10 p-4 rounded-full mb-4">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground">No Interviews Yet</h3>
                  <p className="text-muted-foreground mt-2 text-center max-w-sm">
                    You have no upcoming sessions tracked. Relax and prepare!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}