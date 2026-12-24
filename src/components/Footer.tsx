import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured } from '../cms/supabaseClient';
import { useApp } from '../context/AppContext';
import { COLLEGE_INFO, UI_COPY } from '../data/collegeData';
import { CrestLogo } from './CrestLogo';

export function Footer() {
  const { language } = useApp();
  const copy = UI_COPY[language];

  return (
    <footer className="bg-[#0B1830] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/12">
          {/* Identity column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <CrestLogo size={46} />
              <div>
                <p className="font-serif text-lg font-semibold leading-snug text-white">
                  {language === 'en' ? 'Govt. Associate College' : 'گورنمنٹ ایسوسی ایٹ کالج'}
                </p>
                <p className="text-xs tracking-[0.14em] text-[#D4AF37]">
                  {language === 'en' ? 'of Commerce, Jauharabad' : 'آف کامرس، جوہرآباد'}
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-white/70 max-w-sm">
              {COLLEGE_INFO.tagline} A public-sector commerce institution operating under the{' '}
              {COLLEGE_INFO.governingBody}.
            </p>
            <p className="text-xs leading-relaxed text-white/50 max-w-sm">
              {COLLEGE_INFO.legacyNames}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-base text-white mb-5">Institution</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <Link to="/about" className="hover:text-[#D4AF37] transition-colors">
                  {copy.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/principal" className="hover:text-[#D4AF37] transition-colors">
                  {copy.nav.principal}
                </Link>
              </li>
              <li>
                <Link to="/faculty" className="hover:text-[#D4AF37] transition-colors">
                  {copy.nav.faculty}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#D4AF37] transition-colors">
                  {copy.nav.gallery}
                </Link>
              </li>
              <li>
                <Link to="/news-events" className="hover:text-[#D4AF37] transition-colors">
                  {copy.nav.news}
                </Link>
              </li>
            </ul>
          </div>

          {/* Academics Links */}
          <div className="lg:col-span-2">
            <h3 className="font-serif text-base text-white mb-5">Academics</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li>
                <Link to="/academics#d-com" className="hover:text-[#D4AF37] transition-colors">
                  D.Com
                </Link>
              </li>
              <li>
                <Link to="/academics#i-com" className="hover:text-[#D4AF37] transition-colors">
                  I.Com (Commerce)
                </Link>
              </li>
              <li>
                <Link to="/academics#ics" className="hover:text-[#D4AF37] transition-colors">
                  ICS (General Science)
                </Link>
              </li>
              <li>
                <Link to="/academics#adp-commerce" className="hover:text-[#D4AF37] transition-colors">
                  ADP Commerce
                </Link>
              </li>
              <li>
                <Link to="/academics#fa-it" className="hover:text-[#D4AF37] transition-colors">
                  FA-IT
                </Link>
              </li>
              <li>
                <Link to="/academics#dit" className="hover:text-[#D4AF37] transition-colors">
                  DIT
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Map */}
          <div className="lg:col-span-4 space-y-5">
            <h3 className="font-serif text-base text-white">Contact & Location</h3>
            <div className="space-y-3 text-sm text-white/75">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
                <span>{language === 'en' ? COLLEGE_INFO.address : COLLEGE_INFO.addressUrdu}</span>
              </p>
              <p className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a href={`tel:${COLLEGE_INFO.phonePrimary}`} className="hover:text-[#D4AF37]">
                  {COLLEGE_INFO.phonePrimary}
                </a>
                <span className="text-white/30">·</span>
                <a href={`tel:${COLLEGE_INFO.phoneSecondary}`} className="hover:text-[#D4AF37]">
                  {COLLEGE_INFO.phoneSecondary}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a href={`mailto:${COLLEGE_INFO.email}`} className="hover:text-[#D4AF37]">
                  {COLLEGE_INFO.email}
                </a>
              </p>
            </div>

            <div className="overflow-hidden border border-white/15 bg-[#071021]">
              <iframe
                title="Govt. Associate College of Commerce Jauharabad Map"
                src={COLLEGE_INFO.mapEmbedUrl}
                loading="lazy"
                className="w-full h-36 border-0 grayscale-[20%] contrast-[1.05]"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a
              href={COLLEGE_INFO.mapExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[#D4AF37] hover:text-[#E5C96B] transition-colors"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-white/55">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              © {new Date().getFullYear()} {COLLEGE_INFO.name}. All rights reserved.
            </p>
            {isSupabaseConfigured && (
              <Link to="/admin" className="text-[#D4AF37] hover:text-[#E5C96B] transition-colors">
                Admin Portal
              </Link>
            )}
          </div>
          <p className="max-w-xl leading-relaxed md:text-right">{copy.footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
