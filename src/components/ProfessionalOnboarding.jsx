import React, { useState } from 'react';
import { ArrowLeft, Users, Award, Loader, AlertCircle } from 'lucide-react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function ProfessionalOnboarding({ navigateTo, dbOp, handleLoginRoute }) {
  const [role, setRole] = useState('mentor');
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', company: '', expertise: '', bio: '' });
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsRegistering(true);
    setError('');
    try {
      const userCred = await createUserWithEmailAndPassword(auth, formData.email, password);
      const uid = userCred.user.uid;
      const newPro = { authUid: uid, role, ...formData, status: 'Pending Approval', registeredAt: new Date().toISOString() };
      await dbOp.registerPro(newPro);
      const profile = { name: formData.firstName, email: formData.email, role };
      await dbOp.createUserProfile(uid, profile);
      handleLoginRoute({ uid, ...profile });
    } catch (err) {
      setError('Registration failed: ' + err.message);
    }
    setIsRegistering(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 py-8 md:py-12">
      <button onClick={() => navigateTo('landing')} className="flex items-center text-[#133C55] mb-6 hover:underline font-bold">
        <ArrowLeft size={16} className="mr-2" /> Back to Home
      </button>

      <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 border-t-4 border-[#133C55]">
        <h2 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2">Professional Onboarding</h2>
        <p className="text-sm md:text-base text-gray-600 mb-8">Join COUCH to guide students or review their innovations.</p>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button onClick={() => setRole('mentor')} className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center transition-all ${role === 'mentor' ? 'border-[#F9A826] bg-yellow-50 text-[#133C55]' : 'border-gray-200 text-gray-500'}`}>
            <Users size={24} className="mb-2" /> <span className="font-bold">Register as Mentor</span>
          </button>
          <button onClick={() => setRole('judge')} className={`flex-1 p-4 rounded-xl border-2 flex flex-col items-center transition-all ${role === 'judge' ? 'border-[#F9A826] bg-yellow-50 text-[#133C55]' : 'border-gray-200 text-gray-500'}`}>
            <Award size={24} className="mb-2" /> <span className="font-bold">Register as Judge</span>
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" placeholder="First Name" required value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
            <input type="text" placeholder="Last Name" required value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
          </div>
          <input type="email" placeholder="Professional Email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="w-full p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
          <input type="password" placeholder="Create a Secure Password" required minLength="6" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />
          <input type="text" placeholder="Company / Institution" required value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} className="w-full p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826]" />

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Area of Expertise</label>
            <select required value={formData.expertise} onChange={e => setFormData({ ...formData, expertise: e.target.value })} className="w-full p-3 md:p-4 border rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#F9A826]">
              <option value="">Select Expertise</option>
              <option value="software">Software Engineering</option>
              <option value="business">Business Strategy & Entrepreneurship</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Brief Bio or LinkedIn Profile URL</label>
            <textarea
              placeholder="Tell us about yourself or paste your LinkedIn URL..."
              required
              rows="3"
              value={formData.bio}
              onChange={e => setFormData({ ...formData, bio: e.target.value })}
              className="w-full p-3 md:p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F9A826] resize-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-200">
              <AlertCircle size={18} className="shrink-0 mt-0.5" /> {error}
            </div>
          )}

          <button type="submit" disabled={isRegistering} className="w-full mt-2 py-4 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 transition-colors disabled:opacity-50 flex justify-center items-center gap-2">
            {isRegistering ? <Loader size={18} className="animate-spin" /> : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
