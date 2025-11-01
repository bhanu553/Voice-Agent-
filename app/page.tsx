
'use client';

import React from 'react';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { MicrophoneButton } from './components/MicrophoneButton';
import { Conversation } from './components/Conversation';
import { StatusIndicator } from './components/StatusIndicator';

export default function VoiceAssistantPage() {
  const { appState, toggleSession, conversation, interimTranscript } =
    useVoiceAssistant();

  const hasContent = conversation.length > 0 || interimTranscript;

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center p-4 sm:p-6 text-white font-sans bg-gradient-to-br from-gray-900 via-purple-950 to-blue-950 overflow-hidden ${
        !hasContent ? 'justify-center' : 'justify-between'
      }`}
    >
      <header className="w-full text-center z-10 py-2 transition-all duration-500">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-wider">
          SweetShop Voice Assistant
        </h1>
        {!hasContent && (
          <p className="text-lg text-gray-300 mt-2">
            Tap the mic to talk to your mithai assistant
          </p>
        )}
      </header>

      <main
        className={`w-full max-w-2xl mx-auto flex flex-col justify-end transition-opacity duration-500 ${
          hasContent ? 'flex-1 min-h-0 opacity-100' : 'h-0 opacity-0'
        }`}
      >
        {hasContent && (
          <Conversation
            conversation={conversation}
            interimTranscript={interimTranscript}
          />
        )}
      </main>

      <footer className="w-full flex flex-col items-center justify-center z-10 gap-4 pt-8">
        <MicrophoneButton state={appState} onClick={toggleSession} />
        <StatusIndicator state={appState} />
      </footer>
    </div>
  );
}
