import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, FileText, GraduationCap, HelpCircle, Landmark, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ACADEMIC_PROGRAMS, FAQS, NOTICES, UI_COPY } from '../data/collegeData';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  group: 'Pages' | 'Programs' | 'Notices' | 'FAQs';
  to: string;
}

export function GlobalSearch() {
  const { isSearchOpen, setIsSearchOpen, language } = useApp();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const copy = UI_COPY[language];

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  const index = useMemo<SearchEntry[]>(() => {
    const pages: SearchEntry[] = [
      { id: 'p-home', title: copy.nav.home, subtitle: 'Official overview and announcements', group: 'Pages', to: '/' },
      { id: 'p-about', title: copy.nav.about, subtitle: 'History, mission, location & governance', group: 'Pages', to: '/about' },
      { id: 'p-principal', title: copy.nav.principal, subtitle: 'Office of the Principal & administration', group: 'Pages', to: '/principal' },
      { id: 'p-academics', title: copy.nav.academics, subtitle: 'D.Com, ADP Commerce, DIT & I.Com curricula', group: 'Pages', to: '/academics' },
      { id: 'p-admissions', title: copy.nav.admissions, subtitle: 'Eligibility, documents checklist & enquiry form', group: 'Pages', to: '/admissions' },
      { id: 'p-faculty', title: copy.nav.faculty, subtitle: 'Academic departments & faculty status', group: 'Pages', to: '/faculty' },
      { id: 'p-student', title: copy.nav.studentCorner, subtitle: 'Societies, scholarships & guidelines', group: 'Pages', to: '/student-corner' },
      { id: 'p-news', title: copy.nav.news, subtitle: 'Official notice board & downloads', group: 'Pages', to: '/news-events' },
      { id: 'p-gallery', title: copy.nav.gallery, subtitle: 'Campus architectural visual archive', group: 'Pages', to: '/gallery' },
      { id: 'p-contact', title: copy.nav.contact, subtitle: 'Phone, email, map & enquiry desk', group: 'Pages', to: '/contact' },
    ];

    const programs: SearchEntry[] = ACADEMIC_PROGRAMS.map((p) => ({
      id: `prog-${p.id}`,
      title: `${p.code} — ${p.title}`,
      subtitle: `${p.level} · ${p.affiliation}`,
      group: 'Programs',
      to: `/academics#${p.id}`,
    }));

    const notices: SearchEntry[] = NOTICES.map((n) => ({
      id: `not-${n.id}`,
      title: n.title,
      subtitle: `${n.category} · ${n.status}`,
      group: 'Notices',
      to: '/news-events',
    }));

    const faqs: SearchEntry[] = FAQS.map((f) => ({
      id: `faq-${f.id}`,
      title: f.question,
      subtitle: f.answer.slice(0, 96) + '…',
      group: 'FAQs',
      to: '/admissions#faqs',
    }));

    return [...pages, ...programs, ...notices, ...faqs];
  }, [copy]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, index]);

  const handleSelect = (to: string) => {
    setIsSearchOpen(false);
    navigate(to);
  };

  const iconForGroup = (group: SearchEntry['group']) => {
    if (group === 'Programs') return <GraduationCap className="w-4 h-4 text-[#087F5B]" />;
    if (group === 'Notices') return <FileText className="w-4 h-4 text-[#D4AF37]" />;
    if (group === 'FAQs') return <HelpCircle className="w-4 h-4 text-[#153E75] dark:text-[#D4AF37]" />;
    return <Landmark className="w-4 h-4 text-[#0B1830]/60 dark:text-white/60" />;
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] bg-[#0B1830]/75 backdrop-blur-sm flex items-start justify-center pt-20 sm:pt-28 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-[#0B1830] border border-[#0B1830]/15 dark:border-white/15 shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Search college website"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-[#0B1830]/10 dark:border-white/10">
              <Search className="w-5 h-5 text-[#D4AF37] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="w-full bg-transparent text-base text-[#0B1830] dark:text-white placeholder:text-[#0B1830]/45 dark:placeholder:text-white/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#0B1830]/60 dark:text-white/60 hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto divide-y divide-[#0B1830]/6 dark:divide-white/8">
              {results.length > 0 ? (
                results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.to)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-[#F5F7FA] dark:hover:bg-white/[0.04] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 shrink-0">{iconForGroup(item.group)}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0B1830] dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#0B1830]/55 dark:text-white/55 truncate mt-0.5">
                          {item.group} · {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0B1830]/35 dark:text-white/35 group-hover:text-[#D4AF37] shrink-0 transition-transform group-hover:translate-x-1" />
                  </button>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <p className="font-serif text-lg text-[#0B1830] dark:text-white">
                    No matching records found
                  </p>
                  <p className="text-sm text-[#0B1830]/60 dark:text-white/60 mt-1">
                    Try searching for D.Com, ADP, Admissions, PBTE, or Contact.
                  </p>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#F5F7FA] dark:bg-[#071021] border-t border-[#0B1830]/10 dark:border-white/10 flex items-center justify-between text-xs text-[#0B1830]/55 dark:text-white/55">
              <span>Press Esc to close</span>
              <span>Cmd/Ctrl + K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
