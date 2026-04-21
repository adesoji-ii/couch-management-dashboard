import React, { useState, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { signInWithCustomToken, signInAnonymously, onAuthStateChanged, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { collection, onSnapshot, doc, setDoc, updateDoc, getDoc, addDoc, query, where, deleteDoc } from 'firebase/firestore';
import { auth, db, appId } from './firebase';

import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import TeamRegistration from './components/TeamRegistration';
import ProfessionalOnboarding from './components/ProfessionalOnboarding';
import MainDashboard from './components/MainDashboard';
import CurriculumHub from './components/CurriculumHub';
import AdminDashboard from './components/AdminDashboard';
import JudgeDashboard from './components/JudgeDashboard';
import MentorDashboard from './components/MentorDashboard';
import JoinTeam from './components/JoinTeam';
import ShowcaseGallery from './components/ShowcaseGallery';
import SettingsPage from './components/SettingsPage';

const FIREBASE_API_KEY = 'AIzaSyB6EdjA-mq_AI9SlGzpKuXZ1o6YsbfDiII';

export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);

  const [fbUser, setFbUser] = useState(null);
  const [isFbLoading, setIsFbLoading] = useState(true);

  const [teams, setTeams] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [mentorNotes, setMentorNotes] = useState([]);
  const [competitionStage, setCompetitionStage] = useState(3);
  const [mailLogs, setMailLogs] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [activeTeamId, setActiveTeamId] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { console.error("Auth Error:", err); }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user && !user.isAnonymous) {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const userData = { uid: user.uid, ...docSnap.data() };
          setCurrentUser(userData);
          if (userData.teamId) setActiveTeamId(userData.teamId);
        }
      } else { setCurrentUser(null); }
      setIsFbLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!fbUser) return;

    const unsubTeams = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'teams'), (snap) => setTeams(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubSettings = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'global'), (docSnap) => { if (docSnap.exists()) setCompetitionStage(docSnap.data().competitionStage || 3); });

    if (fbUser.isAnonymous) {
      return () => { unsubTeams(); unsubSettings(); };
    }

    const unsubPros = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'professionals'), (snap) => setProfessionals(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubSubs = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'submissions'), (snap) => setSubmissions(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubNotes = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'mentorNotes'), (snap) => setMentorNotes(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubMail = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'mail'), (snap) => setMailLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))), () => {});
    const unsubAudit = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'auditLog'), (snap) => setAuditLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))), () => {});
    const unsubAdmins = onSnapshot(
      query(collection(db, 'artifacts', appId, 'public', 'data', 'users'), where('role', '==', 'admin')),
      (snap) => setAdminUsers(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    return () => { unsubTeams(); unsubPros(); unsubSubs(); unsubNotes(); unsubSettings(); unsubMail(); unsubAudit(); unsubAdmins(); };
  }, [fbUser]);

  const dbOp = {
    createUserProfile: async (uid, profileData) => await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', uid), profileData),
    registerTeam: async (teamData) => { const d = doc(collection(db, 'artifacts', appId, 'public', 'data', 'teams')); await setDoc(d, teamData); return d.id; },
    registerPro: async (proData) => { const d = doc(collection(db, 'artifacts', appId, 'public', 'data', 'professionals')); await setDoc(d, proData); return d.id; },
    updateStage: async (stageNum) => await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'global'), { competitionStage: stageNum }, { merge: true }),
    submitProject: async (subData) => await setDoc(doc(collection(db, 'artifacts', appId, 'public', 'data', 'submissions')), subData),
    submitScore: async (subId, scoreData) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', subId), scoreData),
    addMentorNote: async (noteData) => await setDoc(doc(collection(db, 'artifacts', appId, 'public', 'data', 'mentorNotes')), noteData),
    assignMentor: async (teamId, mentorId) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'teams', teamId), { mentorId }),
    updateTeamProgress: async (teamId, modules) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'teams', teamId), { completedModules: modules }),
    updateUserProfile: async (uid, data) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', uid), data),
    updateTeamName: async (teamId, newName) => await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'teams', teamId), { name: newName }),
    queueEmail: async (toEmail, subject, htmlContent) => {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'mail'), {
        to: toEmail, message: { subject: subject, html: htmlContent }, status: 'Queued', createdAt: new Date().toISOString()
      });
    },
    logAuditEvent: async (action, actor, details) => {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'auditLog'), {
        action, actor, details, timestamp: new Date().toISOString()
      });
    },
    updateSubmission: async (subId, updatedData) => {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', subId), updatedData);
    },
    addMemberToTeam: async (teamId, newMember, currentMembers) => {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'teams', teamId), {
        members: [...currentMembers, newMember]
      });
    },
    inviteAdmin: async (name, email, invitedBy) => {
      const tempPassword = Math.random().toString(36).slice(-8) + 'Aa1!';
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: tempPassword, returnSecureToken: false })
        }
      );
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || 'Failed to create account');
      }
      const data = await res.json();
      const uid = data.localId;
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', uid), {
        name, email, role: 'admin', invitedBy, invitedAt: new Date().toISOString()
      });
      await sendPasswordResetEmail(auth, email);
    },
    removeAdmin: async (uid, email, removedBy) => {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', uid));
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'auditLog'), {
        action: 'ADMIN_REMOVED', actor: removedBy, details: `Admin access removed for ${email}`, timestamp: new Date().toISOString()
      });
    }
  };

  const navigateTo = (view) => { setCurrentView(view); window.scrollTo(0, 0); };

  const handleLoginRoute = (userData) => {
    if (userData.teamId) setActiveTeamId(userData.teamId);
    if (userData.role === 'student') navigateTo('dashboard');
    if (userData.role === 'admin') navigateTo('admin');
    if (userData.role === 'judge') navigateTo('judge');
    if (userData.role === 'mentor') navigateTo('mentor');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      navigateTo('landing');
      try { await signInAnonymously(auth); } catch (_) {}
    } catch (e) { console.error(e); }
  };

  if (isFbLoading) {
    return (
      <div className="min-h-screen bg-[#FEF9F0] flex flex-col items-center justify-center">
        <Loader className="text-[#F9A826] animate-spin mb-4" size={48} />
        <h2 className="text-2xl font-bold text-[#133C55]">Connecting to Cloud Storage...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FEF9F0] font-sans text-gray-800">
      {currentView === 'landing' && <LandingPage navigateTo={navigateTo} currentUser={currentUser} handleLogout={handleLogout} competitionStage={competitionStage} />}
      {currentView === 'login' && <LoginPage navigateTo={navigateTo} handleLoginRoute={handleLoginRoute} />}
      {currentView === 'register-team' && <TeamRegistration navigateTo={navigateTo} dbOp={dbOp} handleLoginRoute={handleLoginRoute} />}
      {currentView === 'onboard-pro' && <ProfessionalOnboarding navigateTo={navigateTo} dbOp={dbOp} handleLoginRoute={handleLoginRoute} />}
      {currentView === 'dashboard' && <MainDashboard navigateTo={navigateTo} team={teams.find(t => t.id === activeTeamId)} competitionStage={competitionStage} submissions={submissions} dbOp={dbOp} mentorNotes={mentorNotes} handleLogout={handleLogout} currentUser={currentUser} />}
      {currentView === 'admin' && <AdminDashboard navigateTo={navigateTo} teams={teams} submissions={submissions} dbOp={dbOp} professionals={professionals} competitionStage={competitionStage} handleLogout={handleLogout} mailLogs={mailLogs} auditLogs={auditLogs} adminUsers={adminUsers} currentUser={currentUser} />}
      {currentView === 'judge' && <JudgeDashboard navigateTo={navigateTo} submissions={submissions} dbOp={dbOp} handleLogout={handleLogout} />}
      {currentView === 'mentor' && <MentorDashboard navigateTo={navigateTo} teams={teams} submissions={submissions} mentorNotes={mentorNotes} professionals={professionals} dbOp={dbOp} handleLogout={handleLogout} currentUser={currentUser} />}
      {currentView === 'curriculum' && <CurriculumHub navigateTo={navigateTo} team={teams.find(t => t.id === activeTeamId)} dbOp={dbOp} handleLogout={handleLogout} />}
      {currentView === 'showcase' && <ShowcaseGallery navigateTo={navigateTo} teams={teams} submissions={submissions} competitionStage={competitionStage} />}
      {currentView === 'settings' && <SettingsPage navigateTo={navigateTo} currentUser={currentUser} team={teams.find(t => t.id === activeTeamId)} dbOp={dbOp} />}
      {currentView === 'join-team' && <JoinTeam navigateTo={navigateTo} dbOp={dbOp} teams={teams} handleLoginRoute={handleLoginRoute} />}
    </div>
  );
}
