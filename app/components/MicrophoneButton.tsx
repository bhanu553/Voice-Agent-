
import React from 'react';
import { AppState } from '../types';
import { MicIcon, LoadingDots } from './Icons';

interface MicrophoneButtonProps {
  state: AppState;
  onClick: () => void;
}

export const MicrophoneButton: React.FC<MicrophoneButtonProps> = ({ state, onClick }) => {
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isIdle = state === 'idle' || state === 'error';
  const isInitializing = state === 'initializing';
  const isActive = isListening || isSpeaking || isInitializing;

  const buttonBaseClasses =
    'relative rounded-full text-white shadow-2xl transition-all duration-300 ease-in-out focus:outline-none flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48';

  let buttonColor = 'bg-blue-900/80';
  let glowClasses = 'shadow-[0_0_25px_8px] shadow-blue-500/40';

  if (isListening) {
    buttonColor = 'bg-purple-600/80';
    glowClasses = 'shadow-[0_0_30px_10px] shadow-purple-500/60';
  }
  if (isSpeaking) {
    buttonColor = 'bg-teal-600/80';
    glowClasses = 'shadow-[0_0_30px_10px] shadow-teal-500/60';
  }
  if (isInitializing) {
    buttonColor = 'bg-gray-700/80';
    glowClasses = 'shadow-[0_0_30px_10px] shadow-gray-500/50';
  }
  if (isIdle) buttonColor += ' hover:bg-blue-800/80';

  let icon = <MicIcon className="w-16 h-16" />;
  if (isInitializing) icon = <LoadingDots />;
  if (isActive && !isInitializing) {
    icon = <div className="w-10 h-10 bg-white/90 rounded-full shadow-md" />;
  }

  return (
    <div className="relative flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48">
      {isSpeaking && (
        <>
          <div className="absolute w-full h-full rounded-full border-2 border-teal-400/80 animate-radiate [animation-delay:-1s]"></div>
          <div className="absolute w-full h-full rounded-full border-2 border-teal-400/50 animate-radiate"></div>
        </>
      )}

      {isListening && (
        <span className="absolute inline-flex h-full w-full rounded-full bg-purple-400 animate-ping opacity-75"></span>
      )}

      <button
        onClick={onClick}
        className={`${buttonBaseClasses} ${buttonColor} ${glowClasses}`}
        aria-label={isActive ? 'Stop conversation' : 'Start conversation'}
        disabled={isInitializing}
      >
        <div className="relative z-10">{icon}</div>
      </button>
    </div>
  );
};
