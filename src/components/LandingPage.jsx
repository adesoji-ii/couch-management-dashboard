import React, { useState } from 'react';
import { LogIn, GraduationCap, Briefcase, Trophy, Menu, X } from 'lucide-react';

export default function LandingPage({ navigateTo, currentUser, handleLogout, competitionStage }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen p-4 md:p-6 overflow-x-hidden">
      <header className="w-full max-w-6xl mx-auto flex justify-between items-center mb-10 md:mb-16 relative z-50">
        <div className="text-2xl md:text-3xl font-black text-[#133C55] tracking-tight">COUCH</div>

        <div className="hidden md:block">
          {currentUser ? (
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-gray-600">Hi, {currentUser.name}</span>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">Logout</button>
              <button onClick={() => {
                if (currentUser.role === 'admin') navigateTo('admin');
                else if (currentUser.role === 'judge') navigateTo('judge');
                else if (currentUser.role === 'mentor') navigateTo('mentor');
                else navigateTo('dashboard');
              }} className="px-5 py-2 bg-[#F9A826] text-[#133C55] font-bold rounded-lg hover:bg-yellow-400 transition-colors">
                Go to Dashboard
              </button>
            </div>
          ) : (
            <button onClick={() => navigateTo('login')} className="flex items-center gap-2 px-5 py-2 border-2 border-[#133C55] text-[#133C55] font-bold rounded-lg hover:bg-blue-50 transition-colors">
              <LogIn size={18} /> Login
            </button>
          )}
        </div>

        <button className="md:hidden text-[#133C55] p-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        {isMobileMenuOpen && (
          <div className="absolute top-full right-0 mt-4 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 flex flex-col gap-4 md:hidden">
            {currentUser ? (
              <>
                <p className="text-sm font-bold text-gray-600 border-b pb-2">Hi, {currentUser.name}</p>
                <button onClick={() => {
                    if (currentUser.role === 'admin') navigateTo('admin');
                    else if (currentUser.role === 'judge') navigateTo('judge');
                    else if (currentUser.role === 'mentor') navigateTo('mentor');
                    else navigateTo('dashboard');
                  }} className="w-full py-3 bg-[#F9A826] text-[#133C55] font-bold rounded-lg text-center">Dashboard</button>
                <button onClick={handleLogout} className="w-full py-3 bg-gray-100 text-red-600 font-bold rounded-lg text-center">Logout</button>
              </>
            ) : (
              <button onClick={() => navigateTo('login')} className="w-full py-3 border-2 border-[#133C55] text-[#133C55] font-bold rounded-lg flex justify-center items-center gap-2">
                <LogIn size={18} /> Login
              </button>
            )}
          </div>
        )}
      </header>

      <div className="max-w-3xl w-full mx-auto text-center flex-1 flex flex-col justify-center pb-12 md:pb-20">
        {competitionStage === 6 && (
          <div onClick={() => navigateTo('showcase')} className="mb-8 md:mb-12 p-6 md:p-8 bg-gradient-to-r from-[#F9A826] to-yellow-500 rounded-2xl shadow-2xl cursor-pointer transform hover:scale-105 transition-transform relative overflow-hidden group mx-4 md:mx-0">
            <Trophy size={48} className="mx-auto text-[#133C55] mb-4" />
            <h2 className="text-2xl md:text-3xl font-black text-[#133C55] mb-2">Grand Finale Showcase is Live!</h2>
            <p className="text-[#133C55] font-medium text-sm md:text-lg">Explore the top innovations and winning pitches.</p>
          </div>
        )}

        <h1 className="text-4xl md:text-6xl font-black text-[#133C55] mb-4 leading-tight px-2">
          Coderina University Challenge
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-10 md:mb-12 px-4">
          Empowering Nigerian students to build scalable tech solutions for real-world problems.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 px-4 md:px-0">
          <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg border-t-4 border-[#F9A826] flex flex-col h-full">
            <div className="w-16 h-16 bg-[#133C55] text-white rounded-full flex items-center justify-center mx-auto mb-4">
              <GraduationCap size={32} />
            </div>
            <h2 className="text-xl md:text-2xl font-bold mb-2">Student Teams</h2>
            <p className="text-gray-600 mb-6 flex-1 text-sm md:text-base">Form a team of 3 to 5 students, pitch your idea, and build a prototype.</p>
            <button onClick={() => navigateTo('register-team')} className="w-full py-3 bg-[#F9A826] text-[#133C55] font-bold rounded-lg hover:bg-yellow-400 transition-colors mt-auto">
              Register a Team
            </button>
            <button onClick={() => navigateTo('join-team')} className="w-full py-2 text-sm text-[#133C55] font-bold hover:underline mt-2">
              Have a join code? Join an existing team
            </button>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg border-t-4 border-[#133C55] flex flex-col h-full">
            <div className="w-16 h-16 bg-[#F9A826] text-[#133C55] rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase size={32} />
            </div>
            <h2 className="text-xl md:text-2xl font-bold mb-2">Mentors & Judges</h2>
            <p className="text-gray-600 mb-6 flex-1 text-sm md:text-base">Guide the next generation of innovators or join the expert review panel.</p>
            <button onClick={() => navigateTo('onboard-pro')} className="w-full py-3 bg-[#133C55] text-white font-bold rounded-lg hover:bg-blue-900 transition-colors mt-auto">
              Join as a Professional
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
