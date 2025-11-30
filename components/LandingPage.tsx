import React from 'react';
import { ViewState } from '../types';
import { Sparkles, ArrowRight, Shield, Zap, Globe, BookOpen } from 'lucide-react';

interface LandingPageProps {
  setViewState: (view: ViewState) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ setViewState }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-3 group cursor-pointer" onClick={() => setViewState(ViewState.LANDING)}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30 transition-transform group-hover:scale-105">
            <span className="text-white font-black text-xl italic tracking-tighter">J</span>
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tight">JARWIS</span>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setViewState(ViewState.SIGN_IN)}
            className="text-slate-600 hover:text-slate-900 font-semibold px-4 py-2 transition-colors"
          >
            Sign In
          </button>
          <button 
            onClick={() => setViewState(ViewState.SIGN_UP)}
            className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-semibold transition-all hover:shadow-lg hover:-translate-y-0.5"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-4xl mx-auto mt-12 mb-20">
        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold mb-8 border border-blue-100 shadow-sm">
          <Sparkles size={16} className="mr-2 text-blue-600" />
          <span>Your personal AI engine</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-[1.1]">
          Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">JARWIS.</span> <br className="hidden md:block" />
          Your everyday intelligence.
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed font-medium">
          Ask anything and get clear, fast, and reliable answers. Learn, work, plan, create, and explore with one powerful assistant.
        </p>
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
          <button 
            onClick={() => setViewState(ViewState.SIGN_UP)}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 hover:shadow-xl shadow-blue-500/25 flex items-center justify-center"
          >
            Get Started <ArrowRight className="ml-2" size={20} />
          </button>
          <button 
            onClick={() => setViewState(ViewState.SIGN_IN)}
            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl font-bold text-lg transition-all hover:border-slate-300 hover:shadow-md"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Features Grid */}
      <section className="bg-slate-50 py-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">Why choose JARWIS?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">
              You get a single AI that can search, think, plan, and create. No clutter. No confusion.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<Zap className="text-amber-500" />}
              title="Instant Answers"
              desc="Type your question. JARWIS responds with clean and direct information immediately."
            />
            <FeatureCard 
              icon={<Globe className="text-blue-500" />}
              title="Smart Search"
              desc="Works like your personal Google. Clear results without the noise and ads."
            />
            <FeatureCard 
              icon={<Shield className="text-emerald-500" />}
              title="Connected World"
              desc="Guides integration with your favorite platforms securely and efficiently."
            />
             <FeatureCard 
              icon={<BookOpen className="text-purple-500" />}
              title="Study & Work"
              desc="Write, summarize, explain, code, and plan — all in one simple dashboard."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-12 px-6 border-t border-slate-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
          <div className="mb-4 md:mb-0 flex items-center">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center mr-3">
               <span className="text-white font-black text-sm italic tracking-tighter">J</span>
            </div>
            <span className="font-bold text-slate-900 text-lg mr-2 tracking-tight">JARWIS</span>
            <span className="text-slate-400">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex space-x-8 font-medium">
            <a href="#" className="hover:text-blue-600 transition-colors">About</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Help</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
    <div className="bg-slate-50 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
      {React.cloneElement(icon as React.ReactElement<any>, { size: 28 })}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
    <p className="text-slate-600 leading-relaxed">{desc}</p>
  </div>
);

export default LandingPage;