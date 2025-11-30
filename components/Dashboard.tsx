
import React, { useState, useEffect } from 'react';
import { ViewState, DashboardView, ChatSession, Message } from '../types';
import { 
  Search, Plus, LayoutGrid, MessageSquare, Briefcase, 
  Settings, LogOut, Bell, Menu, X, Instagram, Youtube, Mail, Facebook, Github
} from 'lucide-react';
import ChatInterface from './ChatInterface';
import { auth, db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

interface DashboardProps {
  setViewState: (view: ViewState) => void;
}

const INTEGRATIONS = [
  { id: 'meta', name: 'Meta', icon: 'facebook', connected: false, color: 'text-blue-600' },
  { id: 'insta', name: 'Instagram', icon: 'instagram', connected: true, color: 'text-pink-600' },
  { id: 'yt', name: 'YouTube', icon: 'youtube', connected: false, color: 'text-red-600' },
  { id: 'gmail', name: 'Gmail', icon: 'mail', connected: true, color: 'text-red-500' },
];

const TOOLS = [
  { id: 'summarize', name: 'Summarizer', desc: 'Condense long texts instantly', icon: 'file-text' },
  { id: 'code', name: 'Code Helper', desc: 'Debug and write clean code', icon: 'code' },
  { id: 'writer', name: 'Content Writer', desc: 'Blog posts, emails, and more', icon: 'pen-tool' },
  { id: 'planner', name: 'Task Planner', desc: 'Organize your week', icon: 'calendar' },
];

const Dashboard: React.FC<DashboardProps> = ({ setViewState }) => {
  const [currentView, setCurrentView] = useState<DashboardView>('HOME');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [user, setUser] = useState(auth.currentUser);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (!u) {
        setViewState(ViewState.LANDING);
      }
    });
    return () => unsubscribe();
  }, [setViewState]);

  // Fetch Chats from Firestore
  useEffect(() => {
    if (!user) return;

    const chatsRef = collection(db, 'users', user.uid, 'chats');
    const q = query(chatsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedSessions: ChatSession[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatSession[];
      setSessions(fetchedSessions);
    });

    return () => unsubscribe();
  }, [user]);

  const startNewChat = async (initialMessage?: string) => {
    if (!user) return;

    const newSessionData = {
      title: initialMessage ? (initialMessage.slice(0, 30) + (initialMessage.length > 30 ? '...' : '')) : 'New Chat',
      messages: initialMessage ? [{
        id: Date.now().toString(),
        role: 'user',
        content: initialMessage,
        timestamp: Date.now()
      }] : [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    try {
      const docRef = await addDoc(collection(db, 'users', user.uid, 'chats'), newSessionData);
      setActiveSessionId(docRef.id);
      setCurrentView('CHAT');
      if (window.innerWidth < 768) setSidebarOpen(false);
      return docRef.id;
    } catch (error) {
      console.error("Error creating chat:", error);
      return null;
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setViewState(ViewState.LANDING);
  };

  const IntegrationIcon = ({ name, className }: { name: string, className?: string }) => {
     if (name === 'facebook') return <Facebook className={className} />;
     if (name === 'instagram') return <Instagram className={className} />;
     if (name === 'youtube') return <Youtube className={className} />;
     if (name === 'mail') return <Mail className={className} />;
     return <Github className={className} />;
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:relative z-30 w-72 h-full bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out shadow-xl md:shadow-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentView('HOME')} role="button">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="text-white font-black text-xl italic tracking-tighter">J</span>
            </div>
            <span className="font-black text-slate-800 text-xl tracking-tight">JARWIS</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-500 hover:text-slate-800 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-4">
          <button 
            onClick={() => startNewChat()}
            className="w-full flex items-center justify-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            <Plus size={20} />
            <span>New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-3">Menu</h3>
            <div className="space-y-1">
              <NavItem 
                icon={<LayoutGrid size={20} />} 
                label="Dashboard" 
                active={currentView === 'HOME'} 
                onClick={() => { setCurrentView('HOME'); setSidebarOpen(false); }} 
              />
              <NavItem 
                icon={<MessageSquare size={20} />} 
                label="Active Chat" 
                active={currentView === 'CHAT' && !!activeSessionId}
                onClick={() => { 
                   if (!activeSessionId) startNewChat();
                   else setCurrentView('CHAT'); 
                   setSidebarOpen(false); 
                }} 
              />
               <NavItem 
                icon={<Briefcase size={20} />} 
                label="Tools" 
                active={currentView === 'TOOLS'}
                onClick={() => { setCurrentView('TOOLS'); setSidebarOpen(false); }}
              />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-3">Recent</h3>
            <div className="space-y-1">
              {sessions.length > 0 ? (
                sessions.slice(0, 10).map(session => (
                  <button
                    key={session.id}
                    onClick={() => {
                      setActiveSessionId(session.id);
                      setCurrentView('CHAT');
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm rounded-lg truncate transition-all ${
                      activeSessionId === session.id && currentView === 'CHAT'
                        ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {session.title}
                  </button>
                ))
              ) : (
                <div className="px-4 text-sm text-slate-400 italic font-medium">No recent chats</div>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <button className="flex items-center space-x-3 text-slate-600 hover:text-slate-900 px-3 py-2.5 w-full rounded-xl hover:bg-slate-50 transition-colors">
            <Settings size={20} />
            <span className="text-sm font-semibold">Settings</span>
          </button>
          <button 
            onClick={handleSignOut}
            className="flex items-center space-x-3 text-slate-600 hover:text-red-600 px-3 py-2.5 w-full rounded-xl hover:bg-red-50 transition-colors"
          >
            <LogOut size={20} />
            <span className="text-sm font-semibold">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full w-full relative">
        {/* Top Header Mobile */}
        <header className="h-18 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="flex items-center flex-1">
            <button onClick={() => setSidebarOpen(true)} className="md:hidden mr-4 text-slate-600 hover:text-slate-900 p-1">
              <Menu size={24} />
            </button>
            <div className="relative hidden md:block w-full max-w-lg">
              <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search history or commands..." 
                className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 focus:bg-white transition-all"
              />
            </div>
          </div>
          <div className="flex items-center space-x-5 ml-4">
            <button className="text-slate-500 hover:text-slate-700 relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md ring-2 ring-white cursor-pointer hover:shadow-lg transition-shadow">
              {user?.displayName ? user.displayName.substring(0,2).toUpperCase() : user?.email?.substring(0,2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Content Views */}
        <div className="flex-1 overflow-hidden relative bg-slate-50/50">
          {currentView === 'HOME' && (
            <div className="h-full overflow-y-auto p-4 md:p-8">
              <div className="max-w-4xl mx-auto space-y-12">
                {/* Greeting & Quick Ask */}
                <div className="text-center mt-8 md:mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <h1 className="text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">
                    Good morning, {user?.displayName?.split(' ')[0] || 'User'}
                  </h1>
                  <p className="text-slate-500 mb-10 text-lg">What would you like to achieve today?</p>
                  
                  <div className="relative max-w-2xl mx-auto group">
                    <div className="absolute inset-0 bg-blue-200 rounded-2xl blur-xl opacity-20 group-hover:opacity-30 transition-opacity"></div>
                    <input 
                      type="text" 
                      placeholder="Ask JARWIS anything..." 
                      className="relative w-full p-5 pl-7 pr-16 shadow-xl shadow-blue-900/5 border border-white/50 bg-white rounded-2xl text-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all placeholder:text-slate-400"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const val = e.currentTarget.value;
                          if (val.trim()) {
                            startNewChat(val);
                          }
                        }
                      }}
                    />
                    <button className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all hover:scale-105 shadow-md">
                      <Search size={20} />
                    </button>
                  </div>
                </div>

                {/* Tools Grid */}
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
                  <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">Quick Tools</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
                    {TOOLS.map((tool) => (
                      <div key={tool.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group">
                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-50 transition-colors">
                          <LayoutGrid className="text-slate-600 group-hover:text-blue-600" size={24} />
                        </div>
                        <h3 className="font-bold text-slate-900">{tool.name}</h3>
                        <p className="text-xs text-slate-500 mt-2 font-medium">{tool.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Integrations Preview */}
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                  <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">Integrations</h2>
                  <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
                    <div className="flex flex-wrap gap-8 justify-center sm:justify-start">
                      {INTEGRATIONS.map((int) => (
                        <div key={int.id} className="flex flex-col items-center space-y-3 opacity-100 hover:opacity-80 transition-opacity cursor-pointer group">
                          <div className={`w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center border-2 transition-all ${int.connected ? 'border-green-400 bg-green-50 shadow-md shadow-green-200/50' : 'border-slate-100 group-hover:border-blue-200'}`}>
                            <IntegrationIcon name={int.icon} className={`${int.connected ? int.color : 'text-slate-400'} w-7 h-7`} />
                          </div>
                          <span className="text-xs font-bold text-slate-600">{int.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {currentView === 'CHAT' && activeSessionId && (
            <ChatInterface 
              sessionId={activeSessionId}
              initialSession={sessions.find(s => s.id === activeSessionId)}
              onUpdateSession={(updatedSession) => {
                 // The real-time listener in useEffect will handle updates, 
                 // but we can optimistic update local state if needed.
                 // Ideally, ChatInterface should just write to DB.
              }}
            />
          )}

          {currentView === 'TOOLS' && (
            <div className="h-full flex items-center justify-center text-slate-400">
              <div className="text-center">
                <Briefcase size={48} className="mx-auto mb-4 opacity-50" />
                <p className="font-medium">Tools view under construction.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
      active ? 'bg-blue-50 text-blue-700 font-bold shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default Dashboard;
