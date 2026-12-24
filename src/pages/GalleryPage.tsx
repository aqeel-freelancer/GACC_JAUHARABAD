import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { Lightbox } from '../components/Lightbox';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useApp } from '../context/AppContext';
import { COLLEGE_MEDIA, GALLERY_ITEMS } from '../data/collegeData';

const FILTERS = ['All', 'Campus', 'Leadership', 'Faculty & Staff', 'Events'] as const;

export function GalleryPage() {
  const { setCursorLabel } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(() => {
    if (filter === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((i) => i.category === filter);
  }, [filter]);

  return (
    <>
      <SeoHead
        title="Campus Gallery — GACC Jauharabad"
        description="Official campus, leadership, and faculty photographs of Govt. Associate College of Commerce, Jauharabad."
      />

      <PageHero
        kicker="Visual Archive"
        title="Campus & Academic Gallery"
        subtitle="Official photographs of our campus, leadership, and faculty."
        breadcrumb="Gallery"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-20 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#0B1830]/12 dark:border-white/12 mb-8">
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    filter === cat
                      ? 'bg-[#0B1830] text-[#D4AF37] dark:bg-[#D4AF37] dark:text-[#0B1830]'
                      : 'bg-white dark:bg-[#0B1830] text-[#0B1830]/75 dark:text-white/75 border border-[#0B1830]/12 dark:border-white/12 hover:border-[#D4AF37]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <p className="text-xs italic font-serif text-[#0B1830]/60 dark:text-white/60">
              Official photographs — Govt. Associate College of Commerce, Jauharabad
            </p>
          </div>

          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {items.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setCursorLabel('View')}
                onMouseLeave={() => setCursorLabel('')}
                className="group break-inside-avoid block w-full overflow-hidden rounded-md text-left bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/12 cursor-pointer"
              >
                <div className="w-full overflow-hidden bg-[#071021]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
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
        </div>
      </section>

      <Lightbox
        items={items}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={(next) => setActiveIndex(next)}
      />
    </>
  );
}
