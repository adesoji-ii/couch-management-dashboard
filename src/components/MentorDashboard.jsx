import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle, Upload, Settings, LogOut, Menu, X } from 'lucide-react';

export default function MentorDashboard({ navigateTo, teams, submissions, mentorNotes, professionals = [], dbOp, handleLogout, currentUser }) {
  const [activeTeamId, setActiveTeamId] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const currentPro = professionals.find(p => p.authUid === currentUser?.uid);
  const assignedTeams = teams.filter(t => t.mentorId === currentPro?.id);
  const activeTeam = assignedTeams.find(t => t.id === activeTeamId);
  const activeSubmission = submissions.find(s => s.teamId === activeTeamId);
  const teamNotes = mentorNotes.filter(n => n.teamId === activeTeamId);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await dbOp.addMentorNote({ teamId: activeTeamId, mentorName: currentUser?.name || 'Expert Mentor', date: new Date().toLocaleDateString(), text: noteText });
      setNoteText('');
    } catch (err) { console.error(err); }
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
          <div><h1 className="text-2xl font-black text-[#F9A826] tracking-tight">COUCH</h1><p className="text-xs text-green-300 mt-1 uppercase tracking-wider font-bold">Mentor Portal</p></div>
          <button className="md:hidden p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
        </div>
        <div className="p-4 mt-auto space-y-2 border-t border-white/10 pt-4">
          <button onClick={() => { navigateTo('settings'); setIsSidebarOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full"><Settings size={20} /> Account Settings</button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors w-full"><LogOut size={20} /> Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto w-full">
        <header className="mb-6 md:mb-10"><h2 className="text-2xl md:text-3xl font-bold text-gray-800">Mentorship Workspace</h2></header>

        {activeTeamId ? (
          <div className="bg-white p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 max-w-5xl">
            <button onClick={() => setActiveTeamId(null)} className="flex items-center text-gray-500 hover:text-[#133C55] mb-6 font-bold text-sm md:text-base"><ArrowLeft size={16} className="mr-2" /> Back to Teams</button>
            <div className="flex flex-col md:flex-row justify-between items-start border-b border-gray-200 pb-6 mb-6 gap-4">
              <div><h3 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-1">{activeTeam?.name}</h3><p className="text-sm md:text-base text-gray-500">{activeTeam?.institution}</p></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-bold text-lg md:text-xl text-gray-800 mb-4 flex items-center gap-2"><BookOpen size={20} className="text-[#F9A826]" /> Project Details</h4>
                {activeSubmission ? (
                  <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                    <p className="text-sm md:text-base text-gray-600 whitespace-pre-wrap mb-4">{activeSubmission.abstract}</p>
                    {activeSubmission.pitchDeckUrl && (
                      <a href={activeSubmission.pitchDeckUrl} target="_blank" rel="noreferrer" className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-4 py-3 bg-white text-sm text-blue-600 border rounded-lg font-bold hover:underline shadow-sm">
                        <Upload size={14} /> Download Pitch Deck
                      </a>
                    )}
                  </div>
                ) : <p className="text-sm text-gray-500 italic">No docs submitted yet.</p>}
              </div>
              <div className="flex flex-col h-full">
                <h4 className="font-bold text-lg md:text-xl text-gray-800 mb-4 flex items-center gap-2"><CheckCircle size={20} className="text-[#F9A826]" /> Progress Notes</h4>
                <div className="space-y-4 mb-6 max-h-64 md:max-h-80 overflow-y-auto pr-2 flex-1">
                  {teamNotes.length === 0 && <p className="text-sm text-gray-400 italic">Start recording milestones below.</p>}
                  {teamNotes.map(note => (
                    <div key={note.id} className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm shadow-sm">
                      <div className="flex justify-between items-start mb-2"><span className="font-bold text-[#133C55]">You</span><span className="text-[10px] md:text-xs font-bold text-blue-800 bg-blue-200 px-2 py-0.5 rounded-full">{note.date}</span></div>
                      <p className="text-gray-700 md:text-base">{note.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddNote} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mt-auto">
                  <textarea rows="3" required value={noteText} onChange={(e) => setNoteText(e.target.value)} className="w-full p-3 border border-gray-200 rounded-lg text-sm md:text-base mb-3 focus:outline-none focus:ring-2 focus:ring-[#133C55] resize-none" placeholder="Record a milestone..."></textarea>
                  <button type="submit" className="w-full py-3 md:py-3 bg-[#133C55] text-white text-sm md:text-base font-bold rounded-lg hover:bg-blue-900 transition-colors">Save Note to Cloud</button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 p-5 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {assignedTeams.length === 0 && <p className="col-span-full text-center py-8 text-gray-500 italic">No teams assigned yet. Await admin allocation.</p>}
              {assignedTeams.map(team => (
                <div key={team.id} className="border border-gray-200 rounded-xl p-5 md:p-6 hover:shadow-md transition-shadow flex flex-col">
                  <h4 className="font-bold text-lg md:text-xl text-[#133C55] mb-1">{team.name}</h4>
                  <p className="text-xs md:text-sm text-gray-500 mb-4">{team.institution}</p>
                  <button onClick={() => setActiveTeamId(team.id)} className="w-full py-3 mt-auto bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-100 transition-colors text-sm md:text-base">Open Workspace</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
