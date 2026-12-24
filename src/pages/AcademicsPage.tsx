import { ArrowRight, BookOpen, Calculator, Check, GraduationCap, Laptop } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MagneticButton } from '../components/MagneticButton';
import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { ACADEMIC_PROGRAMS, COLLEGE_MEDIA } from '../data/collegeData';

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

export function AcademicsPage() {
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(ACADEMIC_PROGRAMS[0].id);

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash && ACADEMIC_PROGRAMS.some((p) => p.id === hash)) {
      setSelectedId(hash);
    }
  }, [location.hash]);

  const activeProgram =
    ACADEMIC_PROGRAMS.find((p) => p.id === selectedId) ?? ACADEMIC_PROGRAMS[0];

  return (
    <>
      <SeoHead
        title="Academic Programs — GACC Jauharabad"
        description="Explore D.Com, I.Com, ICS (General Science), ADP Commerce, FA-IT, and DIT programs and 1st Shift subject combinations at GACC Jauharabad."
      />

      <PageHero
        kicker="Academic Portfolio"
        title="Programs & Curricula"
        subtitle="Structured commercial, accounting, and computing education aligned with PBTE Lahore and affiliating university frameworks."
        breadcrumb="Academics"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-20 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Interactive Program Selector Tabs */}
          <div className="flex flex-wrap gap-2 pb-10 border-b border-[#0B1830]/12 dark:border-white/12">
            {ACADEMIC_PROGRAMS.map((prog) => {
              const active = prog.id === selectedId;
              return (
                <button
                  key={prog.id}
                  type="button"
                  onClick={() => setSelectedId(prog.id)}
                  className={`px-5 py-3 text-sm font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1830] text-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0B1830]'
                      : 'bg-white dark:bg-[#0B1830] text-[#0B1830]/80 dark:text-white/80 border border-[#0B1830]/12 dark:border-white/12 hover:border-[#D4AF37]'
                  }`}
                >
                  {prog.code} — {prog.title}
                </button>
              );
            })}
          </div>

          {/* Active Program Detail Panel */}
          <div key={activeProgram.id} className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              {(() => {
                const ProgramIcon = PROGRAM_ICON_MAP[activeProgram.icon];
                const accentClass = PROGRAM_ACCENT_MAP[activeProgram.accent];
                return (
                  <div className={`relative aspect-[4/3] w-full rounded-md overflow-hidden bg-gradient-to-br ${accentClass} text-white p-8 flex flex-col justify-between border border-[#0B1830]/10 dark:border-white/10 shadow-md`}>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:32px_32px]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -right-6 -bottom-8 font-serif text-[8rem] leading-none font-semibold text-white/[0.06] select-none"
                    >
                      {activeProgram.code}
                    </div>
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="w-14 h-14 rounded-sm border border-[#D4AF37]/50 bg-white/10 flex items-center justify-center text-[#E5C96B]">
                        <ProgramIcon className="w-7 h-7" />
                      </div>
                      <span className="text-xs tracking-[0.14em] uppercase text-white/75">
                        {activeProgram.duration}
                      </span>
                    </div>
                    <div className="relative z-10">
                      <p className="font-serif text-4xl sm:text-5xl font-semibold text-[#E5C96B]">
                        {activeProgram.code}
                      </p>
                      <p className="text-sm text-white/85 mt-2 max-w-xs leading-snug">
                        {activeProgram.title}
                      </p>
                    </div>
                  </div>
                );
              })()}

              <dl className="mt-8 divide-y divide-[#0B1830]/10 dark:divide-white/10 border-y border-[#0B1830]/10 dark:border-white/10 text-sm">
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#0B1830]/60 dark:text-white/60">Program Level</dt>
                  <dd className="text-right font-medium">{activeProgram.level}</dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#0B1830]/60 dark:text-white/60">Duration</dt>
                  <dd className="text-right font-medium">{activeProgram.duration}</dd>
                </div>
                <div className="py-3.5 flex justify-between gap-4">
                  <dt className="text-[#0B1830]/60 dark:text-white/60">Status</dt>
                  <dd className="text-right font-medium text-[#087F5B] dark:text-[#D4AF37]">
                    {activeProgram.status}
                  </dd>
                </div>
                <div className="py-3.5 flex flex-col gap-1">
                  <dt className="text-[#0B1830]/60 dark:text-white/60">Affiliation</dt>
                  <dd className="font-medium leading-relaxed">{activeProgram.affiliation}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <SectionFade>
                <p className="text-xs tracking-[0.16em] text-[#087F5B] dark:text-[#D4AF37] font-medium">
                  {activeProgram.code} · {activeProgram.urduTitle}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium mt-2">
                  {activeProgram.title}
                </h2>
                <p className="mt-4 text-base leading-[1.8] text-[#0B1830]/80 dark:text-white/80">
                  {activeProgram.summary}
                </p>

                <div className="mt-9">
                  <h3 className="font-serif text-2xl mb-4">Offered Subject Combinations</h3>
                  <div className="space-y-3">
                    {activeProgram.combinations.map((combo, idx) => (
                      <div
                        key={`${activeProgram.id}-detail-${idx}`}
                        className="p-4 sm:p-5 bg-white dark:bg-[#0B1830] border border-[#0B1830]/12 dark:border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="text-sm text-[#0B1830]/88 dark:text-white/88 leading-relaxed">
                          <span className="inline-block font-medium text-[#153E75] dark:text-[#E5C96B] mr-2">
                            {combo.shift}
                          </span>
                          <span>{combo.subjects}</span>
                        </div>
                        {combo.duration && (
                          <span className="text-xs font-medium text-[#087F5B] dark:text-[#D4AF37] whitespace-nowrap shrink-0">
                            {combo.duration}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-9">
                  <h3 className="font-serif text-2xl mb-4">Core Subject Areas</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {activeProgram.subjects.map((subject) => (
                      <li
                        key={subject}
                        className="flex items-start gap-2.5 text-sm text-[#0B1830]/82 dark:text-white/82 bg-white dark:bg-[#0B1830] p-4 border border-[#0B1830]/10 dark:border-white/10"
                      >
                        <Check className="w-4 h-4 text-[#087F5B] dark:text-[#D4AF37] shrink-0 mt-0.5" />
                        <span>{subject}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10">
                    <h4 className="font-serif text-lg">Eligibility</h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#0B1830]/72 dark:text-white/72">
                      {activeProgram.eligibility}
                    </p>
                  </div>
                  <div className="p-6 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10">
                    <h4 className="font-serif text-lg">Fee Structure</h4>
                    <p className="mt-2 text-sm leading-relaxed text-[#0B1830]/72 dark:text-white/72">
                      {activeProgram.feeNote}
                    </p>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap gap-4">
                  <MagneticButton to="/admissions" variant="gold">
                    Enquire for Admission
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                  <MagneticButton to="/faculty" variant="outline">
                    View Departments
                  </MagneticButton>
                </div>
              </SectionFade>
            </div>
          </div>

          {/* Complete Official Programs & Subject Combinations Table */}
          <div className="mt-20 pt-14 border-t border-[#0B1830]/12 dark:border-white/12">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-2">
                Complete Prospectus Summary
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium mb-6">
                All Programs &amp; Subject Combinations Offered
              </h2>
              <div className="overflow-x-auto bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10">
                <table className="w-full text-left text-sm min-w-[640px]">
                  <thead className="bg-[#0B1830] text-white text-xs uppercase tracking-[0.1em]">
                    <tr>
                      <th className="py-3.5 px-4 font-medium w-12">#</th>
                      <th className="py-3.5 px-4 font-medium">Program</th>
                      <th className="py-3.5 px-4 font-medium">Shift</th>
                      <th className="py-3.5 px-4 font-medium">Subject Combination</th>
                      <th className="py-3.5 px-4 font-medium whitespace-nowrap">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1830]/10 dark:divide-white/10">
                    {ACADEMIC_PROGRAMS.flatMap((prog) =>
                      prog.combinations.map((combo, cIdx) => ({
                        key: `${prog.id}-${cIdx}`,
                        progId: prog.id,
                        programTitle: prog.title,
                        shift: combo.shift,
                        subjects: combo.subjects,
                        duration: combo.duration ?? 'To Be Confirmed',
                      }))
                    ).map((row, idx) => (
                      <tr
                        key={row.key}
                        onClick={() => {
                          setSelectedId(row.progId);
                          window.scrollTo({ top: 320, behavior: 'smooth' });
                        }}
                        className="hover:bg-[#F5F7FA] dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#0B1830]/55 dark:text-white/55">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#0B1830] dark:text-[#E5C96B] whitespace-nowrap">
                          {row.programTitle}
                        </td>
                        <td className="py-3.5 px-4 text-[#0B1830]/75 dark:text-white/75 whitespace-nowrap">
                          {row.shift}
                        </td>
                        <td className="py-3.5 px-4 text-[#0B1830]/85 dark:text-white/85 leading-relaxed">
                          {row.subjects}
                        </td>
                        <td className="py-3.5 px-4 text-[#087F5B] dark:text-[#D4AF37] font-medium whitespace-nowrap">
                          {row.duration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionFade>
          </div>
        </div>
      </section>
    </>
  );
}
