import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import { Loader2, Power } from "lucide-react"; // 'Power' icon implies shutting down
import toast from "react-hot-toast";
import { useState } from "react";

function EndCallButton() {
  const call = useCall();
  const router = useRouter();
  const { useLocalParticipant } = useCallStateHooks();
  const localParticipant = useLocalParticipant();
  const [isEnding, setIsEnding] = useState(false);

  const updateInterviewStatus = useMutation(api.interviews.updateInterviewStatus);

  // Check if specific interview exists for this call to update its status
  // We can query by streamCallId
  const interview = useQuery(api.interviews.getInterviewByStreamCallId, {
    streamCallId: call?.id || "",
  });

  if (!call || !interview) return null;

  // Determine if the current user is the "Interviewer" (Meeting Owner)
  const isMeetingOwner = localParticipant?.userId === call.state.createdBy?.id;

  if (!isMeetingOwner) return null; // Candidates don't see this button

  const endCall = async () => {
    try {
      setIsEnding(true);

      // 1. End the call for everyone using Stream SDK
      await call.endCall();

      // 2. Update the interview status in Convex DB
      await updateInterviewStatus({
        id: interview._id,
        status: "completed",
      });

      // 3. Navigate back to dashboard
      router.push("/");
      toast.success("Meeting ended for everyone");
    } catch (error) {
      console.error(error);
      toast.error("Failed to end meeting");
    } finally {
      setIsEnding(false);
    }
  };

  return (
    <Button 
      variant="destructive" 
      onClick={endCall} 
      className="gap-2"
      disabled={isEnding}
    >
      {isEnding ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Power className="size-4" />
      )}
      End Meeting
    </Button>
  );
}

export default EndCallButton;