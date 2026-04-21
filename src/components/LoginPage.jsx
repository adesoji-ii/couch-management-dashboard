import React, { useState } from 'react';
import { ArrowLeft, Loader, CheckCircle } from 'lucide-react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, appId } from '../firebase';

export default function LoginPage({ navigateTo, handleLoginRoute }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('login');
  const [resetSent, setResetSent] = useState(false);

  const onLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCred.user.uid;
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        handleLoginRoute({ uid, ...docSnap.data() });
      } else {
        setError('Account verified, but profile data is missing. Please contact support.');
      }
    } catch (err) {
      setError('Login failed. Please check your email and password.');
    }
    setIsLoading(false);
  };

  const onResetSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, email);
      setResetSent(true);
    } catch (err) {
      setError('Could not send reset email. Please check the address and try again.');
    }
    setIsLoading(false);
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setResetSent(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 md:p-6 relative">
      <button onClick={() => navigateTo('landing')} className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center text-[#133C55] hover:underline font-bold">
        <ArrowLeft size={16} className="mr-2" /> <span className="hidden md:inline">Back to Home</span>
      </button>

      <div className="max-w-md w-full bg-white p-6 md:p-8 rounded-xl shadow-lg border-t-4 border-[#F9A826]">
        {mode === 'login' ? (
          <>
            <h2 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2 text-center">Welcome Back</h2>
            <p className="text-gray-500 mb-8 text-center text-sm md:text-base">Sign in to your COUCH portal.</p>

            <form onSubmit={onLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 md:p-4 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-gray-700">Password</label>
                  <button type="button" onClick={() => switchMode('reset')} className="text-xs text-[#133C55] hover:underline font-medium">
                    Forgot password?
                  </button>
                </div>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 md:p-4 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
              </div>
              {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
              <button type="submit" disabled={isLoading} className="w-full py-4 bg-[#133C55] text-white font-bold rounded-xl shadow hover:bg-blue-900 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2">
                {isLoading ? <Loader size={18} className="animate-spin" /> : 'Sign In'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2 text-center">Reset Password</h2>
            <p className="text-gray-500 mb-8 text-center text-sm md:text-base">
              Enter your email and we'll send you a link to reset your password.
            </p>

            {resetSent ? (
              <div className="flex flex-col items-center gap-4 py-4">
                <CheckCircle size={48} className="text-green-500" />
                <p className="text-center text-gray-700 font-medium text-sm">
                  Check your inbox — a reset link has been sent to <strong>{email}</strong>.
                </p>
                <button onClick={() => switchMode('login')} className="text-sm text-[#133C55] font-bold hover:underline mt-2">
                  Back to Sign In
                </button>
              </div>
            ) : (
              <form onSubmit={onResetSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 md:p-4 border rounded-xl focus:ring-2 focus:ring-[#F9A826] outline-none" />
                </div>
                {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
                <button type="submit" disabled={isLoading} className="w-full py-4 bg-[#133C55] text-white font-bold rounded-xl shadow hover:bg-blue-900 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                  {isLoading ? <Loader size={18} className="animate-spin" /> : 'Send Reset Link'}
                </button>
                <button type="button" onClick={() => switchMode('login')} className="w-full text-sm text-gray-500 hover:underline text-center">
                  Back to Sign In
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
