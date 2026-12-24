import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react';
import { CrestLogo } from '../components/CrestLogo';
import { MagneticButton } from '../components/MagneticButton';
import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { COLLEGE_INFO, COLLEGE_MEDIA } from '../data/collegeData';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us — Govt. Associate College of Commerce, Jauharabad"
        description="Learn about the public-sector mandate, heritage, location, and verified records of Govt. Associate College of Commerce, Jauharabad, District Khushab."
      />

      <PageHero
        kicker="Institution Profile"
        title="About Govt. Associate College of Commerce"
        subtitle="A public-sector center of commercial, accounting, and technical education serving Jauharabad and District Khushab under the Higher Education Department, Punjab."
        breadcrumb="About Us"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-7 space-y-6">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium">
                Heritage & Mandate
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium mt-2">
                Serving District Khushab with Disciplined Commerce Education
              </h2>
              <p className="editorial-dropcap text-base leading-[1.85] text-[#0B1830]/80 dark:text-white/80 mt-6">
                Located near DHQ Hospital in Jauharabad, Govt. Associate College of Commerce
                provides students from urban and rural communities across District Khushab with
                structured access to public-sector commerce education. In historical and regional
                records, the institution has also been listed as Government College of Commerce and
                Government Institute of Commerce, Jauharabad.
              </p>
              <p className="text-base leading-[1.85] text-[#0B1830]/75 dark:text-white/75 mt-4">
                Operating under the administrative supervision of the Higher Education Department
                (HED), Government of Punjab, the college prioritizes affordability, syllabus rigor,
                and examination readiness across its diploma and associate degree tracks.
              </p>
              <p className="text-sm leading-relaxed text-[#0B1830]/65 dark:text-white/65 mt-6 p-5 bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10">
                <strong className="text-[#0B1830] dark:text-white">Editorial Transparency: </strong>
                {COLLEGE_INFO.dataNote}
              </p>
            </SectionFade>
          </div>

          <div className="lg:col-span-5 flex items-stretch">
            <SectionFade delay={0.08} className="w-full">
              <div className="relative h-full min-h-[340px] rounded-lg overflow-hidden bg-gradient-to-br from-[#0B1830] via-[#153E75] to-[#087F5B]/85 text-white p-8 sm:p-10 flex flex-col justify-between shadow-lg border border-[#0B1830]/10">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:32px_32px]"
                />
                <div className="relative z-10 flex items-center gap-4">
                  <CrestLogo size={60} />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C96B] font-medium">
                      Public-Sector Institution
                    </p>
                    <p className="font-serif text-xl text-white mt-0.5">GACC Jauharabad</p>
                  </div>
                </div>

                <div className="relative z-10 my-8 h-px w-full bg-white/15" />

                <dl className="relative z-10 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#E5C96B] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-white/60 text-xs">Supervision</dt>
                      <dd className="text-white font-medium mt-0.5">{COLLEGE_INFO.governingBody}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#E5C96B] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-white/60 text-xs">Campus Location</dt>
                      <dd className="text-white font-medium mt-0.5">{COLLEGE_INFO.address}</dd>
                    </div>
                  </div>
                </dl>

                <div className="relative z-10 mt-8 pt-5 border-t border-white/15 text-xs text-white/75 tracking-[0.06em]">
                  {COLLEGE_INFO.division}
                </div>
              </div>
            </SectionFade>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-24 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 border-y border-[#0B1830]/12 dark:border-white/12 py-16">
          <SectionFade>
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium">01. Vision</p>
            <h3 className="font-serif text-3xl mt-3">
              Ethical Graduates, Stronger Communities
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[#0B1830]/75 dark:text-white/75">
              To cultivate knowledgeable, honest, and technically capable commerce graduates who
              strengthen Pakistan’s banking, accounting, entrepreneurial, and public administration
              sectors.
            </p>
          </SectionFade>

          <SectionFade delay={0.1}>
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium">02. Mission</p>
            <h3 className="font-serif text-3xl mt-3">
              Quality Public-Sector Instruction
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[#0B1830]/75 dark:text-white/75">
              To deliver accessible, curriculum-aligned diploma and undergraduate education in
              commerce and information technology, reinforced by regular assessment, mentorship,
              and character building.
            </p>
          </SectionFade>
        </div>
      </section>

      {/* Verified Institutional Ledger */}
      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <SectionFade>
            <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-3">
              Institutional Record
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium mb-10">
              Verified Facts Ledger
            </h2>
          </SectionFade>

          <dl className="divide-y divide-[#0B1830]/12 dark:divide-white/12 border-y border-[#0B1830]/12 dark:border-white/12 text-sm sm:text-base">
            {[
              ['Official Name', COLLEGE_INFO.name],
              ['Legacy Listings', 'Govt. College of Commerce / Govt. Institute of Commerce, Jauharabad'],
              ['Governing Body', COLLEGE_INFO.governingBody],
              ['Location', COLLEGE_INFO.address],
              ['Administrative Division', COLLEGE_INFO.division],
              ['Year of Establishment', COLLEGE_INFO.established],
              ['Diploma Affiliation', 'Punjab Board of Technical Education (PBTE), Lahore'],
              ['Degree Affiliation', 'University of the Punjab, Lahore (Historic Listing) · Current Cycle To Be Confirmed'],
              ['Public Directory Phone', `${COLLEGE_INFO.phonePrimary} · ${COLLEGE_INFO.phoneSecondary}`],
              ['Public Directory Email', COLLEGE_INFO.email],
            ].map(([label, value]) => (
              <div key={label} className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6">
                <dt className="font-medium text-[#0B1830]/60 dark:text-white/60">{label}</dt>
                <dd className="sm:col-span-2 text-[#0B1830] dark:text-white">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-4">
            <MagneticButton to="/academics" variant="navy">
              Explore Academic Programs
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton to="/contact" variant="outline">
              Contact College Office
            </MagneticButton>
          </div>
        </div>
      </section>
    </>
  );
}
