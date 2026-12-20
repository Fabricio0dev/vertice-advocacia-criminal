import { useCallback, useState } from 'react';
import type { Attorney, PracticeArea } from './data/siteContent';
import { useNivelMovimento } from './hooks/useReducedMotion';
import { scrollToTarget, useLenisGsap } from './hooks/useLenisGsap';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Preloader from './components/layout/Preloader';
import CustomCursor from './components/layout/CustomCursor';
import HeroStage from './components/sections/HeroStage';
import TeamSection from './components/sections/TeamSection';
import DifferentialsSection from './components/sections/DifferentialsSection';
import FaqSection from './components/sections/FaqSection';
import ContactSection from './components/sections/ContactSection';
import PracticeDrawer from './components/ui/PracticeDrawer';
import AttorneyModal from './components/ui/AttorneyModal';
import PrivacyModal from './components/ui/PrivacyModal';
import { ToastProvider } from './components/ui/Toast';

export default function App() {
  const nivel = useNivelMovimento();
  const reduced = nivel === 'reduzido';
  // Rolagem com inércia só no nível completo; no suave a rolagem é nativa.
  useLenisGsap(nivel !== 'completo');
  const [ready, setReady] = useState(false);
  const [area, setArea] = useState<PracticeArea | null>(null);
  const [person, setPerson] = useState<Attorney | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const [subject, setSubject] = useState('');

  const onReady = useCallback(() => setReady(true), []);
  const closeArea = useCallback(() => setArea(null), []);
  const closePerson = useCallback(() => setPerson(null), []);
  const closePrivacy = useCallback(() => setPrivacy(false), []);

  const discuss = useCallback((a: PracticeArea) => {
    setSubject(a.title);
    setArea(null);
    window.setTimeout(() => {
      scrollToTarget('#contato');
      window.setTimeout(() => document.getElementById('f-name')?.focus({ preventScroll: true }), 1700);
    }, 450);
  }, []);

  return (
    <ToastProvider>
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <Preloader reduced={reduced} onDone={onReady} />
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        <HeroStage reduced={reduced} ready={ready} onOpenArea={setArea} />
        <TeamSection onOpen={setPerson} reduced={reduced} />
        <DifferentialsSection reduced={reduced} />
        <FaqSection />
        <ContactSection subject={subject} onSubjectChange={setSubject} />
      </main>
      <Footer onPrivacy={() => setPrivacy(true)} reduced={reduced} />
      <PracticeDrawer area={area} onClose={closeArea} onDiscuss={discuss} />
      <AttorneyModal person={person} onClose={closePerson} />
      <PrivacyModal open={privacy} onClose={closePrivacy} />
      <CustomCursor />
      <div className="film-grain" aria-hidden="true" />
    </ToastProvider>
  );
}
