import React, { useState } from 'react';
import { ArrowLeft, Lock, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

const generateJoinCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return code;
};

const emptyMember = (index) => ({
  id: Date.now() + index,
  role: index === 0 ? 'Team Leader' : `Member ${index + 1}`,
  firstName: '', lastName: '', matric: '', institution: '', dept: '', faculty: '', level: ''
});

const LEVELS = ['100 Level / ND1', '200 Level / ND2', '300 Level / HND1', '400 Level / HND2', '500 Level'];

export default function TeamRegistration({ navigateTo, dbOp, handleLoginRoute }) {
  const [teamName, setTeamName] = useState('');
  const [leaderEmail, setLeaderEmail] = useState('');
  const [leaderPassword, setLeaderPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [toast, setToast] = useState(null);
  const [members, setMembers] = useState([emptyMember(0)]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const updateMember = (index, field, value) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: value };
    setMembers(updated);
  };

  const addMember = () => {
    if (members.length < 5) setMembers([...members, emptyMember(members.length)]);
  };

  const removeMember = (id) => {
    if (members.length > 1) {
      setMembers(
        members.filter(m => m.id !== id).map((m, index) => ({
          ...m, role: index === 0 ? 'Team Leader' : `Member ${index + 1}`
        }))
      );
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (members.length < 3) { showToast('error', 'Minimum 3 members required.'); return; }
    setIsRegistering(true);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, leaderEmail, leaderPassword);
      const uid = userCred.user.uid;
      const newTeam = {
        name: teamName,
        members,
        status: 'Registered',
        institution: members[0].institution,
        completedModules: [],
        createdAt: new Date().toISOString(),
        leaderUid: uid,
        leaderEmail,
        joinCode: generateJoinCode()
      };
      const teamId = await dbOp.registerTeam(newTeam);
      const profile = { name: members[0].firstName || 'Team Leader', email: leaderEmail, role: 'student', teamId };
      await dbOp.createUserProfile(uid, profile);
      await dbOp.queueEmail(
        leaderEmail,
        `Welcome to COUCH, ${teamName}!`,
        `<h1>Welcome to the Coderina University Challenge!</h1><p>Your team <strong>${teamName}</strong> has been successfully registered.</p>`
      );
      handleLoginRoute({ uid, ...profile });
    } catch (err) {
      showToast('error', 'Registration failed: ' + err.message);
    }
    setIsRegistering(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 py-8 md:py-12">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-start gap-3 p-4 rounded-xl shadow-lg text-sm font-medium max-w-sm ${toast.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {toast.type === 'error' ? <AlertCircle size={18} className="shrink-0 mt-0.5" /> : <CheckCircle size={18} className="shrink-0 mt-0.5" />}
          {toast.message}
        </div>
      )}

      <button onClick={() => navigateTo('landing')} className="flex items-center text-[#133C55] mb-6 hover:underline font-bold">
        <ArrowLeft size={16} className="mr-2" /> Back to Home
      </button>

      <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2">Register Your Team</h2>
        <p className="text-sm md:text-base text-gray-600 mb-8 pb-4 border-b">Gather 3 to 5 students from your institution.</p>

        <form onSubmit={handleRegister}>
          <div className="mb-8 p-4 md:p-6 bg-blue-50 border border-blue-100 rounded-xl">
            <h3 className="font-bold text-[#133C55] mb-4 flex items-center gap-2"><Lock size={18} /> Leader Credentials</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Email Address</label>
                <input type="email" required className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" value={leaderEmail} onChange={e => setLeaderEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">Create Password</label>
                <input type="password" required minLength="6" className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" value={leaderPassword} onChange={e => setLeaderPassword(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-sm font-bold text-gray-700 mb-2">Team Name</label>
            <input type="text" required className="w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" value={teamName} onChange={e => setTeamName(e.target.value)} />
          </div>

          <div className="space-y-6">
            {members.map((member, index) => (
              <div key={member.id} className="relative p-4 md:p-6 border rounded-xl bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-[#133C55]">
                    {member.role}
                    {index === 0 && <span className="text-[10px] md:text-xs bg-[#F9A826] text-[#133C55] px-2 py-1 rounded-full ml-2">Primary Contact</span>}
                  </h3>
                  {index > 0 && <button type="button" onClick={() => removeMember(member.id)} className="text-red-500 text-sm hover:underline">Remove</button>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder="First Name" required value={member.firstName} onChange={e => updateMember(index, 'firstName', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <input type="text" placeholder="Last Name" required value={member.lastName} onChange={e => updateMember(index, 'lastName', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <input type="text" placeholder="Institution Name" required value={member.institution} onChange={e => updateMember(index, 'institution', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <input type="text" placeholder="Matriculation Number" required value={member.matric} onChange={e => updateMember(index, 'matric', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <input type="text" placeholder="Department" required value={member.dept} onChange={e => updateMember(index, 'dept', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <input type="text" placeholder="College/Faculty" required value={member.faculty} onChange={e => updateMember(index, 'faculty', e.target.value)} className="p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
                  <select required value={member.level} onChange={e => updateMember(index, 'level', e.target.value)} className="p-3 border rounded-lg md:col-span-2 text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#F9A826]">
                    <option value="">Select Level/Year</option>
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm font-bold text-gray-500">{members.length} / 5 Members</div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <button type="button" onClick={addMember} disabled={members.length >= 5 || isRegistering} className="w-full sm:w-auto px-6 py-4 border-2 border-[#133C55] text-[#133C55] font-bold rounded-xl hover:bg-blue-50 disabled:opacity-50">
                + Add Member
              </button>
              <button type="submit" disabled={isRegistering || members.length < 3} className="w-full sm:w-auto px-8 py-4 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 flex justify-center items-center gap-2 disabled:opacity-50">
                {isRegistering ? <Loader size={18} className="animate-spin" /> : 'Complete Registration'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
