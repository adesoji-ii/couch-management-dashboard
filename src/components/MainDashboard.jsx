import React, { useState } from 'react';
import { Users, Award, BookOpen, Upload, CheckCircle, Lock, Briefcase, GraduationCap, LogOut, Info, Loader, Settings, Menu, X } from 'lucide-react';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, appId } from '../firebase';

export default function MainDashboard({ navigateTo, team, competitionStage, submissions, dbOp, mentorNotes = [], handleLogout, currentUser }) {
  const [abstractText, setAbstractText] = useState('');
  const [pitchFile, setPitchFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isResubmitting, setIsResubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const teamSubmission = submissions.find(s => s.teamId === team?.id);
  const hasSubmitted = !!teamSubmission;

  const stages = [
    { id: 1, title: "Team Registration", desc: "Formed a team of 3-5 members", status: competitionStage > 1 ? "completed" : (competitionStage === 1 ? "active" : "locked") },
    { id: 2, title: "Ideation Phase", desc: "Brainstormed circular economy tech solution", status: competitionStage > 2 ? "completed" : (competitionStage === 2 ? "active" : "locked") },
    { id: 3, title: "Abstract Submission", desc: "Upload your initial project deck", status: competitionStage > 3 ? "completed" : (competitionStage === 3 ? "active" : "locked") },
    { id: 4, title: "Judge Review", desc: "Awaiting scores from the panel", status: competitionStage > 4 ? "completed" : (competitionStage === 4 ? "active" : "locked") },
    { id: 5, title: "Mentorship Period", desc: "Refine prototype with industry experts", status: competitionStage > 5 ? "completed" : (competitionStage === 5 ? "active" : "locked") },
    { id: 6, title: "Finals / Showcase", desc: "Present live to NUC and stakeholders", status: competitionStage === 6 ? "active" : "locked" }
  ];

  const handleSubmitDocs = async () => {
    setSubmitError('');
    if (!abstractText || !pitchFile) { setSubmitError('Please fill in the abstract and select a PDF pitch deck to upload.'); return; }
    if (!team) { setSubmitError('No active team found. Please register first.'); return; }

    setIsUploading(true);
    try {
      const fileRef = ref(storage, `artifacts/${appId}/public/data/pitch_decks/${team.id}_${pitchFile.name}`);
      const uploadTask = uploadBytesResumable(fileRef, pitchFile);
      uploadTask.on('state_changed',
        (snapshot) => setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
        (error) => { console.error(error); setSubmitError('File upload failed. Please try again.'); setIsUploading(false); },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          await dbOp.submitProject({ teamId: team.id, teamName: team.name, abstract: abstractText, pitchDeckUrl: downloadURL, status: 'Pending Review', score: null, feedback: '' });
          setIsUploading(false);
        }
      );
    } catch (e) { console.error(e); setSubmitError('A database error occurred. Please try again.'); setIsUploading(false); }
  };

  const handleResubmit = async () => {
    setSubmitError('');
    if (!abstractText) { setSubmitError('Abstract is required.'); return; }
    if (!team) { setSubmitError('No active team found.'); return; }
    setIsUploading(true);
    try {
      const updateData = { abstract: abstractText, status: 'Pending Review', score: null, feedback: '' };
      if (pitchFile) {
        const fileRef = ref(storage, `artifacts/${appId}/public/data/pitch_decks/${team.id}_${pitchFile.name}`);
        const uploadTask = uploadBytesResumable(fileRef, pitchFile);
        uploadTask.on('state_changed',
          (snapshot) => setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100),
          (error) => { console.error(error); setSubmitError('Upload failed. Please try again.'); setIsUploading(false); },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            updateData.pitchDeckUrl = downloadURL;
            await dbOp.updateSubmission(teamSubmission.id, updateData);
            setIsUploading(false);
            setIsResubmitting(false);
          }
        );
      } else {
        await dbOp.updateSubmission(teamSubmission.id, updateData);
        setIsUploading(false);
        setIsResubmitting(false);
      }
    } catch (e) { console.error(e); setSubmitError('Resubmission failed. Please try again.'); setIsUploading(false); }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50 relative">

      {/* Mobile Header */}
      <div className="md:hidden bg-[#133C55] text-white p-4 flex justify-between items-center sticky top-0 z-40 shadow-md">
        <div className="text-xl font-black text-[#F9A826] tracking-tight">COUCH</div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-white/10 rounded-lg"><Menu size={24} /></button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity" onClick={() => setIsSidebarOpen(false)}></div>}

      {/* Responsive Sidebar */}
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
          <button onClick={() => { navigateTo('dashboard'); setIsSidebarOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3.5 bg-white/10 rounded-xl text-white font-medium"><Upload size={20} /> Current Task</button>
          <button className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 rounded-xl text-gray-300 transition-colors"><Users size={20} /> My Team</button>
          <button onClick={() => { navigateTo('curriculum'); setIsSidebarOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-white/5 rounded-xl text-gray-300 transition-colors"><BookOpen size={20} /> Curriculum</button>
        </nav>
        <div className="p-4 mt-auto space-y-2 border-t border-white/10 pt-4">
          <button onClick={() => { navigateTo('settings'); setIsSidebarOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full"><Settings size={20} /> Account Settings</button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors w-full"><LogOut size={20} /> Logout</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto relative w-full">
        <header className="hidden md:flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-[#133C55] text-xl font-bold flex items-center justify-center shadow-inner">{currentUser?.name?.charAt(0) || "I"}</div>
            <div><p className="text-base font-bold text-gray-800">{currentUser ? currentUser.name : "Innovator"}</p><p className="text-sm text-gray-500 capitalize">{currentUser?.role || "Student"}</p></div>
          </div>
        </header>

        <div className="bg-gradient-to-r from-[#133C55] to-blue-800 rounded-2xl md:rounded-3xl p-6 md:p-8 mb-8 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="w-full lg:w-auto">
              <h2 className="text-2xl md:text-3xl font-black mb-2 leading-tight">Workspace: <br className="md:hidden" />{team ? team.name : "Unassigned"}</h2>
              <p className="text-blue-200 flex items-center gap-2 text-sm md:text-base"><GraduationCap size={18} /> <span className="truncate">{team ? team.institution : "N/A"}</span></p>
            </div>
            <div className="w-full lg:w-auto px-5 py-3 md:py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl font-bold shadow-sm flex items-center justify-center lg:justify-start gap-3">
              <span className="w-3 h-3 rounded-full bg-[#F9A826] animate-pulse flex-shrink-0"></span>
              <div className="flex flex-col text-left"><span className="text-[10px] md:text-xs text-blue-200 uppercase tracking-wider">Current Action</span><span className="text-sm md:text-base">{stages.find(s => s.status === 'active')?.title || "Review"}</span></div>
            </div>
          </div>
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="col-span-1 xl:col-span-2 flex flex-col gap-8">
            <div className="bg-white p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-3 mb-6 border-b pb-4"><Upload className="text-[#F9A826]" size={24} /><h3 className="text-xl md:text-2xl font-bold text-[#133C55]">Submit Docs</h3></div>

              {!hasSubmitted ? (
                <>
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 flex gap-3 text-blue-800 text-sm"><Info className="flex-shrink-0 mt-0.5" size={18} /><p>Your team's idea has been registered. Please upload your project abstract (max 500 words) and your initial pitch deck (PDF format).</p></div>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Project Abstract</label>
                      <textarea rows="4" value={abstractText} onChange={(e) => setAbstractText(e.target.value)} className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none bg-gray-50 resize-none" placeholder="Summarize your tech solution..."></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Pitch Deck (PDF)</label>
                      <label className={`block border-2 border-dashed ${pitchFile ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'} rounded-xl p-8 md:p-12 text-center transition-colors cursor-pointer relative`}>
                        <input type="file" accept="application/pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => setPitchFile(e.target.files[0])} disabled={isUploading} />
                        {pitchFile ? <><CheckCircle className="mx-auto text-green-500 mb-2" size={32} /><p className="text-sm font-bold text-green-700">{pitchFile.name} selected</p></> : <><Upload className="mx-auto text-gray-400 mb-3" size={32} /><p className="text-sm md:text-base text-gray-500 font-medium">Tap to browse or drop PDF here</p></>}
                      </label>
                    </div>
                    {isUploading && (
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4"><div className="bg-[#133C55] h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div><p className="text-xs text-gray-500 mt-1 text-right">{Math.round(uploadProgress)}% Uploading...</p></div>
                    )}
                    {submitError && <p className="text-sm text-red-600 font-medium mt-2">{submitError}</p>}
                    <div className="pt-2">
                      <button onClick={handleSubmitDocs} disabled={isUploading} className="w-full md:w-auto md:float-right px-8 py-4 bg-[#133C55] text-white font-bold rounded-xl shadow-md hover:bg-blue-900 transition-colors disabled:opacity-50 flex justify-center items-center gap-2">
                        {isUploading ? <><Loader size={18} className="animate-spin" /> Uploading...</> : 'Submit Project'}
                      </button>
                    </div>
                  </div>
                </>
              ) : isResubmitting ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <p className="text-sm font-bold text-gray-500">Editing your submission</p>
                    <button onClick={() => { setIsResubmitting(false); setAbstractText(''); setPitchFile(null); }} className="text-sm text-red-500 font-bold hover:underline">Cancel</button>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Project Abstract</label>
                      <textarea rows="4" value={abstractText} onChange={(e) => setAbstractText(e.target.value)} className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none bg-gray-50 resize-none" placeholder="Summarize your tech solution..."></textarea>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">New Pitch Deck (PDF) — optional, leave blank to keep current</label>
                      <label className={`block border-2 border-dashed ${pitchFile ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'} rounded-xl p-8 md:p-12 text-center transition-colors cursor-pointer relative`}>
                        <input type="file" accept="application/pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => setPitchFile(e.target.files[0])} disabled={isUploading} />
                        {pitchFile ? <><CheckCircle className="mx-auto text-green-500 mb-2" size={32} /><p className="text-sm font-bold text-green-700">{pitchFile.name} selected</p></> : <><Upload className="mx-auto text-gray-400 mb-3" size={32} /><p className="text-sm md:text-base text-gray-500 font-medium">Tap to browse or drop new PDF here</p></>}
                      </label>
                    </div>
                    {isUploading && (
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-4"><div className="bg-[#133C55] h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div><p className="text-xs text-gray-500 mt-1 text-right">{Math.round(uploadProgress)}% Uploading...</p></div>
                    )}
                    {submitError && <p className="text-sm text-red-600 font-medium mt-2">{submitError}</p>}
                    <div className="pt-2">
                      <button onClick={handleResubmit} disabled={isUploading} className="w-full md:w-auto md:float-right px-8 py-4 bg-[#133C55] text-white font-bold rounded-xl shadow-md hover:bg-blue-900 transition-colors disabled:opacity-50 flex justify-center items-center gap-2">
                        {isUploading ? <><Loader size={18} className="animate-spin" /> Uploading...</> : 'Update Submission'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={40} className="text-green-600" /></div>
                  <h3 className="text-2xl font-bold text-[#133C55] mb-2">Submission Received!</h3>
                  <p className="text-gray-600 mb-6 px-4">Your abstract and pitch deck have been sent to the judging panel. Check back later for your scores.</p>
                  {teamSubmission.status === 'Reviewed' && (
                    <div className="bg-yellow-50 border border-[#F9A826] p-4 md:p-6 rounded-xl text-left mt-6 shadow-sm">
                      <h4 className="font-bold text-[#133C55] mb-2 flex items-center gap-2"><Award size={20} className="text-[#F9A826]" /> Official Judge Score: {teamSubmission.score}/100</h4>
                      <div className="bg-white p-4 rounded-lg border border-yellow-200"><p className="text-sm text-gray-700"><strong>Panel Feedback:</strong><br />{teamSubmission.feedback}</p></div>
                    </div>
                  )}
                  <button onClick={() => {
                    setIsResubmitting(true);
                    setAbstractText(teamSubmission.abstract || '');
                    setPitchFile(null);
                  }} className="mt-6 px-6 py-3 bg-[#F9A826] text-[#133C55] font-bold rounded-xl hover:bg-yellow-400 transition-colors">
                    Edit & Resubmit
                  </button>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl md:rounded-3xl p-6 md:p-8 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between border-l-4 border-[#F9A826] gap-4">
              <div><h4 className="font-bold text-xl mb-1">Stuck on your pitch?</h4><p className="text-gray-400 text-sm">Review the Curriculum module on "Structuring a Winning Deck".</p></div>
              <button onClick={() => navigateTo('curriculum')} className="w-full md:w-auto px-6 py-3 bg-[#F9A826] text-[#133C55] font-bold rounded-xl shadow hover:bg-yellow-400 transition-colors text-center">Resource Library</button>
            </div>

            {competitionStage >= 5 && (
              <div className="bg-white p-5 md:p-8 rounded-2xl md:rounded-3xl shadow-sm border-2 border-[#F9A826] mt-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 border-b pb-4 gap-4">
                  <div className="flex items-center gap-3"><Users className="text-[#F9A826]" size={24} /><h3 className="text-xl md:text-2xl font-bold text-[#133C55]">Mentorship & Feedback</h3></div>
                  <a href="https://discord.com" target="_blank" rel="noreferrer" className="w-full sm:w-auto px-5 py-3 bg-[#5865F2] text-white font-bold rounded-xl shadow hover:bg-[#4752C4] flex justify-center items-center gap-2 transition-colors"><Users size={18} /> Join Team Discord</a>
                </div>
                <p className="text-sm md:text-base text-gray-600 mb-6 leading-relaxed">Daily communication and check-ins with your assigned mentors happen on Discord. Official milestone reviews will appear below.</p>
                {mentorNotes.filter(n => n.teamId === team?.id).length === 0 ? (
                  <div className="text-center p-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300"><p className="text-gray-500 italic text-sm">No official mentor reviews posted yet.</p></div>
                ) : (
                  <div className="space-y-4">
                    {mentorNotes.filter(n => n.teamId === team?.id).map(note => (
                      <div key={note.id} className="p-4 md:p-5 bg-blue-50 border border-blue-100 rounded-xl shadow-sm">
                        <div className="flex justify-between items-start mb-3 border-b border-blue-200 pb-2">
                          <span className="font-bold text-[#133C55] flex items-center gap-2 text-sm md:text-base"><Briefcase size={16} /> {note.mentorName}</span>
                          <span className="text-[10px] md:text-xs font-semibold text-blue-800 bg-blue-200 px-2 py-1 rounded-full">{note.date}</span>
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap text-sm md:text-base">{note.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="col-span-1 space-y-8 order-first xl:order-last">
            <div className="bg-white p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100 xl:sticky xl:top-10">
              <h3 className="text-lg font-bold text-[#133C55] mb-6 flex items-center gap-2"><CheckCircle size={20} className="text-[#F9A826]" /> Journey</h3>
              <div className="relative border-l-2 border-gray-200 ml-3 space-y-6 md:space-y-8">
                {stages.map((stage) => {
                  let indicator = stage.status === 'completed' ? <CheckCircle size={24} className="text-green-500 absolute -left-[13px] bg-white" /> : stage.status === 'active' ? <div className="absolute -left-[9px] w-4 h-4 rounded-full bg-[#F9A826] ring-4 ring-yellow-100" /> : <Lock size={20} className="text-gray-300 absolute -left-[11px] bg-white p-0.5" />;
                  return (
                    <div key={stage.id} className="relative pl-6 md:pl-8">
                      {indicator}
                      <div><h4 className={`font-bold text-sm md:text-md ${stage.status === 'locked' ? 'text-gray-400' : 'text-gray-800'}`}>{stage.title}</h4><p className="text-xs md:text-sm text-gray-500 mt-1">{stage.desc}</p></div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-5 md:p-6 rounded-2xl md:rounded-3xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-[#133C55] mb-4 flex items-center gap-2"><Users size={20} className="text-[#F9A826]" /> Team Roster</h3>
              {currentUser?.uid === team?.leaderUid && team?.joinCode && (
                <div className="mb-4 p-3 bg-yellow-50 border border-[#F9A826] rounded-xl text-center">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Team Join Code</p>
                  <p className="text-2xl font-black text-[#133C55] tracking-widest">{team.joinCode}</p>
                  <p className="text-xs text-gray-500 mt-1">Share this code with teammates to join</p>
                </div>
              )}
              <div className="space-y-3">
                {team?.members ? team.members.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl transition-colors">
                    <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-[#133C55] font-bold text-sm flex-shrink-0">{(m.firstName?.charAt(0) || '') + (m.lastName?.charAt(0) || 'U')}</div>
                    <div className="overflow-hidden"><p className="text-sm font-bold text-gray-800 leading-tight truncate">{m.firstName || 'Unknown'} {m.lastName}</p><p className="text-xs text-gray-500">{m.role}</p></div>
                  </div>
                )) : <div className="text-center p-4 bg-gray-50 rounded-xl border border-dashed"><p className="text-sm text-gray-500">No active team registered.</p></div>}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
