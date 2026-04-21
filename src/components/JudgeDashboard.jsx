import React, { useState } from 'react';
import { ArrowLeft, Upload, Loader, Settings, LogOut, Menu, X } from 'lucide-react';

export default function JudgeDashboard({ navigateTo, submissions, dbOp, handleLogout }) {
  const [activeSubmissionId, setActiveSubmissionId] = useState(null);
  const [scoreForm, setScoreForm] = useState({ score: '', feedback: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const activeSubmission = submissions.find(s => s.id === activeSubmissionId);

  const handleScoreSubmit = async (e) => {
    e.preventDefault();
    try {
      await dbOp.submitScore(activeSubmissionId, { status: 'Reviewed', score: scoreForm.score, feedback: scoreForm.feedback });
      setSuccessMsg('Review submitted successfully.');
      setActiveSubmissionId(null);
      setScoreForm({ score: '', feedback: '' });
      setTimeout(() => setSuccessMsg(''), 4000);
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
          <div><h1 className="text-2xl font-black text-[#F9A826] tracking-tight">COUCH</h1><p className="text-xs text-blue-200 mt-1 uppercase tracking-wider font-bold">Judge Portal</p></div>
          <button className="md:hidden p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
        </div>
        <div className="p-4 mt-auto space-y-2 border-t border-white/10 pt-4">
          <button onClick={() => { navigateTo('settings'); setIsSidebarOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full"><Settings size={20} /> Account Settings</button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors w-full"><LogOut size={20} /> Logout</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto w-full">
        {successMsg && (
          <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 bg-green-50 text-green-700 border border-green-200 rounded-xl shadow-lg text-sm font-medium">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            {successMsg}
          </div>
        )}
        <header className="mb-6 md:mb-10"><h2 className="text-2xl md:text-3xl font-bold text-gray-800">Judging Panel</h2></header>

        {activeSubmissionId ? (
          <div className="bg-white p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 max-w-3xl">
            <button onClick={() => setActiveSubmissionId(null)} className="flex items-center text-gray-500 hover:text-[#133C55] mb-6 font-bold text-sm md:text-base"><ArrowLeft size={16} className="mr-2" /> Back to Queue</button>
            <h3 className="text-xl md:text-2xl font-bold text-[#133C55] mb-2">{activeSubmission.teamName}</h3>
            <div className="mt-6 md:mt-8 mb-4 p-5 md:p-6 bg-gray-50 rounded-xl border"><h4 className="font-bold text-gray-700 mb-2">Project Abstract</h4><p className="text-sm md:text-base text-gray-600 whitespace-pre-wrap">{activeSubmission.abstract}</p></div>
            {activeSubmission.pitchDeckUrl && (
              <div className="mb-8">
                <a href={activeSubmission.pitchDeckUrl} target="_blank" rel="noreferrer" className="inline-flex w-full md:w-auto items-center justify-center gap-2 px-6 py-4 md:py-3 bg-blue-50 text-blue-700 font-bold border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors">
                  <Upload size={18} /> View Pitch Deck (PDF)
                </a>
              </div>
            )}
            <form onSubmit={handleScoreSubmit} className="border-t pt-6 md:pt-8">
              <h4 className="font-bold text-lg text-[#133C55] mb-4">Provide Evaluation</h4>
              <div className="mb-4"><label className="block text-sm font-bold text-gray-700 mb-2">Score (0-100)</label><input type="number" min="0" max="100" required value={scoreForm.score} onChange={(e) => setScoreForm({ ...scoreForm, score: e.target.value })} className="w-full md:w-32 p-4 md:p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" /></div>
              <div className="mb-6"><label className="block text-sm font-bold text-gray-700 mb-2">Feedback & Comments</label><textarea rows="4" required value={scoreForm.feedback} onChange={(e) => setScoreForm({ ...scoreForm, feedback: e.target.value })} className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none resize-none"></textarea></div>
              <button type="submit" className="w-full md:w-auto px-8 py-4 bg-[#F9A826] text-[#133C55] font-bold rounded-xl shadow hover:bg-yellow-400 transition-colors text-center">Submit Review</button>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 p-5 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {submissions.map(sub => (
                <div key={sub.id} className="border border-gray-200 rounded-xl p-5 md:p-6 hover:shadow-md transition-shadow flex flex-col">
                  <h4 className="font-bold text-lg md:text-xl text-[#133C55] mb-2">{sub.teamName}</h4>
                  <p className="text-xs md:text-sm text-gray-500 line-clamp-3 mb-6 flex-1">{sub.abstract}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className={`px-2 md:px-3 py-1 rounded-lg text-[10px] md:text-xs font-bold ${sub.status === 'Reviewed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{sub.status === 'Reviewed' ? `Scored: ${sub.score}` : 'Pending'}</span>
                    <button onClick={() => { setActiveSubmissionId(sub.id); if (sub.score) setScoreForm({ score: sub.score, feedback: sub.feedback }); }} className="text-blue-600 font-bold text-xs md:text-sm hover:underline px-2 py-2">Start Review</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
