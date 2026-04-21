import React, { useState } from 'react';
import { Users, Award, Briefcase, Loader, BarChart2, Mail, Settings, LogOut, Menu, X, Download, ClipboardList, Shield, UserPlus, Trash2, CheckCircle } from 'lucide-react';

const exportToCSV = (filename, headers, rows) => {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};

export default function AdminDashboard({ navigateTo, teams, submissions, dbOp, professionals, competitionStage, handleLogout, mailLogs, auditLogs = [], adminUsers = [], currentUser }) {
  const [isStageUpdating, setIsStageUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState('analytics');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteStatus, setInviteStatus] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const mentors = professionals.filter(p => p.role === 'mentor');
  const assignMentor = async (teamId, mentorId) => {
    if (!mentorId) return;
    try {
      await dbOp.assignMentor(teamId, mentorId);
      const mentor = mentors.find(m => m.id === mentorId);
      const team = teams.find(t => t.id === teamId);
      await dbOp.logAuditEvent('MENTOR_ASSIGNED', 'Admin', `Mentor ${mentor?.firstName || mentorId} assigned to team ${team?.name || teamId}`);
    } catch (err) { console.error(err); }
  };

  const totalTeams = teams.length;
  const totalSubmissions = submissions ? submissions.length : 0;
  const submissionRate = totalTeams > 0 ? Math.round((totalSubmissions / totalTeams) * 100) : 0;
  const assignedTeamsCount = teams.filter(t => t.mentorId).length;
  const mentorAssignmentRate = totalTeams > 0 ? Math.round((assignedTeamsCount / totalTeams) * 100) : 0;
  const scoredSubmissions = submissions ? submissions.filter(s => s.score !== null) : [];
  const avgScore = scoredSubmissions.length > 0 ? Math.round(scoredSubmissions.reduce((acc, curr) => acc + Number(curr.score), 0) / scoredSubmissions.length) : 0;

  const handleInviteAdmin = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    setInviteStatus(null);
    try {
      await dbOp.inviteAdmin(inviteName, inviteEmail, currentUser?.email || 'Admin');
      await dbOp.logAuditEvent('ADMIN_INVITED', currentUser?.email || 'Admin', `Invited ${inviteEmail} as admin`);
      setInviteStatus({ type: 'success', message: `Invite sent! ${inviteEmail} will receive a password setup email.` });
      setInviteName('');
      setInviteEmail('');
    } catch (err) {
      setInviteStatus({ type: 'error', message: err.message });
    }
    setInviteLoading(false);
  };

  const handleRemoveAdmin = async (admin) => {
    if (!window.confirm(`Remove admin access for ${admin.email}? They will no longer be able to log in as admin.`)) return;
    setRemovingId(admin.id);
    try {
      await dbOp.removeAdmin(admin.id, admin.email, currentUser?.email || 'Admin');
    } catch (err) {
      alert('Failed to remove admin: ' + err.message);
    }
    setRemovingId(null);
  };

  const navItem = (tab, icon, label) => (
    <button
      onClick={() => { setActiveTab(tab); setIsSidebarOpen(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-colors ${activeTab === tab ? 'bg-white/10 text-white' : 'text-gray-300 hover:bg-white/5'}`}
    >
      {icon} {label}
    </button>
  );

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
          <div><h1 className="text-2xl font-black text-[#F9A826] tracking-tight">COUCH</h1><p className="text-xs text-red-300 mt-1 uppercase tracking-wider font-bold">Admin Portal</p></div>
          <button className="md:hidden p-2 text-gray-300 hover:text-white bg-white/5 rounded-lg" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {navItem('analytics', <BarChart2 size={20} />, 'Analytics')}
          {navItem('teams', <Users size={20} />, 'Manage Teams')}
          {navItem('pros', <Briefcase size={20} />, 'Mentors & Judges')}
          {navItem('settings', <Award size={20} />, 'Competition Stage')}
          {navItem('emails', <Mail size={20} />, 'Email Logs')}
          {navItem('audit', <ClipboardList size={20} />, 'Audit Log')}
          {navItem('admins', <Shield size={20} />, 'Manage Admins')}
        </nav>
        <div className="p-4 mt-auto space-y-2 border-t border-white/10 pt-4">
          <button onClick={() => { navigateTo('settings'); setIsSidebarOpen(false); }} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors w-full"><Settings size={20} /> Account Settings</button>
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors w-full"><LogOut size={20} /> Exit Admin</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-10 overflow-y-auto w-full">
        <header className="mb-6 md:mb-10"><h2 className="text-2xl md:text-3xl font-bold text-gray-800">Admin Overview</h2></header>

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button onClick={() => exportToCSV('submissions.csv', ['Team Name', 'Status', 'Score', 'Feedback'], (submissions || []).map(s => [s.teamName, s.status, s.score, s.feedback]))} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-[#133C55] text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                <Download size={16} /> Export Submissions CSV
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-blue-500">
                <p className="text-xs md:text-sm font-bold text-gray-500 mb-1 uppercase tracking-wider">Total Teams</p>
                <h3 className="text-2xl md:text-3xl font-black text-[#133C55]">{totalTeams}</h3>
              </div>
              <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
                <p className="text-xs md:text-sm font-bold text-gray-500 mb-1 uppercase tracking-wider">Submissions</p>
                <h3 className="text-2xl md:text-3xl font-black text-[#133C55]">{totalSubmissions}</h3>
              </div>
              <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-[#F9A826]">
                <p className="text-xs md:text-sm font-bold text-gray-500 mb-1 uppercase tracking-wider">Avg Judge Score</p>
                <h3 className="text-2xl md:text-3xl font-black text-[#133C55]">{avgScore}<span className="text-base md:text-lg text-gray-400">/100</span></h3>
              </div>
              <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-purple-500">
                <p className="text-xs md:text-sm font-bold text-gray-500 mb-1 uppercase tracking-wider">Professionals</p>
                <h3 className="text-2xl md:text-3xl font-black text-[#133C55]">{professionals.length}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-base md:text-lg font-bold text-[#133C55] mb-6 flex items-center gap-2"><Download size={20} className="text-green-500" /> Submission Funnel</h3>
                <div className="flex justify-between text-xs md:text-sm font-bold text-gray-700 mb-2"><span>{totalSubmissions} Submitted</span><span>{totalTeams - totalSubmissions} Pending</span></div>
                <div className="w-full bg-gray-100 rounded-full h-5 md:h-6 flex overflow-hidden">
                  <div className="bg-green-500 h-5 md:h-6 flex items-center justify-center text-[10px] md:text-xs text-white font-bold transition-all duration-1000" style={{ width: `${submissionRate}%` }}>{submissionRate > 10 ? `${submissionRate}%` : ''}</div>
                </div>
              </div>

              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-base md:text-lg font-bold text-[#133C55] mb-6 flex items-center gap-2"><Users size={20} className="text-blue-500" /> Mentor Assignment</h3>
                <div className="flex justify-between text-xs md:text-sm font-bold text-gray-700 mb-2"><span>{assignedTeamsCount} Assigned</span><span>{totalTeams - assignedTeamsCount} Unassigned</span></div>
                <div className="w-full bg-gray-100 rounded-full h-5 md:h-6 flex overflow-hidden">
                  <div className="bg-blue-500 h-5 md:h-6 flex items-center justify-center text-[10px] md:text-xs text-white font-bold transition-all duration-1000" style={{ width: `${mentorAssignmentRate}%` }}>{mentorAssignmentRate > 10 ? `${mentorAssignmentRate}%` : ''}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'teams' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 md:p-6 overflow-hidden md:overflow-visible">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 m-4 md:m-0 md:mb-6">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55]">Registered Teams ({teams.length})</h3>
              <button onClick={() => exportToCSV('teams.csv', ['Team Name', 'Institution', 'Members', 'Mentor', 'Status'], teams.map(t => [t.name, t.institution, t.members?.length, mentors.find(m => m.id === t.mentorId)?.firstName || 'None', t.status]))} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-[#133C55] text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                <Download size={16} /> Export CSV
              </button>
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead><tr className="bg-gray-50 text-gray-600 text-xs md:text-sm border-b"><th className="p-4 whitespace-nowrap">Team Name</th><th className="p-4 whitespace-nowrap">Institution</th><th className="p-4 whitespace-nowrap">Mentor Assignment</th></tr></thead>
                <tbody>
                  {teams.map(team => {
                    const assignedMentor = mentors.find(m => m.id === team.mentorId);
                    return (
                      <tr key={team.id} className="border-b hover:bg-gray-50 text-sm">
                        <td className="p-4 font-bold text-[#133C55]">{team.name}</td>
                        <td className="p-4 text-gray-600">{team.institution}</td>
                        <td className="p-4">
                          {assignedMentor ? (
                            <span className="text-xs md:text-sm font-bold text-[#133C55] bg-blue-50 px-3 py-2 md:py-1 rounded-xl md:rounded-full border border-blue-100 whitespace-nowrap inline-flex items-center"><Users size={14} className="mr-1" /> {assignedMentor.firstName}</span>
                          ) : (
                            <select onChange={(e) => assignMentor(team.id, e.target.value)} className="p-2 md:p-2 border rounded-lg md:rounded text-xs md:text-sm bg-white text-gray-600 w-full md:w-auto" defaultValue="">
                              <option value="" disabled>Assign Mentor...</option>
                              {mentors.map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>)}
                            </select>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pros' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 md:p-6 overflow-hidden md:overflow-visible">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 m-4 md:m-0 md:mb-6">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55]">Professionals ({professionals.length})</h3>
              <button onClick={() => exportToCSV('professionals.csv', ['Name', 'Role', 'Company', 'Expertise'], professionals.map(p => [p.firstName + ' ' + p.lastName, p.role, p.company, p.expertise]))} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-[#133C55] text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
                <Download size={16} /> Export CSV
              </button>
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead><tr className="bg-gray-50 text-gray-600 text-xs md:text-sm border-b"><th className="p-4 whitespace-nowrap">Name</th><th className="p-4 whitespace-nowrap">Role</th><th className="p-4 whitespace-nowrap">Company</th></tr></thead>
                <tbody>
                  {professionals.map(pro => (
                    <tr key={pro.id} className="border-b hover:bg-gray-50 text-sm">
                      <td className="p-4 font-bold text-[#133C55]">{pro.firstName} {pro.lastName}</td>
                      <td className="p-4 uppercase text-[10px] md:text-xs font-bold">{pro.role}</td>
                      <td className="p-4 text-gray-600">{pro.company}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-6 max-w-2xl">
            <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-6">Manage Competition Stage</h3>
            <div className="space-y-4">
              {[{ id: 1, name: 'Registration Phase' }, { id: 2, name: 'Ideation Phase' }, { id: 3, name: 'Abstract Submission' }, { id: 4, name: 'Judge Review' }, { id: 5, name: 'Mentorship Period' }, { id: 6, name: 'Finals' }].map(stage => (
                <div key={stage.id} className={`p-4 border rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 ${competitionStage === stage.id ? 'border-[#F9A826] bg-yellow-50' : 'border-gray-200'}`}>
                  <div><span className="font-bold text-[#133C55] text-sm md:text-base">Stage {stage.id}: {stage.name}</span> {competitionStage === stage.id && <span className="ml-2 text-[10px] md:text-xs bg-[#F9A826] text-[#133C55] px-2 py-1 rounded-full font-bold">Active</span>}</div>
                  {competitionStage !== stage.id && <button disabled={isStageUpdating} onClick={async () => {
                    setIsStageUpdating(true);
                    try {
                      await dbOp.updateStage(stage.id);
                      await dbOp.logAuditEvent('STAGE_CHANGE', 'Admin', `Competition stage changed to Stage ${stage.id}: ${stage.name}`);
                      const stageNames = { 1: 'Registration Phase', 2: 'Ideation Phase', 3: 'Abstract Submission', 4: 'Judge Review', 5: 'Mentorship Period', 6: 'Finals' };
                      for (const team of teams) {
                        if (team.leaderEmail) {
                          await dbOp.queueEmail(
                            team.leaderEmail,
                            `COUCH Update: ${stageNames[stage.id]} is Now Active`,
                            `<h1>Competition Stage Update</h1><p>Hello <strong>${team.name}</strong>,</p><p>The competition has moved to <strong>Stage ${stage.id}: ${stageNames[stage.id]}</strong>.</p><p>Log in to your dashboard to see what's next.</p>`
                          );
                        }
                      }
                    } catch (err) { console.error(err); }
                    setIsStageUpdating(false);
                  }} className="w-full sm:w-auto px-4 py-2 md:py-2 border border-[#133C55] text-[#133C55] text-xs md:text-sm font-bold rounded-lg hover:bg-blue-50 disabled:opacity-50 flex items-center justify-center gap-2">
                    {isStageUpdating ? <><Loader size={14} className="animate-spin" /> Updating...</> : 'Set as Active'}
                  </button>}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'emails' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 md:p-6 overflow-hidden md:overflow-visible">
            <div className="m-4 md:m-0">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-2 flex items-center gap-2"><Mail size={24} className="text-[#F9A826]" /> Outgoing Mail Logs</h3>
              <p className="text-gray-500 text-xs md:text-sm mb-6">View simulated emails queued for the Firebase Trigger Email Extension.</p>
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead><tr className="bg-gray-50 text-gray-600 text-xs md:text-sm border-b"><th className="p-4 whitespace-nowrap">Timestamp</th><th className="p-4 whitespace-nowrap">To</th><th className="p-4 whitespace-nowrap">Subject</th><th className="p-4 whitespace-nowrap">Status</th></tr></thead>
                <tbody>
                  {mailLogs.length === 0 ? (
                    <tr><td colSpan="4" className="p-4 text-center text-gray-500 italic text-sm">No emails have been triggered yet.</td></tr>
                  ) : (
                    mailLogs.map(mail => (
                      <tr key={mail.id} className="border-b hover:bg-gray-50 text-sm">
                        <td className="p-4 text-xs md:text-sm text-gray-500 whitespace-nowrap">{new Date(mail.createdAt).toLocaleString()}</td>
                        <td className="p-4 font-bold text-[#133C55]">{mail.to}</td>
                        <td className="p-4 text-gray-700">{mail.message.subject}</td>
                        <td className="p-4">
                          <span className="text-[10px] md:text-xs font-bold px-3 py-1 md:px-2 md:py-1 rounded-full bg-blue-100 text-blue-800 flex items-center gap-1 w-max">
                            <Loader size={12} className="animate-spin" /> {mail.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-0 md:p-6 overflow-hidden md:overflow-visible">
            <div className="m-4 md:m-0">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-2 flex items-center gap-2"><ClipboardList size={24} className="text-[#F9A826]" /> Admin Audit Log</h3>
              <p className="text-gray-500 text-xs md:text-sm mb-6">Track of all administrative actions taken in the system.</p>
            </div>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead><tr className="bg-gray-50 text-gray-600 text-xs md:text-sm border-b"><th className="p-4 whitespace-nowrap">Timestamp</th><th className="p-4 whitespace-nowrap">Action</th><th className="p-4 whitespace-nowrap">Actor</th><th className="p-4 whitespace-nowrap">Details</th></tr></thead>
                <tbody>
                  {auditLogs.length === 0 ? (
                    <tr><td colSpan="4" className="p-4 text-center text-gray-500 italic text-sm">No audit events recorded yet.</td></tr>
                  ) : (
                    auditLogs.map(log => (
                      <tr key={log.id} className="border-b hover:bg-gray-50 text-sm">
                        <td className="p-4 text-xs md:text-sm text-gray-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="p-4"><span className="text-[10px] md:text-xs font-bold px-2 py-1 rounded-full bg-purple-100 text-purple-800">{log.action}</span></td>
                        <td className="p-4 font-bold text-[#133C55]">{log.actor}</td>
                        <td className="p-4 text-gray-700">{log.details}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'admins' && (
          <div className="space-y-6 max-w-3xl">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-1 flex items-center gap-2">
                <UserPlus size={22} className="text-[#F9A826]" /> Invite New Admin
              </h3>
              <p className="text-gray-500 text-sm mb-6">
                They'll receive an email to set their own password and can log in immediately after.
              </p>
              <form onSubmit={handleInviteAdmin} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text" required value={inviteName}
                      onChange={e => setInviteName(e.target.value)}
                      placeholder="e.g. Amaka Obi"
                      className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email" required value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="e.g. admin@example.com"
                      className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none text-sm"
                    />
                  </div>
                </div>
                {inviteStatus && (
                  <div className={`flex items-start gap-2 p-3 rounded-xl text-sm font-medium ${inviteStatus.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {inviteStatus.type === 'success' ? <CheckCircle size={18} className="mt-0.5 shrink-0" /> : <X size={18} className="mt-0.5 shrink-0" />}
                    {inviteStatus.message}
                  </div>
                )}
                <button
                  type="submit" disabled={inviteLoading}
                  className="flex items-center gap-2 px-6 py-3 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 transition-colors disabled:opacity-50"
                >
                  {inviteLoading ? <><Loader size={16} className="animate-spin" /> Sending Invite...</> : <><UserPlus size={16} /> Send Invite</>}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-1 flex items-center gap-2">
                <Shield size={22} className="text-[#F9A826]" /> Current Admins ({adminUsers.length})
              </h3>
              <p className="text-gray-500 text-sm mb-6">All users with admin access to the COUCH portal.</p>
              <div className="space-y-3">
                {adminUsers.length === 0 ? (
                  <p className="text-gray-400 italic text-sm">No admin users found.</p>
                ) : (
                  adminUsers.map(admin => (
                    <div key={admin.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50">
                      <div>
                        <p className="font-bold text-[#133C55] text-sm">{admin.name}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{admin.email}</p>
                        {admin.invitedBy && (
                          <p className="text-gray-400 text-xs mt-0.5">Invited by {admin.invitedBy}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {admin.email === currentUser?.email ? (
                          <span className="text-xs font-bold px-3 py-1 bg-[#F9A826]/20 text-[#133C55] rounded-full">You</span>
                        ) : (
                          <button
                            onClick={() => handleRemoveAdmin(admin)}
                            disabled={removingId === admin.id}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {removingId === admin.id ? <Loader size={12} className="animate-spin" /> : <Trash2 size={12} />}
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
