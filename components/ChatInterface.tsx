
import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatSession, Feedback } from '../types';
import { Send, User, Bot, Loader2, ThumbsUp, ThumbsDown, X, Check } from 'lucide-react';
import { createChat, sendMessageStream } from '../services/geminiService';
import { Chat } from '@google/genai';
import ReactMarkdown from 'react-markdown';
import { auth, db } from '../services/firebase';
import { doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';

interface ChatInterfaceProps {
  sessionId: string;
  initialSession?: ChatSession;
  onUpdateSession: (session: ChatSession) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ sessionId, initialSession, onUpdateSession }) => {
  const [messages, setMessages] = useState<Message[]>(initialSession?.messages || []);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);
  const [activeFeedbackId, setActiveFeedbackId] = useState<string | null>(null);
  const [feedbackInput, setFeedbackInput] = useState('');
  const user = auth.currentUser;
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Sync local messages when initialSession changes (from Firestore updates)
  useEffect(() => {
    if (initialSession) {
      setMessages(initialSession.messages);
    }
  }, [initialSession]);

  // Initialize Chat Instance with History
  useEffect(() => {
    let history: Message[] = [];
    const msgs = initialSession?.messages || [];

    const isPendingResponse = msgs.length > 0 && msgs.length % 2 !== 0 && msgs[msgs.length - 1].role === 'user';
    
    if (isPendingResponse) {
        history = msgs.slice(0, -1);
    } else {
        history = msgs;
    }

    const chat = createChat(history);
    setChatInstance(chat);
    
    // Check if we need to trigger a pending response (e.g. newly created chat from Dashboard)
    if (isPendingResponse && !isLoading) {
        const lastMsg = msgs[msgs.length - 1];
        if (lastMsg.role === 'user') {
            handleBotResponse(lastMsg.content, msgs);
        }
    }
    
    setActiveFeedbackId(null);
    setFeedbackInput('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]); 

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeFeedbackId, isLoading]);

  const saveMessagesToFirestore = async (newMessages: Message[]) => {
    if (!user || !sessionId) return;
    try {
        const chatRef = doc(db, 'users', user.uid, 'chats', sessionId);
        await updateDoc(chatRef, {
            messages: newMessages,
            updatedAt: Date.now()
        });
    } catch (e) {
        console.error("Failed to save to Firestore", e);
    }
  };

  const handleBotResponse = async (prompt: string, currentHistory: Message[]) => {
    if (!chatInstance) return;
    
    setIsLoading(true);
    const botMsgId = Date.now().toString();
    
    // Optimistic placeholder
    const botMessagePlaceholder: Message = {
        id: botMsgId,
        role: 'model',
        content: '',
        timestamp: Date.now(),
        isStreaming: true
    };
    
    setMessages(prev => [...prev, botMessagePlaceholder]); // Update UI immediately

    let fullText = '';
    
    try {
        const stream = sendMessageStream(chatInstance, prompt);
        
        for await (const chunk of stream) {
            fullText += chunk;
            setMessages(prev => {
                const newMessages = [...prev];
                const index = newMessages.findIndex(m => m.id === botMsgId);
                if (index !== -1) {
                    newMessages[index] = { ...newMessages[index], content: fullText };
                }
                return newMessages;
            });
        }
    } catch (e) {
        console.error(e);
        fullText = "Sorry, something went wrong.";
    } finally {
         // Final update to remove streaming flag and save to DB
         const finalBotMsg = { ...botMessagePlaceholder, isStreaming: false, content: fullText };
         const finalHistory = [...currentHistory, finalBotMsg];
         
         setMessages(finalHistory);
         setIsLoading(false);
         await saveMessagesToFirestore(finalHistory);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    const text = inputValue;
    setInputValue('');

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    
    // Save User message immediately
    await saveMessagesToFirestore(newHistory);

    await handleBotResponse(text, newHistory);
  };

  const handleFeedback = (msgId: string, rating: 'up' | 'down') => {
    const feedback: Feedback = { rating };
    updateMessageFeedback(msgId, feedback);

    if (rating === 'down') {
        setActiveFeedbackId(msgId);
        setFeedbackInput('');
    } else {
        if (activeFeedbackId === msgId) setActiveFeedbackId(null);
    }
  };

  const submitFeedbackReason = (msgId: string) => {
    const msg = messages.find(m => m.id === msgId);
    if (msg && msg.feedback) {
        updateMessageFeedback(msgId, { ...msg.feedback, reason: feedbackInput });
    }
    setActiveFeedbackId(null);
  };

  const updateMessageFeedback = async (msgId: string, feedback: Feedback) => {
    const newMessages = messages.map(m => 
        m.id === msgId ? { ...m, feedback } : m
    );
    setMessages(newMessages);
    await saveMessagesToFirestore(newMessages);
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
        {messages.length === 0 ? (
           <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60 animate-in fade-in zoom-in duration-500">
             <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center mb-6 shadow-xl shadow-blue-500/20">
               <span className="text-white font-black text-3xl italic tracking-tighter">J</span>
             </div>
             <p className="font-medium text-lg">Start a conversation with JARWIS</p>
           </div>
        ) : (
            messages.map((msg, idx) => (
                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`flex max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center mt-1 shadow-md ${
                            msg.role === 'user' 
                            ? 'bg-slate-200 text-slate-600 ml-3 md:ml-4' 
                            : 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white mr-3 md:mr-4'
                        }`}>
                            {msg.role === 'user' ? <User size={20} /> : <span className="font-black text-sm md:text-base italic tracking-tighter">J</span>}
                        </div>
                        
                        {/* Bubble */}
                        <div className={`p-4 md:p-5 rounded-2xl shadow-sm border text-sm md:text-base leading-relaxed ${
                            msg.role === 'user' 
                            ? 'bg-blue-600 text-white border-blue-600 rounded-tr-none shadow-blue-500/10' 
                            : 'bg-white text-slate-800 border-slate-100 rounded-tl-none shadow-slate-200/50'
                        }`}>
                            {msg.role === 'model' ? (
                                <div className="prose prose-sm md:prose-base prose-slate max-w-none dark:prose-invert">
                                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                                    {msg.isStreaming && <span className="inline-block w-2 h-4 ml-1 bg-blue-400 animate-pulse" />}
                                </div>
                            ) : (
                                <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                            )}
                        </div>
                    </div>

                    {/* Feedback UI (Only for Model) */}
                    {msg.role === 'model' && !msg.isStreaming && (
                        <div className="flex flex-col items-start ml-12 md:ml-16 mt-2 max-w-[75%]">
                            <div className="flex items-center space-x-2">
                                <button 
                                    onClick={() => handleFeedback(msg.id, 'up')}
                                    className={`p-1.5 rounded-full transition-colors ${msg.feedback?.rating === 'up' ? 'text-green-600 bg-green-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                                    title="Good response"
                                >
                                    <ThumbsUp size={14} />
                                </button>
                                <button 
                                    onClick={() => handleFeedback(msg.id, 'down')}
                                    className={`p-1.5 rounded-full transition-colors ${msg.feedback?.rating === 'down' ? 'text-red-500 bg-red-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                                    title="Bad response"
                                >
                                    <ThumbsDown size={14} />
                                </button>
                                {msg.feedback?.rating === 'up' && <span className="text-xs text-green-600 font-bold">Thanks!</span>}
                            </div>

                            {/* Feedback Reason Input */}
                            {activeFeedbackId === msg.id && (
                                <div className="mt-2 w-full bg-slate-50 border border-slate-200 rounded-lg p-3 animate-in fade-in slide-in-from-top-2 duration-200 shadow-sm">
                                    <p className="text-xs text-slate-500 mb-2 font-bold">What went wrong?</p>
                                    <textarea 
                                        value={feedbackInput}
                                        onChange={(e) => setFeedbackInput(e.target.value)}
                                        className="w-full text-sm p-2.5 border border-slate-200 rounded-md bg-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 mb-2 transition-all"
                                        placeholder="Brief explanation..."
                                        rows={2}
                                    />
                                    <div className="flex justify-end space-x-2">
                                        <button 
                                            onClick={() => setActiveFeedbackId(null)}
                                            className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700"
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            onClick={() => submitFeedbackReason(msg.id)}
                                            className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm"
                                        >
                                            Submit
                                        </button>
                                    </div>
                                </div>
                            )}
                            
                            {/* Display Saved Feedback Reason if exists */}
                            {msg.feedback?.rating === 'down' && msg.feedback.reason && activeFeedbackId !== msg.id && (
                                <div className="mt-1 text-xs text-slate-400 italic flex items-center font-medium">
                                    <Check size={10} className="mr-1" /> Feedback submitted
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-white border-t border-slate-100 w-full max-w-4xl mx-auto">
        <div className="relative flex items-end bg-slate-50 border border-slate-200 rounded-2xl shadow-sm focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 focus-within:bg-white transition-all duration-300">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                }
            }}
            placeholder="Ask JARWIS..."
            className="w-full bg-transparent border-none p-4 md:p-5 min-h-[64px] max-h-[200px] resize-none focus:ring-0 text-slate-800 placeholder-slate-400 text-base"
            rows={1}
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="p-3 mb-2.5 mr-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
          </button>
        </div>
        <div className="text-center mt-3">
           <p className="text-xs text-slate-400 font-medium">JARWIS can make mistakes. Check important info.</p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
