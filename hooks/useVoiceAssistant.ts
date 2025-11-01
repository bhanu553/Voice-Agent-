

import { useState, useRef, useCallback, useEffect } from 'react';
// FIX: Removed non-exported 'LiveSession' type from import.
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { createPcmBlob, decode, decodeAudioData } from '../services/audioUtils';
import { SYSTEM_INSTRUCTION } from '../constants';
import { AppState, ChatMessage } from '../types';

export const useVoiceAssistant = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [conversation, setConversation] = useState<ChatMessage[]>([]);
  const [interimTranscript, setInterimTranscript] = useState('');

  const aiRef = useRef<GoogleGenAI | null>(null);
  // FIX: Changed 'LiveSession' to 'any' as it is not an exported type.
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const sessionRef = useRef<any | null>(null);

  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');

  const appStateRef = useRef(appState);
  useEffect(() => {
    appStateRef.current = appState;
  }, [appState]);

  const initializeApi = useCallback(() => {
    if (!aiRef.current) {
      if (!process.env.API_KEY) {
        console.error('API_KEY environment variable not set.');
        setAppState('error');
        return null;
      }
      aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return aiRef.current;
  }, []);

  const playAudioBuffer = useCallback((audioBuffer: AudioBuffer) => {
    const outputContext = outputAudioContextRef.current;
    if (!outputContext) return;

    if (appStateRef.current !== 'speaking') {
      setAppState('speaking');
    }

    const source = outputContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(outputContext.destination);
    activeSourcesRef.current.add(source);

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0) {
        setAppState('listening');
      }
    };

    const currentTime = outputContext.currentTime;
    nextStartTimeRef.current = Math.max(
      currentTime,
      nextStartTimeRef.current
    );
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += audioBuffer.duration;
  }, []);

  const handleMessage = useCallback(async (message: LiveServerMessage) => {
    if (message.serverContent?.inputTranscription) {
      currentInputTranscriptionRef.current +=
        message.serverContent.inputTranscription.text;
      setInterimTranscript(currentInputTranscriptionRef.current);
    }

    if (message.serverContent?.outputTranscription) {
      currentOutputTranscriptionRef.current +=
        message.serverContent.outputTranscription.text;
    }

    const base64Audio =
      message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
    if (base64Audio && outputAudioContextRef.current) {
      const audioBytes = decode(base64Audio);
      const audioBuffer = await decodeAudioData(
        audioBytes,
        outputAudioContextRef.current,
        24000,
        1
      );
      playAudioBuffer(audioBuffer);
    }

    if (message.serverContent?.turnComplete) {
      const userMessage = currentInputTranscriptionRef.current.trim();
      const modelMessage = currentOutputTranscriptionRef.current.trim();
      
      console.log(`Turn complete. User: "${userMessage}", Model: "${modelMessage}"`);
      
      setConversation((prev) => {
        const newConversation = [...prev];
        if (userMessage) {
          newConversation.push({
            id: `user-${Date.now()}`,
            role: 'user',
            text: userMessage,
          });
        }
        if (modelMessage) {
          newConversation.push({
            id: `model-${Date.now()}`,
            role: 'model',
            text: modelMessage,
          });
        }
        return newConversation;
      });

      currentInputTranscriptionRef.current = '';
      currentOutputTranscriptionRef.current = '';
      setInterimTranscript('');
    }

    if (message.serverContent?.interrupted) {
      activeSourcesRef.current.forEach((source) => source.stop());
      activeSourcesRef.current.clear();
      nextStartTimeRef.current = 0;
    }
  }, [playAudioBuffer]);

  const startSession = useCallback(async () => {
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      console.error('Audio recording is not supported in this environment.');
      setAppState('error');
      return;
    }

    setAppState('initializing');
    setConversation([]);
    setInterimTranscript('');
    const ai = initializeApi();
    if (!ai) return;

    inputAudioContextRef.current = new (window.AudioContext ||
      (window as any).webkitAudioContext)({ sampleRate: 16000 });
    outputAudioContextRef.current = new (window.AudioContext ||
      (window as any).webkitAudioContext)({ sampleRate: 24000 });
    nextStartTimeRef.current = 0;

    try {
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            const source = inputAudioContextRef.current!.createMediaStreamSource(
              micStreamRef.current!
            );
            scriptProcessorRef.current =
              inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);

            scriptProcessorRef.current.onaudioprocess = (
              audioProcessingEvent
            ) => {
              const inputData =
                audioProcessingEvent.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromiseRef.current?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(
              inputAudioContextRef.current!.destination
            );
            
            setAppState('listening');
          },
          onmessage: handleMessage,
          onerror: (e: ErrorEvent) => {
            console.error('Session error:', e);
            setAppState('error');
          },
          onclose: () => {
            console.log('Session closed.');
            setAppState('idle');
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      });

      sessionRef.current = await sessionPromiseRef.current;
    } catch (error) {
      console.error('Failed to start session:', error);
      setAppState('error');
    }
  }, [initializeApi, handleMessage]);

  const closeSession = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    sessionPromiseRef.current = null;

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }

    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }

    activeSourcesRef.current.forEach((source) => source.stop());
    activeSourcesRef.current.clear();
    setConversation([]);
    setInterimTranscript('');
    setAppState('idle');
  }, []);

  const interruptAndListen = useCallback(() => {
    activeSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch (e) {
        console.warn('Source already stopped', e);
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    currentOutputTranscriptionRef.current = '';
    setAppState('listening');
  }, []);

  const toggleSession = useCallback(() => {
    if (appState === 'speaking') {
      interruptAndListen();
    } else if (appState === 'idle' || appState === 'error') {
      startSession();
    } else {
      closeSession();
    }
  }, [appState, startSession, closeSession, interruptAndListen]);

  useEffect(() => {
    return () => {
      closeSession();
    };
  }, [closeSession]);

  return { appState, toggleSession, conversation, interimTranscript };
};
