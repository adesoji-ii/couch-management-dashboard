import React, { useState } from 'react';
import { ArrowLeft, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { updatePassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function SettingsPage({ navigateTo, currentUser, team, dbOp }) {
  const [name, setName] = useState(currentUser?.name || '');
  const [teamName, setTeamName] = useState(team?.name || '');
  const [newPassword, setNewPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (name !== currentUser.name) await dbOp.updateUserProfile(currentUser.uid, { name });
      if (currentUser.role === 'student' && team && teamName !== team.name) await dbOp.updateTeamName(team.id, teamName);
      if (newPassword) await updatePassword(auth.currentUser, newPassword);
      showToast('success', 'Settings updated successfully.');
      setNewPassword('');
    } catch (err) {
      showToast('error', 'Error updating settings: ' + err.message);
    }
    setIsSaving(false);
  };

  const goBack = () => {
    if (currentUser.role === 'student') navigateTo('dashboard');
    else if (currentUser.role === 'admin') navigateTo('admin');
    else if (currentUser.role === 'judge') navigateTo('judge');
    else if (currentUser.role === 'mentor') navigateTo('mentor');
  };

  return (
    <div className="min-h-screen bg-[#FEF9F0] p-4 md:p-12 overflow-x-hidden">
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-start gap-3 p-4 rounded-xl shadow-lg text-sm font-medium max-w-sm ${toast.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
          {toast.type === 'error' ? <AlertCircle size={18} className="shrink-0 mt-0.5" /> : <CheckCircle size={18} className="shrink-0 mt-0.5" />}
          {toast.message}
        </div>
      )}

      <div className="max-w-2xl mx-auto pt-6 md:pt-0">
        <button onClick={goBack} className="flex items-center text-[#133C55] hover:underline font-bold mb-8">
          <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
        </button>

        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden mx-2 md:mx-0">
          <div className="bg-[#133C55] p-6 md:p-8 text-white">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Account Settings</h2>
            <p className="text-sm md:text-base text-blue-200">Update your profile and security preferences.</p>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 md:p-8 space-y-8">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-4 border-b pb-2">Personal Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full p-4 md:p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                  <input type="email" disabled value={currentUser?.email || ''} className="w-full p-4 md:p-3 border rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed" />
                  <p className="text-xs text-gray-400 mt-2">Email cannot be changed directly. Contact support.</p>
                </div>
              </div>
            </div>

            {currentUser?.role === 'student' && team && (
              <div>
                <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-4 border-b pb-2">Team Settings</h3>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Team Name</label>
                  <input type="text" required value={teamName} onChange={e => setTeamName(e.target.value)} className="w-full p-4 md:p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
                </div>
              </div>
            )}

            <div>
              <h3 className="text-lg md:text-xl font-bold text-[#133C55] mb-4 border-b pb-2">Security</h3>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">New Password (Optional)</label>
                <input type="password" minLength="6" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Leave blank to keep current password" className="w-full p-4 md:p-3 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button type="submit" disabled={isSaving} className="w-full md:w-auto px-8 py-4 md:py-3 bg-[#F9A826] text-[#133C55] font-bold rounded-xl shadow hover:bg-yellow-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {isSaving ? <Loader size={18} className="animate-spin" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
