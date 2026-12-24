import { Mail, Phone } from 'lucide-react';
import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { COLLEGE_INFO, COLLEGE_MEDIA } from '../data/collegeData';

export function PrincipalPage() {
  return (
    <>
      <SeoHead
        title="Principal & Administration — GACC Jauharabad"
        description="Office of the Principal and administrative governance structure at Govt. Associate College of Commerce, Jauharabad."
      />

      <PageHero
        kicker="Governance & Leadership"
        title="Principal & Administration"
        subtitle="Administrative oversight under the Higher Education Department, Government of Punjab."
        breadcrumb="Principal & Administration"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <figure>
              <div className="overflow-hidden rounded-xl shadow-lg border border-[#0B1830]/12 dark:border-white/15 bg-[#071021]">
                <img
                  src={COLLEGE_MEDIA.principalPortrait}
                  alt="Official portrait of Malik Amir Abbas Awan, Principal, Government Associate College of Commerce, Jauharabad"
                  className="w-full h-auto aspect-[3/4] object-cover object-top"
                />
              </div>
              <figcaption className="mt-4 pt-3 border-t border-[#0B1830]/12 dark:border-white/12">
                <p className="font-serif text-lg font-semibold text-[#0B1830] dark:text-[#E5C96B]">
                  Malik Amir Abbas Awan
                </p>
                <p className="text-sm text-[#087F5B] dark:text-[#D4AF37] font-medium mt-0.5">
                  Principal
                </p>
                <p className="text-xs text-[#0B1830]/55 dark:text-white/55 mt-0.5">
                  Government Associate College of Commerce, Jauharabad
                </p>
              </figcaption>
            </figure>

            <figure>
              <div className="overflow-hidden rounded-xl shadow-lg border border-[#0B1830]/12 dark:border-white/15 bg-[#071021]">
                <img
                  src={COLLEGE_MEDIA.vicePrincipalPortrait}
                  alt="Official portrait of Prof. Waqar Hussain Malik, Vice Principal, Government Associate College of Commerce, Jauharabad"
                  className="w-full h-auto aspect-[3/4] object-cover object-top"
                />
              </div>
              <figcaption className="mt-4 pt-3 border-t border-[#0B1830]/12 dark:border-white/12">
                <p className="font-serif text-lg font-semibold text-[#0B1830] dark:text-[#E5C96B]">
                  Prof. Waqar Hussain Malik
                </p>
                <p className="text-sm text-[#087F5B] dark:text-[#D4AF37] font-medium mt-0.5">
                  Vice Principal
                </p>
                <p className="text-xs text-[#0B1830]/55 dark:text-white/55 mt-0.5">
                  Government Associate College of Commerce, Jauharabad
                </p>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium">
                Leadership Philosophy
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium mt-2">
                Stewardship Built on Merit, Attendance & Academic Integrity
              </h2>
              <div className="mt-6 space-y-4 text-base leading-[1.85] text-[#0B1830]/80 dark:text-white/80 max-w-2xl">
                <p>
                  Public-sector colleges bear a special responsibility: transforming bright young
                  learners from every economic background into dependable professionals and
                  principled citizens. At Govt. Associate College of Commerce, Jauharabad,
                  administration centers on transparent admissions, consistent classroom
                  instruction, and timely coordination with affiliating boards and universities.
                </p>
                <p>
                  Students and parents are warmly encouraged to verify all session-specific
                  schedules, fee challans, merit lists, and administrative announcements directly at
                  the college office near DHQ Hospital.
                </p>
              </div>
              <div className="mt-8 p-6 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 max-w-2xl">
                <p className="text-sm font-medium text-[#0B1830] dark:text-white">
                  Direct Office Verification
                </p>
                <p className="text-xs text-[#0B1830]/65 dark:text-white/65 mt-1.5 leading-relaxed">
                  For official appointments, correspondence, or verification of current academic
                  notices and office timings, contact the Principal&apos;s office desk directly:
                </p>
                <div className="mt-4 flex flex-wrap gap-6 text-sm">
                  <a
                    href={`tel:${COLLEGE_INFO.phonePrimary}`}
                    className="inline-flex items-center gap-2 text-[#153E75] dark:text-[#D4AF37] tabular-nums hover:underline"
                  >
                    <Phone className="w-4 h-4" />
                    {COLLEGE_INFO.phonePrimary}
                  </a>
                  <a
                    href={`mailto:${COLLEGE_INFO.email}`}
                    className="inline-flex items-center gap-2 text-[#153E75] dark:text-[#D4AF37] hover:underline"
                  >
                    <Mail className="w-4 h-4" />
                    {COLLEGE_INFO.email}
                  </a>
                </div>
              </div>
            </SectionFade>
          </div>
        </div>
      </section>

      {/* Administrative Units */}
      <section className="py-24 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionFade className="mb-12">
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium mb-2">
              Administrative Offices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Institutional Governance Desks
            </h2>
          </SectionFade>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                role: 'Office of the Principal',
                holder: 'Malik Amir Abbas Awan',
                scope: 'Overall academic leadership, HED Punjab liaison, institutional discipline, and policy implementation.',
              },
              {
                role: 'Vice Principal / Senior Faculty',
                holder: 'Prof. Waqar Hussain Malik',
                scope: 'Academic timetable coordination, departmental supervision, and faculty attendance.',
              },
              {
                role: 'Controller of Examinations Branch',
                holder: 'To Be Confirmed',
                scope: 'PBTE & university registration returns, roll number slips, internal tests, and exam conduct.',
              },
              {
                role: 'Admissions & Merit Committee',
                holder: 'To Be Confirmed',
                scope: 'Document verification, merit list preparation, quota compliance, and fee challan guidance.',
              },
              {
                role: 'Accounts & Clerical Office',
                holder: 'To Be Confirmed',
                scope: 'Student records, character certificates, NOC issuance, scholarship processing, and correspondence.',
              },
              {
                role: 'Library & Discipline Committee',
                holder: 'To Be Confirmed',
                scope: 'Reference book circulation, reading room policy, campus code of conduct, and student welfare.',
              },
            ].map((office, i) => (
              <SectionFade key={office.role} delay={i * 0.05}>
                <div className="h-full p-7 bg-[#F5F7FA] dark:bg-[#071021] border border-[#0B1830]/10 dark:border-white/10">
                  <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                    Officer In-Charge: {office.holder}
                  </p>
                  <h3 className="font-serif text-xl mt-2.5 text-[#0B1830] dark:text-white">
                    {office.role}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#0B1830]/75 dark:text-white/75">
                    {office.scope}
                  </p>
                </div>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
