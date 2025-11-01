import React from 'react';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { MicrophoneButton } from './components/MicrophoneButton';
import { Conversation } from './components/Conversation';
import { StatusIndicator } from './components/StatusIndicator';

const App: React.FC = () => {
  const { appState, toggleSession, conversation, interimTranscript } =
    useVoiceAssistant();

  return (
    <div className="min-h-screen text-white font-sans flex flex-col items-center justify-between p-4 sm:p-6 bg-gradient-to-br from-amber-50 via-rose-50 to-orange-100 overflow-hidden">
      <header className="w-full text-center z-10 py-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-amber-900/90 tracking-wider">
          Anand Mithaiwala AI
        </h1>
        <p className="text-amber-800/80">
          Your friendly sweet shop assistant
        </p>
      </header>

      <main className="flex-1 flex flex-col w-full max-w-2xl mx-auto overflow-hidden pb-4">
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
