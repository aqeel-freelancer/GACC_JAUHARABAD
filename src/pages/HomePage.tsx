import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  GraduationCap,
  Laptop,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import 'swiper/css';
import 'swiper/css/pagination';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { useCms } from '../cms/CmsContext';
import { Lightbox } from '../components/Lightbox';
import { MagneticButton } from '../components/MagneticButton';
import {
  AnimatedCounter,
  MaskImageReveal,
  RevealWords,
  SectionFade,
} from '../components/MotionPrimitives';
import { NoticeModal, downloadNoticeFile } from '../components/NoticeModal';
import { SeoHead } from '../components/SeoHead';
import { TiltCard } from '../components/TiltCard';
import { useApp } from '../context/AppContext';
import {
  ACADEMIC_PROGRAMS,
  COLLEGE_INFO,
  COLLEGE_MEDIA,
  COLLEGE_STATS,
  GALLERY_ITEMS,
  NOTICES,
  NoticeItem,
  UI_COPY,
  WHY_CHOOSE_ITEMS,
} from '../data/collegeData';

gsap.registerPlugin(ScrollTrigger);

const ICON_MAP = {
  shield: ShieldCheck,
  book: BookOpen,
  users: Users,
  laptop: Laptop,
  compass: Compass,
};

const PROGRAM_ICON_MAP = {
  calculator: Calculator,
  graduation: GraduationCap,
  laptop: Laptop,
  book: BookOpen,
};

const PROGRAM_ACCENT_MAP = {
  navy: 'from-[#0B1830] via-[#10254A] to-[#153E75]',
  royal: 'from-[#10254A] via-[#153E75] to-[#0B1830]',
  emerald: 'from-[#0B1830] via-[#0B3B3C] to-[#087F5B]',
  slate: 'from-[#071021] via-[#11243E] to-[#1E3A5F]',
};

const GALLERY_FILTERS = ['All', 'Campus', 'Leadership', 'Faculty & Staff', 'Events'] as const;

