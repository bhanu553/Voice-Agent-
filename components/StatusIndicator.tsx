
import React from 'react';
import { AppState } from '../types';

interface StatusIndicatorProps {
  state: AppState;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ state }) => {
  const statusMap: Record<AppState, string> = {
    idle: 'Tap the button to start',
    initializing: 'Connecting...',
    listening: 'Listening...',
    speaking: 'Anand is replying...',
    error: 'Connection error. Please try again.',
  };

  return <div className="text-center text-amber-700 h-6">{statusMap[state]}</div>;
};
