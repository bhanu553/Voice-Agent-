
import React, { useRef, useEffect } from 'react';
import { ChatMessage } from '../types';

interface ConversationProps {
  conversation: ChatMessage[];
  interimTranscript: string;
}

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow-lg ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-gray-700 text-gray-200 rounded-bl-none'
        }`}
      >
        <p className="text-base">{message.text}</p>
      </div>
    </div>
  );
};

const InterimBubble: React.FC<{ text: string }> = ({ text }) => {
    return (
      <div className="flex justify-end mb-4">
        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow-lg bg-blue-900/70 text-gray-400 rounded-br-none italic">
          <p className="text-base">{text}</p>
        </div>
      </div>
    );
  };

export const Conversation: React.FC<ConversationProps> = ({ conversation, interimTranscript }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation, interimTranscript]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto pr-2">
      {conversation.map((msg) => (
        <ChatBubble key={msg.id} message={msg} />
      ))}
      {interimTranscript && <InterimBubble text={interimTranscript} />}
    </div>
  );
};
