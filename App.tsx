import React, { useState, useRef, useEffect } from 'react';
import { Message } from './types';
import { generatePlan, generateCode, generateReview, generateRefinedCode } from './services/geminiService';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import AgentStatus from './components/AgentStatus';

const examplePrompts = [
    "Create a responsive pricing table component with three tiers.",
    "Build a login form with email and password fields, including validation.",
    "Generate a simple to-do list application where I can add and remove tasks.",
    "Design a weather card component that displays temperature and an icon."
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [agentStage, setAgentStage] = useState<{ number: number; text: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, agentStage]);

  const handleSend = async (prompt: string) => {
    setIsLoading(true);
    setAgentStage({ number: 0, text: 'Thinking...' });

    const history = [...messages];
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Stage 1: Planning
      setAgentStage({ number: 1, text: 'Planning agent is creating a blueprint...' });
      const plan = await generatePlan(prompt, history);
      if (plan.startsWith('Error:')) throw new Error('Failed during the planning phase.');

      // Stage 2: Initial Coding
      setAgentStage({ number: 2, text: 'Coding agent is writing initial code...' });
      const initialCode = await generateCode(prompt, plan, history);
      if (initialCode.includes('// Error:')) throw new Error('Failed during initial code generation.');

      // Stage 3: Code Review
      setAgentStage({ number: 3, text: 'Reviewer agent is analyzing the code...' });
      const review = await generateReview(prompt, plan, initialCode, history);
      if (review.startsWith('Error:')) throw new Error('Failed during the code review phase.');

      let finalCode = initialCode;
      
      // Stage 4: Refinement (if necessary)
      if (review.trim() !== "The code looks good as is.") {
        setAgentStage({ number: 4, text: 'Refinement agent is improving the code...' });
        finalCode = await generateRefinedCode(prompt, plan, initialCode, review, history);
        if (finalCode.includes('// Error:')) throw new Error('Failed during code refinement.');
      } else {
        setAgentStage({ number: 4, text: 'Code review passed. Finalizing...' });
      }

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: '', // Use structured fields instead
        plan: plan,
        code: finalCode,
        review: review,
      };

      setMessages(prev => [...prev, agentMessage]);

    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: `An error occurred during the process: ${error instanceof Error ? error.message : String(error)}`,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setAgentStage(null);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-200 font-sans">
        <header className="p-4 text-center border-b border-slate-700 shadow-md">
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                Autonomous Coding Agent
            </h1>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                {messages.length === 0 && !isLoading && (
                    <div className="text-center text-slate-400 mt-16 animate-fade-in">
                        <div className="inline-block p-4 bg-slate-800 rounded-full mb-4">
                           <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
                        </div>
                        <h2 className="text-xl font-semibold text-slate-300">Welcome!</h2>
                        <p className="mb-8">Describe what you want to build, or try an example:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            {examplePrompts.map((prompt) => (
                                <button
                                    key={prompt}
                                    onClick={() => handleSend(prompt)}
                                    className="p-4 bg-slate-800/50 border border-slate-700 rounded-lg hover:bg-slate-800 hover:border-cyan-500/50 transition-all text-sm"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {messages.map((msg) => (
                    <ChatMessage key={msg.id} message={msg} />
                ))}
                {isLoading && agentStage && (
                   <AgentStatus currentStage={agentStage.number} statusText={agentStage.text} />
                )}
                <div ref={messagesEndRef} />
            </div>
        </main>
        
        <footer className="sticky bottom-0 bg-slate-900/80 backdrop-blur-sm border-t border-slate-800">
            <ChatInput onSubmit={handleSend} isLoading={isLoading} />
        </footer>
    </div>
  );
};

export default App;
