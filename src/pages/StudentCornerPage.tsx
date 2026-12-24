import { ArrowRight, BookMarked, Download, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionFade } from '../components/MotionPrimitives';
import { downloadNoticeFile } from '../components/NoticeModal';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../context/AppContext';
import { COLLEGE_MEDIA, NOTICES, STUDENT_SOCIETIES } from '../data/collegeData';

const STUDENT_RULES = [
  'Maintain regular classroom attendance in accordance with board and university eligibility regulations.',
  'Adhere to the prescribed college uniform and carry your valid student identity card on campus.',
  'Respect faculty, fellow students, library archives, and computer laboratory equipment.',
  'Follow examination hall integrity standards; unfair means carry strict disciplinary penalties.',
  'Keep mobile devices silent inside lecture rooms, library spaces, and seminar halls.',
];

export function StudentCornerPage() {
  const { showToast } = useApp();

  return (
    <>
      <SeoHead
        title="Student Corner — GACC Jauharabad"
        description="Student societies, downloadable circulars, examination advisories, scholarship guidance, and campus code of conduct."
      />

      <PageHero
        kicker="Student Life & Resources"
        title="Student Corner"
        subtitle="Guidance, co-curricular societies, downloadable notices, and essential standards for enrolled learners."
        breadcrumb="Student Corner"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionFade className="mb-12">
            <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-2">
              Co-Curricular Development
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Societies & Student Circles
            </h2>
          </SectionFade>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {STUDENT_SOCIETIES.map((soc, idx) => (
              <SectionFade key={soc.id} delay={idx * 0.05}>
                <div className="h-full p-8 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
                    <BookMarked className="w-4 h-4" />
                    <span>Faculty Coordinator: {soc.coordinator}</span>
                  </div>
                  <h3 className="font-serif text-2xl">{soc.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#0B1830]/75 dark:text-white/75">
                    {soc.description}
                  </p>
                </div>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>

      {/* Downloadable Advisories + Code of Conduct */}
      <section className="py-24 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium mb-2">
                Downloads
              </p>
              <h2 className="font-serif text-3xl font-medium mb-8">
                Helpful Circulars & Checklists
              </h2>
              <div className="divide-y divide-[#0B1830]/12 dark:divide-white/12 border-y border-[#0B1830]/12 dark:border-white/12">
                {NOTICES.map((notice) => (
                  <div key={notice.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-[#0B1830] dark:text-white truncate">
                        {notice.title}
                      </p>
                      <p className="text-xs text-[#0B1830]/55 dark:text-white/55 mt-0.5">
                        {notice.category} · {notice.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        downloadNoticeFile(notice);
                        showToast(`Downloaded ${notice.fileName}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
              <Link
                to="/news-events"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#153E75] dark:text-[#D4AF37] hover:underline"
              >
                <span>Open Full Notice Board</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </SectionFade>
          </div>

          <div className="lg:col-span-6">
            <SectionFade delay={0.1}>
              <div className="p-8 bg-[#F5F7FA] dark:bg-[#071021] border border-[#0B1830]/10 dark:border-white/10">
                <div className="flex items-center gap-2 text-[#087F5B] dark:text-[#D4AF37] text-xs font-medium mb-2">
                  <Shield className="w-4 h-4" />
                  <span>Campus Discipline</span>
                </div>
                <h2 className="font-serif text-3xl font-medium mb-6">Code of Conduct</h2>
                <ul className="space-y-4 text-sm leading-relaxed text-[#0B1830]/80 dark:text-white/80">
                  {STUDENT_RULES.map((rule, i) => (
                    <li key={rule} className="flex items-start gap-3">
                      <span className="font-mono text-xs tabular-nums text-[#D4AF37] mt-0.5 shrink-0">
                        0{i + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </SectionFade>
          </div>
        </div>
      </section>
    </>
  );
}
