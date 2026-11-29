import { useEffect, useState } from 'react';
import EspaceAuthVue from './EspaceAuthVue.jsx';
import PageAccueil from './PageAccueil.jsx';
import DetailCours from './DetailCours.jsx';
import {
  clearStoredSession,
  getMeRequest,
  getStoredSession,
  logoutRequest,
  saveStoredSession,
} from '../services/api.js';

function Navigation() {
  const [session, setSession] = useState(() => getStoredSession());
  const [page, setPage] = useState('accueil');
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [pendingCourseId, setPendingCourseId] = useState(null);
  const [checkingSession, setCheckingSession] = useState(Boolean(session));
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const stored = getStoredSession();
    if (!stored) {
      setCheckingSession(false);
      return;
    }
    let actif = true;
    async function verifierSession() {
      try {
        const user = await getMeRequest((updated) => { if (actif) setSession(updated); });
        if (!actif) return;
        const freshSession = { ...(getStoredSession() || stored), user };
        saveStoredSession(freshSession);
        setSession(freshSession);
      } catch {
        if (!actif) return;
        clearStoredSession();
        setSession(null);
      } finally {
        if (actif) setCheckingSession(false);
      }
    }
    verifierSession();
    return () => { actif = false; };
  }, []);

  function gererConnexionReussie(sessionData) {
    setSession(sessionData);
    setSelectedCourseId(pendingCourseId);
    setPendingCourseId(null);
    setPage('accueil');
  }

  async function gererDeconnexion() {
    try {
      await logoutRequest(session?.refresh_token);
    } catch {
      // Session locale supprimée même si la requête échoue.
    } finally {
      clearStoredSession();
      setSession(null);
      setSelectedCourseId(null);
      setPendingCourseId(null);
      setPage('accueil');
    }
  }

  function ouvrirConnexion(courseId = null) {
    setPendingCourseId(courseId);
    setPage('connexion');
  }

  function retournerAccueil() {
    setPendingCourseId(null);
    setSelectedCourseId(null);
    setPage('accueil');
  }

  if (checkingSession) {
    return (
      <div className="home-shell">
        <div className="catalog-empty">Vérification de votre session...</div>
      </div>
    );
  }

  if (page === 'connexion' || page === 'inscription') {
    return (
      <EspaceAuthVue
        page={page}
        pendingCourseId={pendingCourseId}
        onConnexion={gererConnexionReussie}
        onChangerPage={setPage}
        onRetourAccueil={retournerAccueil}
      />
    );
  }

  if (selectedCourseId) {
    return (
      <DetailCours
        courseId={selectedCourseId}
        session={session}
        onRetour={retournerAccueil}
        onOuvrirConnexion={() => ouvrirConnexion(selectedCourseId)}
        onSessionMiseAJour={setSession}
      />
    );
  }

  return (
    <PageAccueil
      key={session?.user?.id || 'visiteur'}
      session={session}
      onOuvrirConnexion={ouvrirConnexion}
      onOuvrirInscription={() => { setPendingCourseId(null); setPage('inscription'); }}
      onDeconnexion={gererDeconnexion}
      onSelectionnerCours={setSelectedCourseId}
      onSessionMiseAJour={setSession}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
    />
  );
}

export default Navigation;
