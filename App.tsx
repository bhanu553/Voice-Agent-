import React from 'react';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { MicrophoneButton } from './components/MicrophoneButton';

const App: React.FC = () => {
  const { appState, toggleSession } = useVoiceAssistant();

  return (
    <div className="min-h-screen text-white font-sans flex flex-col items-center justify-center p-4 overflow-hidden">
      <header className="absolute top-0 left-0 right-0 p-4 sm:p-6 text-center z-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-white/80 tracking-wider">
          SweetShop Voice Assistant
        </h1>
      </header>

      <main className="flex-1 flex items-center justify-center w-full">
        <MicrophoneButton state={appState} onClick={toggleSession} />
      </main>
    </div>
  );
};

export default App;