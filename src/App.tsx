import { AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CmsProvider, useCms } from './cms/CmsContext';
import { isSupabaseConfigured } from './cms/supabaseClient';
import { CustomCursor } from './components/CustomCursor';
import { FloatingWidgets } from './components/FloatingWidgets';
import { Footer } from './components/Footer';
import { GlobalSearch } from './components/GlobalSearch';
import { PageTransition, ScrollProgressRail } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { AppProvider } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdminPage } from './pages/AdminPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { ContactPage } from './pages/ContactPage';
import { FacultyPage } from './pages/FacultyPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NewsEventsPage } from './pages/NewsEventsPage';
import { PrincipalPage } from './pages/PrincipalPage';
import { StudentCornerPage } from './pages/StudentCornerPage';

gsap.registerPlugin(ScrollTrigger);

function SmoothScrollManager() {
  const location = useLocation();
  const { isPasswordRecovery, recoveryError } = useCms();
  const isAdmin =
    isSupabaseConfigured &&
    (location.pathname.startsWith('/admin') || isPasswordRecovery || Boolean(recoveryError));

  useEffect(() => {
    if (isAdmin) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, [isAdmin]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return null;
}

function AppLayout() {
  const location = useLocation();
  const { isPasswordRecovery, recoveryError } = useCms();
  const isAdmin =
    isSupabaseConfigured &&
    (location.pathname.startsWith('/admin') || isPasswordRecovery || Boolean(recoveryError));
  const [preloaderDone, setPreloaderDone] = useState(false);

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <>
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}
      <ScrollProgressRail />
      <CustomCursor />
      <GlobalSearch />

      <div className="min-h-screen flex flex-col bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-[#EEF2F7]">
        <Navbar />
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
              <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
              <Route path="/principal" element={<PageTransition><PrincipalPage /></PageTransition>} />
              <Route path="/academics" element={<PageTransition><AcademicsPage /></PageTransition>} />
              <Route path="/admissions" element={<PageTransition><AdmissionsPage /></PageTransition>} />
              <Route path="/faculty" element={<PageTransition><FacultyPage /></PageTransition>} />
              <Route path="/student-corner" element={<PageTransition><StudentCornerPage /></PageTransition>} />
              <Route path="/news-events" element={<PageTransition><NewsEventsPage /></PageTransition>} />
              <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
              <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
      </div>

      <FloatingWidgets />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <CmsProvider>
        <HashRouter>
          <SmoothScrollManager />
          <AppLayout />
        </HashRouter>
      </CmsProvider>
    </AppProvider>
  );
}
