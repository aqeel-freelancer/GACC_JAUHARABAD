import { Download, Eye } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionFade } from '../components/MotionPrimitives';
import { NoticeModal, downloadNoticeFile } from '../components/NoticeModal';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../cms/CmsContext';
import { useApp } from '../context/AppContext';
import { COLLEGE_MEDIA, NOTICES, NoticeItem } from '../data/collegeData';

const CATEGORIES = ['All', 'Admissions', 'Examinations', 'Events', 'Official Notice'] as const;

export function NewsEventsPage() {
  const { showToast } = useApp();
  const { notices: cmsNotices } = useCms();
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);

  const visibleNotices = useMemo(() => {
    const publishedFromCms: NoticeItem[] = cmsNotices
      .filter((n) => n.status === 'Published')
      .map((n) => ({
        id: n.id,
        category: n.category,
        date: new Date(n.updatedAt).toLocaleDateString(),
        title: n.title,
        excerpt: n.content.slice(0, 160) + (n.content.length > 160 ? '…' : ''),
        body: n.content,
        fileName: `${n.title.replace(/[^a-z0-9]+/gi, '_')}.txt`,
        status: 'Published Notice',
      }));
    const combined = [...publishedFromCms, ...NOTICES];
    if (filter === 'All') return combined;
    return combined.filter((n) => n.category === filter);
  }, [filter, cmsNotices]);

  return (
    <>
      <SeoHead
        title="News & Official Notice Board — GACC Jauharabad"
        description="Latest admissions advisories, PBTE examination notices, events, and downloadable circulars for Govt. Associate College of Commerce, Jauharabad."
      />

      <PageHero
        kicker="Official Dispatches"
        title="News & Notice Board"
        subtitle="Filterable advisories, downloadable notice sheets, and academic session updates."
        breadcrumb="News & Events"
        image={COLLEGE_MEDIA.heroCampus}
      />

      <section className="py-20 bg-[#F5F7FA] dark:bg-[#071021] text-[#0B1830] dark:text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#0B1830]/12 dark:border-white/12">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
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
            <p className="text-xs text-[#0B1830]/60 dark:text-white/60 tabular-nums">
              Showing {visibleNotices.length} notice{visibleNotices.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {visibleNotices.map((notice, idx) => (
              <SectionFade key={notice.id} delay={idx * 0.04}>
                <article className="bg-white dark:bg-[#0B1830] border border-[#0B1830]/10 dark:border-white/10 p-7 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-[#D4AF37]/60 transition-colors">
                  <div className="max-w-3xl">
                    <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                      {notice.category} · {notice.status} · Date: {notice.date}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl mt-2 text-[#0B1830] dark:text-white">
                      {notice.title}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#0B1830]/75 dark:text-white/75">
                      {notice.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedNotice(notice)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#0B1830] text-white dark:bg-[#D4AF37] dark:text-[#0B1830] rounded-sm cursor-pointer hover:opacity-90"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Read Notice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadNoticeFile(notice);
                        showToast(`Downloaded ${notice.fileName}`);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#0B1830]/20 dark:border-white/20 text-[#0B1830] dark:text-white hover:border-[#D4AF37] rounded-sm cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                </article>
              </SectionFade>
            ))}
          </div>
        </div>
      </section>

      <NoticeModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />
    </>
  );
}
