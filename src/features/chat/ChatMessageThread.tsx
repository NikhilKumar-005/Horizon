import React from 'react';
import { motion } from 'framer-motion';

export interface ChatThreadMessage {
  id: string;
  sender: 'user' | 'persona';
  text: string;
  timestamp: string;
  source?: 'llm' | 'scripted';
}

interface ChatMessageThreadProps {
  messages: ChatThreadMessage[];
  anchorName: string;
  candidateName: string;
  typing: boolean;
  reducedMotion: boolean;
  threadEndRef: React.RefObject<HTMLDivElement>;
}

export const ChatMessageThread: React.FC<ChatMessageThreadProps> = ({
  messages,
  anchorName,
  candidateName,
  typing,
  reducedMotion,
  threadEndRef,
}) => {
  return (
    <div
      aria-live="polite"
      className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6 max-h-[430px] min-h-[260px]"
    >
      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[rgba(243,238,230,0.16)] bg-[rgba(7,9,15,0.52)] p-6 text-center space-y-2">
          <p className="font-editorial text-xl text-[#F3EEE6]">Start an unhurried first thread</p>
          <p className="mx-auto max-w-[44ch] text-xs leading-relaxed text-[#A8B1BE]">
            Tap one of the grounded conversation starters below or type naturally —{' '}
            {candidateName} only replies using details from their fictional Horizon Demo University
            profile.
          </p>
        </div>
      ) : (
        messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <motion.div
              key={m.id}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`group flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'border border-[rgba(235,107,58,0.4)] bg-[rgba(235,107,58,0.16)] text-[#F3EEE6]'
                    : 'border border-[rgba(52,209,191,0.28)] bg-[rgba(7,9,15,0.8)] text-[#F3EEE6]'
                }`}
              >
                <p className="font-tech mb-1 text-[0.58rem] uppercase tracking-[0.12em] text-[#A8B1BE]">
                  {isUser ? anchorName : candidateName}
                  {!isUser && m.source && (
                    <span className="ml-2 text-[#6FB8B0]">
                      · {m.source === 'llm' ? 'Live simulated' : 'Offline scripted'}
                    </span>
                  )}
                </p>
                <p>{m.text}</p>
              </div>
              <span className="mt-1 px-1 font-tech text-[0.58rem] text-[#7C8798] opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                {m.timestamp}
              </span>
            </motion.div>
          );
        })
      )}

      {messages.length >= 6 && (
        <div
          role="note"
          className="mx-auto max-w-[46ch] rounded-2xl border border-[rgba(234,180,122,0.3)] bg-[rgba(234,180,122,0.08)] px-4 py-2.5 text-center text-xs text-[#EAB47A]"
        >
          In the real HORIZON, this is where you’d decide to meet for coffee or a study session.
        </div>
      )}

      {typing && (
        <div
          role="status"
          aria-label={`${candidateName} is typing`}
          className="flex items-start"
        >
          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-[rgba(52,209,191,0.24)] bg-[rgba(7,9,15,0.8)] px-4 py-3">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={
                  reducedMotion ? undefined : { opacity: [0.35, 1, 0.35], y: [0, -2.5, 0] }
                }
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: dot * 0.16,
                }}
                className="h-2 w-2 rounded-full bg-[#34D1BF]"
              />
            ))}
          </div>
        </div>
      )}

      <div ref={threadEndRef} />
    </div>
  );
};
