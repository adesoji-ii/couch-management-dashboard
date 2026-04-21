import React, { useState } from 'react';
import { ArrowLeft, Loader, Users, CheckCircle } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function JoinTeam({ navigateTo, dbOp, teams, handleLoginRoute }) {
  const [joinCode, setJoinCode] = useState('');
  const [foundTeam, setFoundTeam] = useState(null);
  const [error, setError] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [matric, setMatric] = useState('');
  const [institution, setInstitution] = useState('');
  const [dept, setDept] = useState('');
  const [level, setLevel] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleFindTeam = (e) => {
    e.preventDefault();
    setError('');
    setFoundTeam(null);
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 6) { setError('Join code must be 6 characters.'); return; }
    const team = teams.find(t => t.joinCode === code);
    if (!team) { setError('No team found with that code. Please check and try again.'); return; }
    if (team.members && team.members.length >= 5) { setError(`Team "${team.name}" is already full (5/5 members).`); return; }
    setFoundTeam(team);
    setInstitution(team.institution || '');
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!foundTeam) return;
    setIsRegistering(true);
    try {
      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;

      const newMember = {
        id: Date.now(),
        role: `Member ${(foundTeam.members?.length || 0) + 1}`,
        firstName, lastName, matric, institution, dept, level
      };

      await dbOp.addMemberToTeam(foundTeam.id, newMember, foundTeam.members || []);

      const profile = { name: firstName, email, role: 'student', teamId: foundTeam.id };
      await dbOp.createUserProfile(uid, profile);

      await dbOp.queueEmail(
        email,
        `Welcome to COUCH — You've joined ${foundTeam.name}!`,
        `<h1>Welcome to the Coderina University Challenge!</h1><p>You've successfully joined team <strong>${foundTeam.name}</strong>.</p><p>Log in to your dashboard to get started.</p>`
      );

      alert(`You've joined ${foundTeam.name}! Logging you in.`);
      handleLoginRoute({ uid, ...profile });
    } catch (err) { alert("Registration failed: " + err.message); }
    setIsRegistering(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 py-8 md:py-12">
      <button onClick={() => navigateTo('landing')} className="flex items-center text-[#133C55] mb-6 hover:underline font-bold">
        <ArrowLeft size={16} className="mr-2" /> Back to Home
      </button>

      <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
        <h2 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2">Join an Existing Team</h2>
        <p className="text-sm md:text-base text-gray-600 mb-8 pb-4 border-b">Enter the 6-character join code shared by your team leader.</p>

        {!foundTeam ? (
          <form onSubmit={handleFindTeam} className="max-w-md mx-auto">
            <label className="block text-sm font-bold text-gray-700 mb-2">Team Join Code</label>
            <input
              type="text"
              required
              maxLength={6}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g. ABC123"
              className="w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826] text-center text-2xl font-black tracking-[0.3em] text-[#133C55] uppercase"
            />
            {error && <p className="text-red-500 text-sm font-bold mt-3 text-center">{error}</p>}
            <button type="submit" className="w-full mt-6 py-4 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 transition-colors">
              Find My Team
            </button>
          </form>
        ) : (
          <>
            <div className="mb-8 p-5 bg-green-50 border border-green-200 rounded-xl flex items-center gap-4">
              <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle size={28} className="text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#133C55]">{foundTeam.name}</h3>
                <p className="text-sm text-gray-600">{foundTeam.institution} — {foundTeam.members?.length || 0}/5 members</p>
              </div>
              <button onClick={() => { setFoundTeam(null); setJoinCode(''); }} className="ml-auto text-sm text-gray-500 hover:text-red-500 font-bold">Change</button>
            </div>

            <form onSubmit={handleJoin}>
              <div className="mb-8 p-4 md:p-6 bg-blue-50 border border-blue-100 rounded-xl">
                <h3 className="font-bold text-[#133C55] mb-4 flex items-center gap-2"><Users size={18} /> Your Account Credentials</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">Email Address</label><input type="email" required className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">Create Password</label><input type="password" required minLength="6" className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F9A826]" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
                </div>
              </div>

              <h3 className="font-bold text-lg text-[#133C55] mb-4">Your Details</h3>
              <div className="p-4 md:p-6 border rounded-xl bg-gray-50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder="First Name" required value={firstName} onChange={e => setFirstName(e.target.value)} className="p-3 border rounded-lg" />
                  <input type="text" placeholder="Last Name" required value={lastName} onChange={e => setLastName(e.target.value)} className="p-3 border rounded-lg" />
                  <input type="text" placeholder="Institution Name" required value={institution} onChange={e => setInstitution(e.target.value)} className="p-3 border rounded-lg" />
                  <input type="text" placeholder="Matriculation Number" required value={matric} onChange={e => setMatric(e.target.value)} className="p-3 border rounded-lg" />
                  <input type="text" placeholder="Department" required value={dept} onChange={e => setDept(e.target.value)} className="p-3 border rounded-lg" />
                  <select required value={level} onChange={e => setLevel(e.target.value)} className="p-3 border rounded-lg text-gray-600">
                    <option value="">Select Level/Year</option>
                    <option value="100">100 Level / ND1</option>
                    <option value="200">200 Level / ND2</option>
                    <option value="300">300 Level / HND1</option>
                    <option value="400">400 Level / HND2</option>
                    <option value="500">500 Level</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button type="submit" disabled={isRegistering} className="w-full sm:w-auto px-8 py-4 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 flex justify-center items-center gap-2 disabled:opacity-50">
                  {isRegistering ? <Loader size={18} className="animate-spin" /> : `Join ${foundTeam.name}`}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
