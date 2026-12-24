import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { COLLEGE_INFO, COLLEGE_MEDIA, DEPARTMENTS } from '../data/collegeData';

export function FacultyPage() {
  return (
    <>
      <SeoHead
        title="Faculty & Staff — GACC Jauharabad"
        description="Academic departments and faculty structure at Govt. Associate College of Commerce, Jauharabad. Official roster marked pending verification."
      />

      <PageHero
        kicker="Academic Departments"
        title="Faculty & Staff"
        subtitle="The people behind Government Associate College of Commerce, Jauharabad."
        breadcrumb="Faculty & Staff"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-20 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <figure className="max-w-5xl mx-auto mb-16">
            <div className="overflow-hidden rounded-xl shadow-lg border border-[#0B1830]/10 dark:border-white/12 bg-white dark:bg-[#0B1830]">
              <img
                src={COLLEGE_MEDIA.facultyGroup}
                alt="Seven faculty and staff members of Govt. Associate College of Commerce, Jauharabad"
                className="w-full h-auto aspect-[4/3] object-contain sm:object-cover object-center"
              />
            </div>
            <figcaption className="mt-3 text-center text-sm font-serif italic text-[#0B1830]/70 dark:text-white/75">
              Faculty &amp; Staff — Govt. Associate College of Commerce, Jauharabad.
            </figcaption>
          </figure>

          <div className="p-6 mb-14 bg-white dark:bg-[#0B1830] border border-[#0B1830]/12 dark:border-white/12 text-sm leading-relaxed text-[#0B1830]/75 dark:text-white/75">
            <strong className="text-[#0B1830] dark:text-white">Faculty Directory Notice: </strong>
            Individual lecturer names, BPS grades, and designations change periodically via Higher
            Education Department (Punjab) transfer orders. To maintain factual accuracy, no
            unverified names are listed here. Contact the college office at{' '}
            <span className="tabular-nums font-medium">{COLLEGE_INFO.phonePrimary}</span> for the
            current academic session roster.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {DEPARTMENTS.map((dept, idx) => (
              <SectionFade key={dept.id} delay={idx * 0.05}>
                <article className="h-full bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 p-8 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                      Department 0{idx + 1} · Head: {dept.head}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl mt-2.5 text-[#0B1830] dark:text-white">
                      {dept.name}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#0B1830]/75 dark:text-white/75">
                      {dept.focus}
                    </p>
                  </div>

                  <dl className="mt-7 pt-5 border-t border-[#0B1830]/10 dark:border-white/10 grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <dt className="text-[#0B1830]/55 dark:text-white/55">Faculty Count</dt>
                      <dd className="font-medium mt-1">{dept.facultyCount}</dd>
                    </div>
                    <div>
                      <dt className="text-[#0B1830]/55 dark:text-white/55">Programs Served</dt>
                      <dd className="font-medium mt-1">{dept.courses.join(' · ')}</dd>
                    </div>
                  </dl>
                </article>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
