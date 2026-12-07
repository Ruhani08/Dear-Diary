import React, { useEffect, useRef, useState } from 'react';
import { Mic, Pause, Play, Square, Trash2 } from 'lucide-react';
import { blobToDataUrl, formatDuration } from '../../utils/audioUtils';

interface VoiceRecorderProps {
  onRecorded: (dataUrl: string, durationSec: number, liveTranscript?: string) => void;
  compact?: boolean;
  enableSpeechToText?: boolean;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onRecorded,
  compact = false,
  enableSpeechToText = false,
}) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState('');
  const [useTranscription, setUseTranscription] = useState(enableSpeechToText);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const elapsedRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef('');

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    );

  const cleanupAudioGraph = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => undefined);
    }
    audioCtxRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      cleanupAudioGraph();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const drawWaveform = (analyser: AnalyserNode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const renderFrame = () => {
      animRef.current = requestAnimationFrame(renderFrame);
      analyser.getByteTimeDomainData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(250, 218, 221, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#D96B8A';
      ctx.beginPath();

      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    renderFrame();
  };

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Voice recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      elapsedRef.current = 0;
      transcriptRef.current = '';
      setTranscript('');
      setElapsed(0);

      // Live Waveform Analyzer
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        setTimeout(() => drawWaveform(analyser), 50);
      } catch {
        // Waveform optional if AudioContext blocked
      }

      // Optional Speech-to-Text
      if (useTranscription && speechSupported) {
        try {
          const SR =
            (window as unknown as Record<string, new () => SpeechRecognitionLike>).SpeechRecognition ||
            (window as unknown as Record<string, new () => SpeechRecognitionLike>).webkitSpeechRecognition;
          const rec = new SR();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = 'en-US';
          rec.onresult = (ev) => {
            let text = '';
            for (let i = 0; i < ev.results.length; i++) {
              text += ev.results[i][0].transcript + ' ';
            }
            transcriptRef.current = text.trim();
            setTranscript(transcriptRef.current);
          };
          rec.onerror = () => undefined;
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // graceful fallback
        }
      }

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        cleanupAudioGraph();
        try {
          recognitionRef.current?.stop();
        } catch {
          // ignore
        }

        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          const dataUrl = await blobToDataUrl(blob);
          onRecorded(dataUrl, Math.max(1, elapsedRef.current), transcriptRef.current || undefined);
        }
        setStatus('idle');
        setElapsed(0);
      };

      recorder.start();
      recorderRef.current = recorder;
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch {
      setError('Microphone permission was denied or no microphone was found.');
    }
  };

  const pauseRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.pause();
      if (timerRef.current) window.clearInterval(timerRef.current);
      setStatus('paused');
    }
  };

  const resumeRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'paused') {
      recorderRef.current.resume();
      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
      setStatus('recording');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        {status === 'idle' ? (
          <>
            <button
              type="button"
              onClick={startRecording}
              className={`rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] hover:bg-[var(--accent-soft)] font-bold flex items-center gap-2 transition cursor-pointer ${
                compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
              }`}
            >
              <Mic className="w-4 h-4 text-[var(--accent)]" />
              <span>Start Voice Recording</span>
            </button>

            {enableSpeechToText && speechSupported && (
              <label className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] cursor-pointer px-2">
                <input
                  type="checkbox"
                  checked={useTranscription}
                  onChange={(e) => setUseTranscription(e.target.checked)}
                  className="accent-[var(--accent)]"
                />
                <span>Live Speech-to-Text</span>
              </label>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {status === 'recording' ? (
              <button
                type="button"
                onClick={pauseRecording}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs font-bold flex items-center gap-1.5"
              >
                <Pause className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={resumeRecording}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-xs font-bold flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Resume</span>
              </button>
            )}

            <button
              type="button"
              onClick={stopRecording}
              className={`rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold flex items-center gap-2 shadow-sm transition cursor-pointer ${
                compact ? 'px-3 py-2 text-xs' : 'px-4 py-2 text-xs'
              }`}
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop ({formatDuration(elapsed)})</span>
            </button>
          </div>
        )}
      </div>

      {status !== 'idle' && !compact && (
        <div className="space-y-2">
          <canvas
            ref={canvasRef}
            width={420}
            height={56}
            className="w-full max-w-md h-14 rounded-xl border border-[var(--border-color)]"
          />
          {transcript && (
            <p className="text-xs italic text-[var(--text-muted)] bg-[var(--bg-card-alt)]/50 p-2.5 rounded-xl">
              Live transcript: &ldquo;{transcript}&rdquo;
            </p>
          )}
        </div>
      )}

      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
};

export const VoiceClipPlayer: React.FC<{
  audioUrl: string;
  durationSec: number;
  onRemove?: () => void;
}> = ({ audioUrl, durationSec, onRemove }) => (
  <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--bg-card-alt)]/70 border border-[var(--border-color)]">
    <audio controls src={audioUrl} className="h-8 flex-1 min-w-[160px]" />
    <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
      {formatDuration(durationSec)}
    </span>
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-500"
        title="Remove voice clip"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    )}
  </div>
);
