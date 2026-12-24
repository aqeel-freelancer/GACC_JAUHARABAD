import { CheckCircle2, FileCheck2 } from 'lucide-react';
import { AdmissionForm } from '../components/AdmissionForm';
import { FaqAccordion } from '../components/FaqAccordion';
import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { ACADEMIC_PROGRAMS, COLLEGE_INFO, COLLEGE_MEDIA, FAQS } from '../data/collegeData';

const ADMISSION_STEPS = [
  {
    step: '01',
    title: 'Confirm Session Window',
    description: 'Check the active admission opening notice published by HED Punjab, PBTE Lahore, or the college office.',
  },
  {
    step: '02',
    title: 'Collect Prospectus & Form',
    description: 'Obtain the official admission form from the college campus near DHQ Hospital or through the authorized online portal (when notified).',
  },
  {
    step: '03',
    title: 'Submit Verified Documents',
    description: 'Attach attested academic transcripts, CNIC/B-Form copies, character certificate, and photographs before the deadline.',
  },
  {
    step: '04',
    title: 'Merit List & Fee Challan',
    description: 'Review the displayed merit list, receive your government bank challan, and confirm enrollment with the Accounts Office.',
  },
];

const DOCUMENTS_CHECKLIST = [
  'Attested copies of SSC (Matric) / HSSC Result Card & Certificate',
  'Original Character Certificate from last attended institution',
  'CNIC or B-Form copy of the applicant',
  'CNIC copy of Father / Legal Guardian',
  'Recent passport-size photographs (exact quantity confirmed in admission notice)',
  'Domicile certificate (if required by quota or scholarship desk)',
  'Migration Certificate / NOC (for students from other boards/universities)',
];

export function AdmissionsPage() {
  return (
    <>
      <SeoHead
        title="Admissions — Govt. Associate College of Commerce, Jauharabad"
        description="Admission procedure, eligibility guidelines, document checklist, FAQs, and online enquiry form for GACC Jauharabad."
      />

      <PageHero
        kicker="Admissions Desk"
        title="Join the Next Academic Session"
        subtitle="Clear, transparent admission guidance for prospective D.Com, I.Com, ICS, ADP Commerce, FA-IT, and DIT applicants."
        breadcrumb="Admissions"
        image={COLLEGE_MEDIA.heroCampus}
      />

      {/* Official Courses Banner */}
      <section className="py-6 sm:py-8 bg-[#0B1830] border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <img
            src={COLLEGE_MEDIA.collegeBanner}
            alt="Govt. Associate College of Commerce, Jauharabad — For Boys & Girls — Courses offered: ICS, D.Com (IT), I.Com (IT), FA (IT), A.DC / BBA (Four Semester), Computer Course. Contact: 0454-920038 / 0300-6070050"
            className="w-full h-auto block rounded-sm shadow-lg ring-1 ring-white/15"
          />
        </div>
      </section>

      {/* Admission Notice Banner */}
      <section className="py-5 bg-[#153E75] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
          <p>
            <strong className="text-[#E5C96B]">Admission Dates & Fee Structure: </strong>
            To Be Confirmed — confirm exact opening/closing dates at the college office ({COLLEGE_INFO.phonePrimary}).
          </p>
        </div>
      </section>

      {/* Process Timeline */}
      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionFade className="mb-14">
            <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-2">
              Step-by-Step Process
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              How to Apply
            </h2>
          </SectionFade>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {ADMISSION_STEPS.map((item, idx) => (
              <SectionFade key={item.step} delay={idx * 0.06}>
                <div className="h-full pt-6 border-t-2 border-[#D4AF37]">
                  <span className="font-mono text-xs tabular-nums text-[#087F5B] dark:text-[#D4AF37] font-medium">
                    Step {item.step}
                  </span>
                  <h3 className="font-serif text-2xl mt-2.5">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#0B1830]/75 dark:text-white/75">
                    {item.description}
                  </p>
                </div>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility & Checklist */}
      <section className="py-24 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium mb-2">
                Criteria Summary
              </p>
              <h2 className="font-serif text-3xl font-medium mb-8">
                Program Eligibility Overview
              </h2>
              <div className="divide-y divide-[#0B1830]/12 dark:divide-white/12 border-y border-[#0B1830]/12 dark:border-white/12">
                {ACADEMIC_PROGRAMS.map((p) => (
                  <div key={p.id} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl">{p.code} — {p.title}</h3>
                      <span className="text-xs text-[#087F5B] dark:text-[#D4AF37]">{p.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-[#0B1830]/75 dark:text-white/75">{p.eligibility}</p>
                  </div>
                ))}
              </div>
            </SectionFade>
          </div>

          <div className="lg:col-span-5">
            <SectionFade delay={0.1}>
              <div className="p-8 bg-[#F5F7FA] dark:bg-[#071021] border border-[#0B1830]/10 dark:border-white/10">
                <div className="flex items-center gap-2.5 text-[#087F5B] dark:text-[#D4AF37] mb-3">
                  <FileCheck2 className="w-5 h-5" />
                  <span className="text-xs tracking-[0.14em] font-medium">Required Files</span>
                </div>
                <h3 className="font-serif text-2xl mb-6">Documents Checklist</h3>
                <ul className="space-y-3.5">
                  {DOCUMENTS_CHECKLIST.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#0B1830]/80 dark:text-white/80">
                      <CheckCircle2 className="w-4 h-4 text-[#087F5B] dark:text-[#D4AF37] shrink-0 mt-1" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </SectionFade>
          </div>
        </div>
      </section>

      {/* Admission Enquiry Form */}
      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <SectionFade className="mb-10">
            <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-2">
              Online Desk
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Admission Enquiry Form
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#0B1830]/72 dark:text-white/72">
              Prepare your admission question below and forward it directly to the college office via WhatsApp.
            </p>
          </SectionFade>
          <AdmissionForm />
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="py-24 bg-white dark:bg-[#0B1830] text-[#0B1830] dark:text-white">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <SectionFade className="mb-10">
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] font-medium mb-2">
              Questions & Answers
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium">
              Frequently Asked Questions
            </h2>
          </SectionFade>
          <FaqAccordion items={FAQS} />
        </div>
      </section>
    </>
  );
}
