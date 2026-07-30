"use client";

import {
  DeviceSettings,
  useCall,
  VideoPreview,
} from "@stream-io/video-react-sdk";
import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import {
  CameraIcon,
  CameraOffIcon,
  MicIcon,
  MicOffIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import { Button } from "./ui/button";

function MeetingSetup({ onSetupComplete }: { onSetupComplete: () => void }) {
  const [isCameraDisabled, setIsCameraDisabled] = useState(true);
  const [isMicDisabled, setIsMicDisabled] = useState(false);

  const call = useCall();

  if (!call) return null;

  useEffect(() => {
    if (isCameraDisabled) call.camera.disable();
    else call.camera.enable();
  }, [isCameraDisabled, call.camera]);

  useEffect(() => {
    if (isMicDisabled) call.microphone.disable();
    else call.microphone.enable();
  }, [isMicDisabled, call.microphone]);

  const handleJoin = async () => {
    await call.join();
    onSetupComplete();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background/95">
      <div className="w-full max-w-[1000px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* LEFT: VIDEO PREVIEW CARD */}
          <Card className="md:col-span-1 p-6 flex flex-col items-center justify-center border-none shadow-none md:shadow-md md:border">
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-semibold mb-1">Camera Preview</h1>
                  <p className="text-sm text-muted-foreground">
                    Make sure you look good!
                  </p>
                </div>
              </div>

              {/* VIDEO CONTAINER */}
              <div className="w-full aspect-video rounded-xl overflow-hidden bg-muted/50 border relative flex items-center justify-center shadow-inner">
                {isCameraDisabled ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-20 w-20 rounded-full bg-background/50 backdrop-blur flex items-center justify-center animate-pulse">
                      <UserIcon className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Camera is Off
                    </p>
                  </div>
                ) : (
                  <VideoPreview className="h-full w-full object-cover" />
                )}
              </div>
            </div>
          </Card>

          {/* RIGHT: CONTROLS CARD */}
          <Card className="md:col-span-1 p-6">
            <div className="h-full flex flex-col">
              <div>
                <h2 className="text-xl font-semibold mb-1">Meeting Details</h2>
                <p className="text-sm text-muted-foreground break-all">
                  {call.id}
                </p>
              </div>

              {/* DYNAMIC TOGGLE CONTROLS */}
              <div className="flex-1 flex flex-col justify-center gap-4 mt-8">
                
                <div className="flex gap-4">
                  {/* MIC TOGGLE BUTTON */}
                  <button
                    onClick={() => setIsMicDisabled(!isMicDisabled)}
                    className={`flex-1 h-32 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-sm ${
                      isMicDisabled
                        ? "bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20"
                        : "bg-green-500/10 border border-green-500/20 text-green-600 hover:bg-green-500/20"
                    }`}
                  >
                    <div className={`p-3 rounded-full ${isMicDisabled ? "bg-red-500/20" : "bg-green-500/20"}`}>
                        {isMicDisabled ? (
                            <MicOffIcon className="h-8 w-8" />
                        ) : (
                            <MicIcon className="h-8 w-8" />
                        )}
                    </div>
                    <span className="font-semibold text-sm">
                        {isMicDisabled ? "Mic Off" : "Mic On"}
                    </span>
                  </button>

                  {/* CAM TOGGLE BUTTON */}
                  <button
                    onClick={() => setIsCameraDisabled(!isCameraDisabled)}
                    className={`flex-1 h-32 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-sm ${
                      isCameraDisabled
                        ? "bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20"
                        : "bg-blue-500/10 border border-blue-500/20 text-blue-600 hover:bg-blue-500/20"
                    }`}
                  >
                    <div className={`p-3 rounded-full ${isCameraDisabled ? "bg-red-500/20" : "bg-blue-500/20"}`}>
                        {isCameraDisabled ? (
                            <CameraOffIcon className="h-8 w-8" />
                        ) : (
                            <CameraIcon className="h-8 w-8" />
                        )}
                    </div>
                    <span className="font-semibold text-sm">
                        {isCameraDisabled ? "Cam Off" : "Cam On"}
                    </span>
                  </button>
                </div>

                {/* DEVICE SETTINGS BUTTON */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <SettingsIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Audio & Video Settings</p>
                      <p className="text-xs text-muted-foreground">
                        Change input devices
                      </p>
                    </div>
                  </div>
                  <DeviceSettings />
                </div>
              </div>

              {/* JOIN BUTTON */}
              <div className="space-y-3 mt-8">
                <Button 
                    className="w-full text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 bg-gradient-to-r from-primary to-primary/90" 
                    size="lg" 
                    onClick={handleJoin}
                >
                  Join Meeting Now
                </Button>
                <p className="text-xs text-center text-muted-foreground">
                  Do not worry, our team is super friendly! We want you to succeed. 🎉
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default MeetingSetup;