import React, { useState } from 'react';
import { Users, BookOpen, Upload, CheckSquare, Square, PlayCircle, LogOut, Settings, Menu, X } from 'lucide-react';

export default function CurriculumHub({ navigateTo, team, dbOp, handleLogout }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const modules = [
    { id: 'm1', title: "1. Intro to Circular Economy", type: "Video", duration: "15 mins", desc: "Understand the core theme of this year's challenge and what judges are looking for." },
    { id: 'm2', title: "2. Design Thinking & Ideation", type: "Reading", duration: "45 mins", desc: "Learn how to empathize with users, define problems, and ideate scalable tech solutions." },
    { id: 'm3', title: "3. Prototyping Basics", type: "Video", duration: "60 mins", desc: "Move from paper sketches to high-fidelity designs using tools like Figma and No-code." },
  ];

  const teamModules = team?.completedModules || [];
  const progressPercentage = Math.round((teamModules.length / modules.length) * 100) || 0;

  const toggleModuleCompletion = async (moduleId) => {
    if (!team) return;
    const updated = teamModules.includes(moduleId) ? teamModules.filter(id => id !== moduleId) : [...teamModules, moduleId];
    try { await dbOp.updateTeamProgress(team.id, updated); } catch (err) { console.error(err); }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 relative">
      <div className="md:hidden bg-[#133C55] text-white p-4 flex justify-between items-center sticky top-0 z-40 shadow-md">
        <div className="text-xl font-black text-[#F9A826] tracking-tight">COUCH</div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-white/10 rounded-lg"><Menu size={24} /></button>
      </div>

      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity" onClick={() => setIsSidebarOpen(false)}></div>}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#133C55] text-white flex flex-col shadow-2xl
        transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0 md:w-64 md:shadow-xl
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 flex justify-between items-center">
          <div><h1 className="text-2xl font-black text-[#F9A826] tracking-tight">COUCH</h1><p className="text-xs text-blue-200 mt-1 uppercase tracking-wider">Student Dashboard</p></div>
          <button className="md:hidden p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          <button onClick={() => { navigateTo('dashboard'); setIsSidebarOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 rounded-xl text-gray-300 transition-colors"><Upload size={20} /> Current Task</button>
          <button className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 rounded-xl text-gray-300 transition-colors"><Users size={20} /> My Team</button>
          <button onClick={() => { navigateTo('curriculum'); setIsSidebarOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3.5 bg-white/10 rounded-xl text-white font-medium"><BookOpen size={20} /> Curriculum</button>
        </nav>
        <div className="p-4 mt-auto space-y-2 border-t border-white/10 pt-4">
          <button onClick={() => { navigateTo('settings'); setIsSidebarOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full"><Settings size={20} /> Account Settings</button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors w-full"><LogOut size={20} /> Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto w-full">
        <header className="mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Resource Library</h2>
          <div className="bg-white p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 mt-6">
            <div className="flex justify-between text-sm font-bold text-[#133C55] mb-2"><span>Overall Progress</span><span>{progressPercentage}%</span></div>
            <div className="w-full bg-gray-200 rounded-full h-3"><div className="bg-[#F9A826] h-3 rounded-full transition-all duration-500 ease-in-out" style={{ width: `${progressPercentage}%` }}></div></div>
            <p className="text-xs text-gray-500 mt-3">{teamModules.length} of {modules.length} modules completed</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((mod) => {
            const isCompleted = teamModules.includes(mod.id);
            return (
              <div key={mod.id} className={`p-5 md:p-6 rounded-2xl md:rounded-3xl border-2 transition-all flex flex-col ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-[#133C55]'}`}>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] md:text-xs font-bold whitespace-nowrap ${mod.type === 'Video' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}`}>{mod.type} • {mod.duration}</span>
                  <button onClick={() => toggleModuleCompletion(mod.id)} className={`flex items-center gap-1 text-xs md:text-sm font-bold transition-colors flex-shrink-0 ${isCompleted ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'}`}>
                    {isCompleted ? <CheckSquare size={18} /> : <Square size={18} />} <span className="hidden sm:inline">{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
                <h3 className={`text-lg md:text-xl font-bold mb-2 ${isCompleted ? 'text-gray-600' : 'text-[#133C55]'}`}>{mod.title}</h3>
                <p className="text-gray-600 text-sm mb-6 line-clamp-3 flex-1">{mod.desc}</p>
                <button className="flex items-center gap-2 px-5 py-3 md:py-4 bg-[#133C55] text-white text-sm font-bold rounded-xl shadow w-full justify-center mt-auto hover:bg-blue-900 transition-colors"><PlayCircle size={18} /> Access Resource</button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
