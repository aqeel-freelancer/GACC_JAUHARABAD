import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/collegeData';
import { CrestLogo } from './CrestLogo';

export function Navbar() {
  const { theme, toggleTheme, language, toggleLanguage, setIsSearchOpen } = useApp();
  const location = useLocation();
  const copy = UI_COPY[language];

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const solidHeader = scrolled || !isHome;

  const institutionLinks = [
    { label: copy.nav.about, to: '/about' },
    { label: copy.nav.principal, to: '/principal' },
    { label: copy.nav.faculty, to: '/faculty' },
    { label: copy.nav.gallery, to: '/gallery' },
  ];

  const academicsLinks = [
    { label: copy.nav.academics, to: '/academics' },
    { label: copy.nav.studentCorner, to: '/student-corner' },
    { label: copy.nav.news, to: '/news-events' },
  ];

  const isGroupActive = (paths: string[]) => paths.includes(location.pathname);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          solidHeader
            ? 'bg-white/95 dark:bg-[#0B1830]/95 backdrop-blur-md border-b border-[#0B1830]/10 dark:border-white/10 py-3'
            : 'bg-gradient-to-b from-[#0B1830]/75 via-[#0B1830]/35 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Lockup */}
          <Link
            to="/"
            className={`flex items-center gap-2.5 whitespace-nowrap shrink-0 group ${
              solidHeader ? 'text-[#0B1830] dark:text-white' : 'text-white'
            }`}
            aria-label="Govt. Associate College of Commerce, Jauharabad Home"
          >
            <CrestLogo
              size={34}
              className="transition-transform duration-300 group-hover:scale-105 shrink-0"
            />
            <span className="font-serif text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap shrink-0">
              {copy.brandShort}
            </span>
          </Link>

          {/* Zone 2: Clean Single-line Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className={`hidden lg:flex items-center gap-7 text-sm font-medium ${
              solidHeader ? 'text-[#0B1830]/80 dark:text-white/80' : 'text-white/90'
            }`}
          >
            <Link
              to="/"
              data-active={location.pathname === '/'}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#D4AF37] transition-colors"
            >
              {copy.nav.home}
            </Link>

            {/* Institution Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('institution')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'institution' ? null : 'institution'))
                }
                aria-expanded={openDropdown === 'institution'}
                data-active={isGroupActive(['/about', '/principal', '/faculty', '/gallery'])}
                className="nav-link-underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                {copy.nav.institution}
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200" />
              </button>
              <AnimatePresence>
                {openDropdown === 'institution' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-full left-0 pt-3 min-w-[210px]"
                  >
                    <div className="bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 shadow-xl py-2">
                      {institutionLinks.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`block px-5 py-2.5 text-sm whitespace-nowrap transition-colors ${
                            location.pathname === item.to
                              ? 'text-[#D4AF37] font-medium bg-[#0B1830]/5 dark:bg-white/5'
                              : 'text-[#0B1830]/85 dark:text-white/85 hover:text-[#D4AF37] hover:bg-[#0B1830]/[0.03] dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Academics Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('academics')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'academics' ? null : 'academics'))
                }
                aria-expanded={openDropdown === 'academics'}
                data-active={isGroupActive(['/academics', '/student-corner', '/news-events'])}
                className="nav-link-underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                {copy.nav.academics}
                <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200" />
              </button>
              <AnimatePresence>
                {openDropdown === 'academics' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute top-full left-0 pt-3 min-w-[210px]"
                  >
                    <div className="bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 shadow-xl py-2">
                      {academicsLinks.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className={`block px-5 py-2.5 text-sm whitespace-nowrap transition-colors ${
                            location.pathname === item.to
                              ? 'text-[#D4AF37] font-medium bg-[#0B1830]/5 dark:bg-white/5'
                              : 'text-[#0B1830]/85 dark:text-white/85 hover:text-[#D4AF37] hover:bg-[#0B1830]/[0.03] dark:hover:bg-white/[0.04]'
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/admissions"
              data-active={location.pathname === '/admissions'}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#D4AF37] transition-colors"
            >
              {copy.nav.admissions}
            </Link>

            <Link
              to="/contact"
              data-active={location.pathname === '/contact'}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#D4AF37] transition-colors"
            >
              {copy.nav.contact}
            </Link>
          </nav>

          {/* Zone 3: Utilities + Primary Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open global search"
              className={`w-9 h-9 inline-flex items-center justify-center rounded-sm transition-colors cursor-pointer ${
                solidHeader
                  ? 'text-[#0B1830]/80 hover:text-[#D4AF37] dark:text-white/80 dark:hover:text-[#D4AF37]'
                  : 'text-white/90 hover:text-[#D4AF37]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language between English and Urdu"
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 h-9 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                solidHeader
                  ? 'text-[#0B1830]/80 hover:text-[#D4AF37] dark:text-white/80 dark:hover:text-[#D4AF37]'
                  : 'text-white/90 hover:text-[#D4AF37]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'اردو' : 'EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light and dark theme"
              className={`hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-sm transition-colors cursor-pointer ${
                solidHeader
                  ? 'text-[#0B1830]/80 hover:text-[#D4AF37] dark:text-white/80 dark:hover:text-[#D4AF37]'
                  : 'text-white/90 hover:text-[#D4AF37]'
              }`}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <Link
              to="/admissions"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#D4AF37] text-[#0B1830] hover:bg-[#E5C96B] rounded-sm transition-colors whitespace-nowrap shrink-0"
            >
              {copy.applyNow}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open mobile navigation menu"
              className={`lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-sm cursor-pointer ${
                solidHeader ? 'text-[#0B1830] dark:text-white' : 'text-white'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[70] bg-[#0B1830] text-white flex flex-col justify-between px-6 py-6 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2.5 text-white">
                <CrestLogo size={36} />
                <span className="font-serif text-lg font-semibold">{copy.brandShort}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close mobile menu"
                className="w-11 h-11 inline-flex items-center justify-center text-white/80 hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="my-10 flex flex-col divide-y divide-white/10">
              {[
                { label: copy.nav.home, to: '/' },
                { label: copy.nav.about, to: '/about' },
                { label: copy.nav.principal, to: '/principal' },
                { label: copy.nav.academics, to: '/academics' },
                { label: copy.nav.admissions, to: '/admissions' },
                { label: copy.nav.faculty, to: '/faculty' },
                { label: copy.nav.studentCorner, to: '/student-corner' },
                { label: copy.nav.news, to: '/news-events' },
                { label: copy.nav.gallery, to: '/gallery' },
                { label: copy.nav.contact, to: '/contact' },
              ].map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: language === 'ur' ? 18 : -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.03, duration: 0.35 }}
                >
                  <Link
                    to={item.to}
                    className={`block py-3.5 font-serif text-2xl transition-colors ${
                      location.pathname === item.to
                        ? 'text-[#D4AF37]'
                        : 'text-white/90 hover:text-[#D4AF37]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/15">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm border border-white/25 rounded-sm text-white hover:border-[#D4AF37] cursor-pointer"
                >
                  <Globe className="w-4 h-4" />
                  <span>{language === 'en' ? 'اردو' : 'English'}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm border border-white/25 rounded-sm text-white hover:border-[#D4AF37] cursor-pointer"
                >
                  {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
                </button>
              </div>
              <Link
                to="/admissions"
                className="inline-flex items-center justify-center px-6 py-2.5 bg-[#D4AF37] text-[#0B1830] text-sm font-semibold rounded-sm"
              >
                {copy.applyNow}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
