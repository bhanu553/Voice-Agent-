import React from 'react';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { MicrophoneButton } from './components/MicrophoneButton';
import { Conversation } from './components/Conversation';
import { StatusIndicator } from './components/StatusIndicator';

const App: React.FC = () => {
  const { appState, toggleSession, conversation, interimTranscript } =
    useVoiceAssistant();

  const hasContent = conversation.length > 0 || interimTranscript;

  return (
    <div
      className={`min-h-screen text-white font-sans flex flex-col items-center p-4 sm:p-6 bg-gradient-to-br from-amber-50 via-rose-50 to-orange-100 overflow-hidden ${
        !hasContent ? 'justify-center' : ''
      }`}
    >
      <header className="w-full text-center z-10 py-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-amber-900/90 tracking-wider">
          Your Sweet Shop Assistant
        </h1>
      </header>

      <main
        className={`w-full max-w-2xl mx-auto overflow-hidden pb-4 flex flex-col justify-end ${
          hasContent ? 'flex-1' : ''
        }`}
      >
        <Conversation
          conversation={conversation}
          interimTranscript={interimTranscript}
        />
      </main>

      <footer className="w-full flex flex-col items-center justify-center z-10 gap-4">
        <StatusIndicator state={appState} />
        <MicrophoneButton state={appState} onClick={toggleSession} />
      </footer>
    </div>
  );
};

export default App;
