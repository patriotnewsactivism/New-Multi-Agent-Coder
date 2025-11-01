import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import CodeBlock from './CodeBlock';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isAgent = message.role === 'agent';

  const AgentIcon = () => (
    <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
    </div>
  );

  const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
     <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-200"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    </div>
  );

  const MarkdownRenderer = ({ content }: { content: string }) => (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      className="prose prose-invert prose-p:my-2 prose-headings:my-4 prose-ol:my-2 prose-ul:my-2 max-w-none"
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const codeContent = String(children).replace(/\n$/, '');
          return !inline && match ? (
            <CodeBlock language={match[1]} value={codeContent} />
          ) : (
            <code className="bg-slate-700 rounded px-1 py-0.5 font-mono text-sm text-cyan-300" {...props}>
              {children}
            </code>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );

  return (
    <div className={`flex items-start gap-4 my-6 ${!isAgent && 'flex-row-reverse'}`}>
      {isAgent ? <AgentIcon /> : <UserIcon />}
      <div className={`w-full max-w-3xl rounded-lg overflow-hidden ${isAgent ? 'bg-slate-800 border border-slate-700' : 'bg-blue-900/50'}`}>
        
        {message.role === 'user' && (
            <div className="p-4">
                <MarkdownRenderer content={message.content} />
            </div>
        )}

        {isAgent && (
          <div>
            {message.plan && (
              <div className="p-4">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-300 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z"/><path d="M14 4.5V2a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5v2.5"/><path d="M8 10h8"/><path d="M8 14h8"/><path d="M8 18h4"/></svg>
                  Implementation Plan
                </h3>
                <MarkdownRenderer content={message.plan} />
              </div>
            )}
            {message.review && (
              <div className="bg-slate-900/30 border-y border-slate-700 p-4">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-300 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="m9 11-4 4L1 11"/><path d="M22 13h-4a4 4 0 0 0-4 4v1"/><path d="M3 13a4 4 0 0 0 4-4V3.5a2.5 2.5 0 0 1 5 0V5"/></svg>
                  Code Review
                </h3>
                <MarkdownRenderer content={message.review} />
              </div>
            )}
            {message.code && (
              <div className="p-4 bg-black/20">
                <h3 className="flex items-center gap-2 text-base font-semibold text-slate-300 mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
                  Generated Code
                </h3>
                <MarkdownRenderer content={message.code} />
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default ChatMessage;
