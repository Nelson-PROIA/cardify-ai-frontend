"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mic, Square, Circle } from "lucide-react";
import { useUIStore } from "@/lib/store";
import { GenerateDeckRequest } from "@/domain/types";

interface RecordingPanelProps {
  onSubmit: (data: GenerateDeckRequest) => void;
  isLoading: boolean;
  onSuccess: (deck: any) => void;
}

export function RecordingPanel({ onSubmit, isLoading, onSuccess }: RecordingPanelProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState("");
  const [selectedSegments, setSelectedSegments] = useState<Array<{ start: number; end: number; text: string }>>([]);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { recordingPings, addPing, resetRecording } = useUIStore();

  const MAX_RECORDING_TIME = 30 * 60; // 30 minutes in seconds

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= MAX_RECORDING_TIME) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      resetRecording();
    } catch (error) {
      console.error("Failed to start recording:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handlePing = () => {
    if (isRecording) {
      addPing();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleGenerate = async () => {
    if (!audioBlob) return;

    try {
      // TODO: Implement audio upload and parsing
      // const sessionId = await apiClient.startAudioRecording();
      // await apiClient.finishAudioRecording(sessionId, audioBlob);
      // const parseResult = await apiClient.parseAudio(sessionId);
      // setTranscript(parseResult.transcript);

      const request: GenerateDeckRequest = {
        prompt: transcript || "Generate flashcards from the recorded audio",
        parameters: {
          size: "medium",
          pace: "normal",
          language: "English",
          difficulty: "intermediate",
        },
        focusSegments: selectedSegments,
      };

      const result = await onSubmit(request);
      onSuccess(result);
    } catch (error) {
      console.error("Failed to process recording:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Voice Recording</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Record your voice to create flashcards. Use the ping button to mark important moments.
        </p>
      </div>

      <div className="flex flex-col items-center space-y-4">
        {!isRecording && !audioBlob && (
          <Button
            onClick={startRecording}
            disabled={isLoading}
            className="w-32 h-32 rounded-full bg-red-500 hover:bg-red-600"
          >
            <Mic className="w-8 h-8" />
          </Button>
        )}

        {isRecording && (
          <div className="text-center space-y-4">
            <div className="text-2xl font-mono">{formatTime(recordingTime)}</div>
            <div className="flex gap-2">
              <Button
                onClick={stopRecording}
                variant="destructive"
                className="rounded-full w-16 h-16"
              >
                <Square className="w-4 h-4" />
              </Button>
              <Button
                onClick={handlePing}
                variant="outline"
                className="rounded-full w-16 h-16"
              >
                <Circle className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Press the circle button to mark important moments
            </p>
          </div>
        )}

        {recordingPings.length > 0 && (
          <div className="w-full">
            <Label>Ping Markers:</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {recordingPings.map((ping, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm"
                >
                  {formatTime(ping)}
                </span>
              ))}
            </div>
          </div>
        )}

        {audioBlob && (
          <div className="w-full space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Recording completed</p>
              <Button onClick={handleGenerate} disabled={isLoading}>
                {isLoading ? "Processing..." : "Generate Deck from Recording"}
              </Button>
            </div>

            {transcript && (
              <div className="space-y-2">
                <Label>Transcript:</Label>
                <div className="p-3 bg-gray-50 rounded border text-sm max-h-40 overflow-y-auto">
                  {transcript}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
