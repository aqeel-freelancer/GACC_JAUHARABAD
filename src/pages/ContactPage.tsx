import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AdmissionForm } from '../components/AdmissionForm';
import { MagneticButton } from '../components/MagneticButton';
import { SectionFade } from '../components/MotionPrimitives';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { COLLEGE_INFO, COLLEGE_MEDIA } from '../data/collegeData';

export function ContactPage() {
  const whatsappUrl = `https://wa.me/${COLLEGE_INFO.whatsappNumber}?text=${encodeURIComponent(
    'Assalam-o-Alaikum, I would like to enquire about Govt. Associate College of Commerce, Jauharabad.'
  )}`;

  return (
    <>
      <SeoHead
        title="Contact Us — Govt. Associate College of Commerce, Jauharabad"
        description="Official address near DHQ Hospital Jauharabad, phone numbers, email, map directions, and enquiry desk."
      />

      <PageHero
        kicker="Reach the Office"
        title="Contact Us"
        subtitle="Visit our campus near DHQ Hospital in Jauharabad or reach out for admissions, transcripts, and general information."
        breadcrumb="Contact"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-24 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <SectionFade>
              <p className="text-xs tracking-[0.18em] text-[#087F5B] dark:text-[#D4AF37] font-medium mb-2">
                Directory Details
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium">
                College Office Information
              </h2>

              <div className="mt-8 space-y-6 divide-y divide-[#0B1830]/12 dark:divide-white/12">
                <div className="pt-2 flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs text-[#0B1830]/55 dark:text-white/55">Campus Address</p>
                    <p className="font-medium mt-1 leading-relaxed">{COLLEGE_INFO.address}</p>
                  </div>
                </div>

                <div className="pt-5 flex items-start gap-4">
                  <Phone className="w-5 h-5 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs text-[#0B1830]/55 dark:text-white/55">Phone Numbers (Public Directory)</p>
                    <p className="font-medium mt-1 tabular-nums">
                      <a href={`tel:${COLLEGE_INFO.phonePrimary}`} className="hover:text-[#D4AF37]">
                        {COLLEGE_INFO.phonePrimary}
                      </a>
                      {' · '}
                      <a href={`tel:${COLLEGE_INFO.phoneSecondary}`} className="hover:text-[#D4AF37]">
                        {COLLEGE_INFO.phoneSecondary}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="pt-5 flex items-start gap-4">
                  <Mail className="w-5 h-5 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs text-[#0B1830]/55 dark:text-white/55">Official Email Listing</p>
                    <a
                      href={`mailto:${COLLEGE_INFO.email}`}
                      className="font-medium mt-1 inline-block hover:text-[#D4AF37]"
                    >
                      {COLLEGE_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="pt-5 flex items-start gap-4">
                  <Clock className="w-5 h-5 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs text-[#0B1830]/55 dark:text-white/55">Office Hours</p>
                    <p className="font-medium mt-1 leading-relaxed">{COLLEGE_INFO.officeHours}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <MagneticButton href={whatsappUrl} variant="gold">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Enquiry
                </MagneticButton>
                <MagneticButton href={COLLEGE_INFO.mapExternalUrl} variant="outline">
                  Directions
                  <ArrowUpRight className="w-4 h-4" />
                </MagneticButton>
              </div>
            </SectionFade>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <SectionFade delay={0.1}>
              <h2 className="font-serif text-3xl font-medium mb-6">Send an Enquiry</h2>
              <AdmissionForm compact />
            </SectionFade>
          </div>
        </div>
      </section>

      {/* Embedded Full-Width Map */}
      <section className="bg-white dark:bg-[#0B1830]">
        <iframe
          title="Map of Govt. Associate College of Commerce, Jauharabad"
          src={COLLEGE_INFO.mapEmbedUrl}
          loading="lazy"
          className="w-full h-[380px] sm:h-[440px] border-0"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}