export function HomePage() {
  const { language, setCursorLabel, showToast } = useApp();
  const { notices: cmsNotices } = useCms();
  const copy = UI_COPY[language];

  const heroRef = useRef<HTMLElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const facultyImgRef = useRef<HTMLDivElement>(null);
  const principalImgRef = useRef<HTMLDivElement>(null);

  const [galleryFilter, setGalleryFilter] = useState<(typeof GALLERY_FILTERS)[number]>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === galleryFilter);
  }, [galleryFilter]);

  const combinedNotices = useMemo<NoticeItem[]>(() => {
    const published: NoticeItem[] = cmsNotices
      .filter((n) => n.status === 'Published')
      .map((n) => ({
        id: n.id,
        category: n.category,
        date: new Date(n.updatedAt).toLocaleDateString(),
        title: n.title,
        excerpt: n.content.slice(0, 140) + (n.content.length > 140 ? '…' : ''),
        body: n.content,
        fileName: `${n.title.replace(/[^a-z0-9]+/gi, '_')}.txt`,
        status: 'Published Notice',
      }));
    return [...published, ...NOTICES];
  }, [cmsNotices]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Hero subtle parallax on original campus photograph
      if (heroRef.current && heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Faculty group smooth reveal
      if (facultyImgRef.current) {
        gsap.fromTo(
          facultyImgRef.current,
          { opacity: 0, y: 32, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: facultyImgRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

      // Principal portrait smooth reveal
      if (principalImgRef.current) {
        gsap.fromTo(
          principalImgRef.current,
          { opacity: 0, y: 28, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: principalImgRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

    });

    return () => {
      ctx.revert();
    };
  }, []);

  const scrollToIntro = () => {
    const el = document.getElementById('about-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <SeoHead
        title="Govt. Associate College of Commerce, Jauharabad"
        description="Official portal for Govt. Associate College of Commerce, Jauharabad, District Khushab, Punjab. Explore programs, faculty, admissions, and notices."
      />

      {/* 1. HOMEPAGE HERO — ORIGINAL COLLEGE BUILDING PHOTOGRAPH */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] flex flex-col justify-between bg-[#0B1830] text-white overflow-hidden"
      >
        <div
          ref={heroBgRef}
          className="absolute inset-0 will-change-transform pointer-events-none"
        >
          <img
            src={COLLEGE_MEDIA.heroCampus}
            alt="Govt. Associate College of Commerce, Jauharabad red-brick campus building"
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover object-center animate-ken-burns"
          />
          {/* Subtle measured navy gradient to keep building architecture bright & text razor legible */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1830]/88 via-[#0B1830]/42 to-[#0B1830]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1830]/84 via-[#0B1830]/38 to-transparent" />
        </div>

        {/* Top spacing for fixed navbar */}
        <div className="h-24 shrink-0" />

        {/* Hero Copy */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 py-12 sm:py-16">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs sm:text-sm tracking-[0.18em] text-[#E5C96B] font-medium mb-4"
          >
            JAUHARABAD, PUNJAB, PAKISTAN
          </motion.p>

          <RevealWords
            as="h1"
            text={language === 'ur' ? copy.heroTitle : 'GOVT. ASSOCIATE COLLEGE OF COMMERCE'}
            delay={0.22}
            className="font-serif text-[clamp(2.15rem,4.5vw,4.15rem)] font-semibold leading-[1.1] tracking-tight text-white max-w-4xl"
          />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="mt-2 font-serif text-lg sm:text-2xl tracking-[0.1em] text-white/92"
          >
            {language === 'ur' ? 'جوہرآباد، ضلع خوشاب، پنجاب' : 'JAUHARABAD, PUNJAB, PAKISTAN'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="h-px w-28 bg-[#D4AF37] my-6 origin-left"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif italic text-xl sm:text-2xl text-[#E5C96B]"
          >
            {copy.heroTagline}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton to="/about" variant="gold">
              {copy.exploreCollege}
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton to="/admissions" variant="ghostLight">
              {copy.admissionsBtn}
            </MagneticButton>
          </motion.div>
        </div>

        {/* Quiet announcement strip & scroll trigger */}
        <div className="relative z-10 border-t border-white/15 bg-[#0B1830]/65 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-white/85">
              <span className="text-[#D4AF37] font-medium mr-2">Announcement:</span>
              {copy.noticeTicker}
            </p>
            <button
              type="button"
              onClick={scrollToIntro}
              aria-label="Scroll to About Our College"
              className="inline-flex items-center gap-2 text-xs text-white/80 hover:text-[#D4AF37] transition-colors shrink-0 cursor-pointer"
            >
              <span>Scroll</span>
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </motion.span>
            </button>
          </div>
        </div>
      </section>

      {/* OFFICIAL COLLEGE BANNER */}
      <section
        aria-label="Official college courses banner"
        className="bg-[#0B1830] py-4 sm:py-6 border-y border-[#D4AF37]/25"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <SectionFade>
            <Link
              to="/admissions"
              className="block overflow-hidden rounded-sm shadow-[0_12px_36px_rgba(0,0,0,0.35)] ring-1 ring-white/15 hover:ring-[#D4AF37]/60 transition-all"
            >
              <img
                src={COLLEGE_MEDIA.collegeBanner}
                alt="Govt. Associate College of Commerce, Jauharabad — For Boys & Girls — Courses offered: ICS, D.Com (IT), I.Com (IT), FA (IT), A.DC / BBA (Four Semester), Computer Course. Contact: 0454-920038 / 0300-6070050"
                className="w-full h-auto block"
              />
            </Link>
          </SectionFade>
        </div>
      </section>

      {/* 2. ABOUT OUR COLLEGE */}
      <section
        id="about-section"
        className="py-24 sm:py-32 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-[#EEF2F7]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <SectionFade>
                <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                  About Our College
                </p>
                <RevealWords
                  text={copy.introTitle}
                  className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.15] text-[#0B1830] dark:text-white"
                />
                <div className="h-px w-16 bg-[#D4AF37] my-6" />
                <p className="editorial-dropcap text-base leading-[1.85] text-[#0B1830]/80 dark:text-white/80 max-w-xl">
                  Situated near DHQ Hospital in Jauharabad, District Khushab, Govt. Associate
                  College of Commerce serves as a dedicated public-sector gateway to commercial,
                  financial, and technical education across the region. Guided by the Higher
                  Education Department, Government of Punjab, the institution emphasizes disciplined
                  scholarship, ethical conduct, and career-oriented curricula.
                </p>
                <p className="mt-4 text-sm sm:text-base leading-[1.8] text-[#0B1830]/70 dark:text-white/70 max-w-xl">
                  Historically referenced in public records as Government College of Commerce and
                  Government Institute of Commerce, Jauharabad, our mission remains unchanged:
                  equipping every learner with sound foundations in accounting, economics, banking,
                  and digital literacy.
                </p>

                <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-[#0B1830]/12 dark:border-white/12 pt-6 text-sm">
                  <div>
                    <dt className="text-xs text-[#0B1830]/55 dark:text-white/55">Location</dt>
                    <dd className="font-medium mt-0.5">Near DHQ Hospital, Jauharabad</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#0B1830]/55 dark:text-white/55">Division</dt>
                    <dd className="font-medium mt-0.5">Sargodha Division · Punjab</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#0B1830]/55 dark:text-white/55">Office Contact</dt>
                    <dd className="font-medium mt-0.5 tabular-nums">{COLLEGE_INFO.phonePrimary}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#0B1830]/55 dark:text-white/55">Established</dt>
                    <dd className="font-medium mt-0.5">{COLLEGE_INFO.established}</dd>
                  </div>
                </dl>

                <div className="mt-9">
                  <MagneticButton to="/about" variant="navy">
                    {copy.learnMore}
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </div>
              </SectionFade>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <MaskImageReveal
                src={COLLEGE_MEDIA.heroCampus}
                alt="Govt. Associate College of Commerce, Jauharabad main entrance building"
                className="w-full h-[360px] sm:h-[440px] lg:h-full rounded-md shadow-lg"
                imgClassName="w-full h-full object-cover object-center"
                caption="Official Campus Photograph — Govt. Associate College of Commerce, Jauharabad."
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR FACULTY & STAFF — ORIGINAL GROUP PHOTOGRAPH (FULL UNCROPPED 4:3) */}
      <section
        id="faculty-staff-section"
        className="py-24 sm:py-32 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <SectionFade className="text-center mb-12 sm:mb-14">
            <p className="text-xs tracking-[0.2em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
              The People Behind Our Institution
            </p>
            <RevealWords
              text="OUR FACULTY & STAFF"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#0B1830] dark:text-white"
            />
            <div className="h-px w-20 bg-[#D4AF37] mx-auto mt-6" />
          </SectionFade>

          <figure
            ref={facultyImgRef}
            className="mx-auto max-w-5xl"
          >
            <div className="group relative overflow-hidden rounded-xl shadow-[0_20px_50px_rgba(11,24,48,0.14)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)] border border-[#0B1830]/10 dark:border-white/12 bg-[#0B1830]/5">
              <img
                src={COLLEGE_MEDIA.facultyGroup}
                alt="Seven faculty and staff members of Govt. Associate College of Commerce, Jauharabad standing in front of the main college entrance"
                loading="lazy"
                className="w-full h-auto aspect-[4/3] object-contain sm:object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.025]"
              />
            </div>
            <figcaption className="mt-4 text-center text-sm font-serif italic text-[#0B1830]/72 dark:text-white/75">
              Faculty &amp; Staff — Govt. Associate College of Commerce, Jauharabad.
            </figcaption>
          </figure>

          <div className="mt-10 text-center">
            <MagneticButton to="/faculty" variant="outline">
              Explore Academic Departments
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 4. PRINCIPAL'S MESSAGE — LARGE ORIGINAL PORTRAIT ON RIGHT (FIRST ON MOBILE) */}
      <section
        id="principal-message-section"
        className="py-24 sm:py-32 bg-[#0B1830] text-white overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* LEFT on desktop, SECOND on mobile */}
            <div className="order-2 lg:order-1 lg:col-span-6">
              <SectionFade>
                <p className="text-xs tracking-[0.2em] text-[#D4AF37] font-medium mb-3">
                  PRINCIPAL&apos;S MESSAGE
                </p>

                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold leading-[1.12] text-[#E5C96B]">
                  Malik Amir Abbas Awan
                </h2>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base text-white/85">
                  <span className="font-medium text-white">Principal</span>
                  <span aria-hidden="true" className="text-[#D4AF37]">·</span>
                  <span>Government Associate College of Commerce, Jauharabad</span>
                </div>

                <div className="h-px w-24 bg-[#D4AF37] my-8" />

                <div
                  className="font-serif text-6xl text-[#D4AF37]/80 leading-none select-none"
                  aria-hidden="true"
                >
                  “
                </div>

                <blockquote className="font-serif italic text-xl sm:text-2xl leading-[1.65] text-white/94 max-w-xl -mt-3">
                  Welcome to Government Associate College of Commerce, Jauharabad. Our institution
                  is dedicated to delivering disciplined, value-based commercial education that
                  equips students with strong academic foundations, practical insight, and ethical
                  character to contribute meaningfully to society and the economy.
                </blockquote>

                <p className="mt-6 text-sm sm:text-base leading-relaxed text-white/75 max-w-xl">
                  We invite students, parents, and members of our community to partner with us in
                  fostering punctuality, integrity, and lifelong learning across every classroom and
                  co-curricular activity.
                </p>

                <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-6">
                  <div>
                    <p className="font-serif text-xl text-white">Malik Amir Abbas Awan</p>
                    <p className="text-xs text-white/65 mt-1">
                      Principal · Government Associate College of Commerce, Jauharabad
                    </p>
                  </div>
                  <MagneticButton to="/principal" variant="ghostLight">
                    Administration Overview
                  </MagneticButton>
                </div>
              </SectionFade>
            </div>

            {/* RIGHT on desktop, FIRST on mobile — Principal & Vice Principal Portraits Alongside */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div
                ref={principalImgRef}
                className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl mx-auto lg:max-w-none items-start"
              >
                <figure className="w-full">
                  <div className="group relative overflow-hidden rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-white/15 bg-[#071021]">
                    <img
                      src={COLLEGE_MEDIA.principalPortrait}
                      alt="Official portrait of Malik Amir Abbas Awan, Principal, Government Associate College of Commerce, Jauharabad"
                      loading="lazy"
                      className="w-full h-auto aspect-[3/4] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                  <figcaption className="mt-3 text-center">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#D4AF37] font-medium">
                      Principal
                    </p>
                    <p className="font-serif text-base sm:text-lg text-white mt-0.5 leading-snug">
                      Malik Amir Abbas Awan
                    </p>
                  </figcaption>
                </figure>

                <figure className="w-full">
                  <div className="group relative overflow-hidden rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] border border-white/15 bg-[#071021]">
                    <img
                      src={COLLEGE_MEDIA.vicePrincipalPortrait}
                      alt="Official portrait of Prof. Waqar Hussain Malik, Vice Principal, Government Associate College of Commerce, Jauharabad"
                      loading="lazy"
                      className="w-full h-auto aspect-[3/4] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                  <figcaption className="mt-3 text-center">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#D4AF37] font-medium">
                      Vice Principal
                    </p>
                    <p className="font-serif text-base sm:text-lg text-white mt-0.5 leading-snug">
                      Prof. Waqar Hussain Malik
                    </p>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ACADEMIC PROGRAMS */}
      <section className="py-24 sm:py-32 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                {copy.programsKicker}
              </p>
              <RevealWords
                text={copy.programsTitle}
                className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-tight max-w-2xl"
              />
            </div>
            <Link
              to="/academics"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View Full Curriculum</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {ACADEMIC_PROGRAMS.map((program, idx) => (
              <SectionFade key={program.id} delay={idx * 0.05}>
                <TiltCard intensity={4}>
                  <article
                    onMouseEnter={() => setCursorLabel('Explore')}
                    onMouseLeave={() => setCursorLabel('')}
                    className="group h-full flex flex-col bg-[#F5F7FA] dark:bg-[#071021] border border-[#0B1830]/10 dark:border-white/10 overflow-hidden transition-colors duration-300 hover:border-[#D4AF37]/60"
                  >
                    {(() => {
                      const ProgramIcon = PROGRAM_ICON_MAP[program.icon];
                      const accentClass = PROGRAM_ACCENT_MAP[program.accent];
                      return (
                        <div className={`relative h-44 bg-gradient-to-br ${accentClass} overflow-hidden flex flex-col justify-between p-6 text-white`}>
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:32px_32px]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute -right-6 -bottom-8 font-serif text-[6rem] leading-none font-semibold text-white/[0.06] select-none"
                          >
                            {program.code}
                          </div>
                          <div className="relative z-10 flex items-center justify-between gap-2">
                            <div className="w-10 h-10 rounded-sm border border-[#D4AF37]/45 bg-white/10 flex items-center justify-center text-[#E5C96B]">
                              <ProgramIcon className="w-5 h-5" />
                            </div>
                            <span className="text-[11px] tracking-[0.1em] text-white/80 text-right">
                              {program.duration}
                            </span>
                          </div>
                          <div className="relative z-10 flex items-end justify-between gap-4">
                            <span className="font-serif text-3xl font-semibold text-[#E5C96B] tracking-tight">
                              {program.code}
                            </span>
                            <span className="h-px flex-1 bg-gradient-to-r from-[#D4AF37]/60 to-transparent mb-2.5" />
                          </div>
                        </div>
                      );
                    })()}

                    <div className="flex-1 flex flex-col p-6">
                      <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                        {program.status}
                      </p>
                      <h3 className="font-serif text-xl sm:text-2xl font-medium mt-1.5 text-[#0B1830] dark:text-white leading-snug">
                        {program.title}
                      </h3>

                      <div className="mt-4 space-y-2 flex-1">
                        {program.combinations.map((combo, cIdx) => (
                          <div
                            key={`${program.id}-combo-${cIdx}`}
                            className="text-xs leading-relaxed text-[#0B1830]/78 dark:text-white/78 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 px-3 py-2.5 rounded-sm"
                          >
                            <span className="font-medium text-[#153E75] dark:text-[#E5C96B]">
                              {combo.shift}
                            </span>
                            {' — '}
                            {combo.subjects}
                            {combo.duration && (
                              <span className="text-[#0B1830]/55 dark:text-white/55">
                                {' '}({combo.duration})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#0B1830]/10 dark:border-white/10 flex items-center justify-between gap-3">
                        <span className="text-xs text-[#0B1830]/60 dark:text-white/60 truncate">
                          {program.combinations.length} Track{program.combinations.length === 1 ? '' : 's'}
                        </span>
                        <Link
                          to={`/academics#${program.id}`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#153E75] dark:text-[#D4AF37] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform"
                        >
                          <span>Details</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </TiltCard>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE OUR COLLEGE + TRANSPARENCY LEDGER */}
      <section className="py-24 sm:py-32 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionFade className="lg:sticky lg:top-28">
                <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                  {copy.whyKicker}
                </p>
                <RevealWords
                  text={copy.whyTitle}
                  className="font-serif text-3xl sm:text-4xl font-medium leading-tight"
                />
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#0B1830]/70 dark:text-white/70">
                  Built on Punjab’s public-sector academic framework, our college prioritizes
                  foundational rigor, affordability, and practical career preparation.
                </p>
              </SectionFade>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#0B1830]/12 dark:divide-white/12 border-t border-b border-[#0B1830]/12 dark:border-white/12">
              {WHY_CHOOSE_ITEMS.map((item, idx) => {
                const Icon = ICON_MAP[item.icon];
                return (
                  <SectionFade key={item.id} delay={idx * 0.05}>
                    <div className="group py-8 flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-8">
                      <div className="flex items-center gap-4 shrink-0">
                        <span className="font-mono text-xs tabular-nums text-[#D4AF37] font-medium">
                          {item.number}
                        </span>
                        <div className="w-11 h-11 rounded-sm border border-[#0B1830]/15 dark:border-white/15 flex items-center justify-center text-[#153E75] dark:text-[#D4AF37] transition-all duration-300 group-hover:bg-[#0B1830] group-hover:text-[#D4AF37] dark:group-hover:bg-[#D4AF37] dark:group-hover:text-[#0B1830]">
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>
                      <div>
                        <h3 className="font-serif text-2xl font-medium text-[#0B1830] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#0B1830]/75 dark:text-white/75 max-w-2xl">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </SectionFade>
                );
              })}
            </div>
          </div>

          {/* Verified Record Strip */}
          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-[#153E75] text-white">
            {COLLEGE_STATS.map((stat, idx) => (
              <SectionFade
                key={stat.id}
                delay={idx * 0.06}
                className="p-8 border-b lg:border-b-0 lg:border-r last:lg:border-r-0 border-white/15"
              >
                <p className="text-xs tracking-[0.12em] text-white/75">{stat.label}</p>
                <div className="mt-3 font-serif text-3xl font-medium text-[#E5C96B]">
                  {stat.value !== null ? (
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  ) : (
                    <span className="text-xl italic text-white/95">{stat.displayText}</span>
                  )}
                </div>
                <p className="mt-2 text-xs text-white/65 leading-relaxed">{stat.note}</p>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PHOTO GALLERY (OFFICIAL PHOTOGRAPHS ONLY) */}
      <section className="py-24 sm:py-32 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                {copy.galleryKicker}
              </p>
              <RevealWords
                text={copy.galleryTitle}
                className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-tight"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GALLERY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryFilter(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    galleryFilter === cat
                      ? 'bg-[#0B1830] text-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0B1830]'
                      : 'bg-[#F5F7FA] text-[#0B1830]/75 hover:text-[#0B1830] dark:bg-[#071021] dark:text-white/75 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredGallery.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setLightboxIndex(idx)}
                onMouseEnter={() => setCursorLabel('View')}
                onMouseLeave={() => setCursorLabel('')}
                className="group break-inside-avoid block w-full overflow-hidden rounded-md text-left bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/12 cursor-pointer"
              >
                <div className="w-full overflow-hidden bg-[#071021]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                </div>
                <div className="px-5 py-4 bg-[#0B1830] text-white border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#E5C96B]">
                    {item.category}
                  </p>
                  <p className="font-serif text-lg sm:text-xl leading-snug mt-1">
                    {item.title}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline"
            >
              <span>Open Full Visual Archive</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. NEWS & ANNOUNCEMENTS (SWIPER CAROUSEL) */}
      <section className="py-24 sm:py-32 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                {copy.newsKicker}
              </p>
              <RevealWords
                text={copy.newsTitle}
                className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-tight"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous announcement"
                className="news-swiper-prev w-10 h-10 border border-[#0B1830]/20 dark:border-white/20 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next announcement"
                className="news-swiper-next w-10 h-10 border border-[#0B1830]/20 dark:border-white/20 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                to="/news-events"
                className="ml-2 text-sm font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
              >
                All Notices
              </Link>
            </div>
          </div>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1140: { slidesPerView: 3 },
            }}
            navigation={{
              prevEl: '.news-swiper-prev',
              nextEl: '.news-swiper-next',
            }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 5500, disableOnInteraction: true }}
            className="!pb-14"
          >
            {combinedNotices.map((notice) => (
              <SwiperSlide key={notice.id} className="h-auto">
                <article className="h-full flex flex-col justify-between bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 p-7 hover:border-[#D4AF37]/60 transition-colors">
                  <div>
                    <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                      {notice.category} · {notice.date}
                    </p>
                    <h3 className="font-serif text-xl sm:text-2xl font-medium mt-3 leading-snug text-[#0B1830] dark:text-white">
                      {notice.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#0B1830]/72 dark:text-white/72">
                      {notice.excerpt}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#0B1830]/10 dark:border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveNotice(notice)}
                      className="text-sm font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline cursor-pointer"
                    >
                      Read Notice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadNoticeFile(notice);
                        showToast(`Downloaded ${notice.fileName}`);
                      }}
                      aria-label={`Download ${notice.title}`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#0B1830]/65 dark:text-white/65 hover:text-[#D4AF37] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* 10. CONTACT SECTION / CTA */}
      <section className="relative py-24 sm:py-32 bg-[#0B1830] text-white overflow-hidden">
        <img
          src={COLLEGE_MEDIA.heroCampus}
          alt="Govt. Associate College of Commerce campus"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1830]/95 via-[#153E75]/82 to-[#0B1830]/95" />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <SectionFade>
              <p className="text-xs tracking-[0.2em] text-[#D4AF37] font-medium mb-4">
                Contact &amp; Admissions
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-medium text-white leading-tight">
                {copy.ctaTitle}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-white/80 max-w-xl">
                {copy.ctaSub}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <MagneticButton to="/admissions" variant="gold">
                  {copy.applyNow}
                  <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton to="/contact" variant="ghostLight">
                  {copy.contactCollege}
                </MagneticButton>
              </div>
            </SectionFade>
          </div>

          <div className="lg:col-span-5 bg-[#071021]/80 backdrop-blur-sm border border-white/15 p-7 space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-white/55">Address</p>
                <p className="text-white/90 mt-0.5">{COLLEGE_INFO.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-white/55">Telephone</p>
                <p className="text-white/90 mt-0.5 tabular-nums">
                  {COLLEGE_INFO.phonePrimary} · {COLLEGE_INFO.phoneSecondary}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-white/55">Email</p>
                <a href={`mailto:${COLLEGE_INFO.email}`} className="text-white/90 hover:text-[#D4AF37] mt-0.5 inline-block">
                  {COLLEGE_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Lightbox
        items={filteredGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />

      <NoticeModal notice={activeNotice} onClose={() => setActiveNotice(null)} />
    </>
  );
}
