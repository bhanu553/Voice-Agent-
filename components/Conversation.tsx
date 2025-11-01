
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
        className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow ${
          isUser
            ? 'bg-rose-100 text-rose-900 rounded-br-none'
            : 'bg-white text-amber-900 rounded-bl-none'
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
        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow bg-rose-50 text-rose-700 rounded-br-none opacity-70 italic">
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
      <div className="flex justify-start mb-4">
        <div className="max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl shadow bg-white text-amber-900 rounded-bl-none">
          <p className="text-base">Namaste! How can I help you choose some delicious sweets today?</p>
        </div>
      </div>
      {conversation.map((msg) => (
        <ChatBubble key={msg.id} message={msg} />
      ))}
      {interimTranscript && <InterimBubble text={interimTranscript} />}
    </div>
  );
};
