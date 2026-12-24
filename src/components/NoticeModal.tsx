import { AnimatePresence, motion } from 'framer-motion';
import { Download, Printer, X } from 'lucide-react';
import { NoticeItem } from '../data/collegeData';
import { useApp } from '../context/AppContext';

export function downloadNoticeFile(notice: NoticeItem) {
  const blob = new Blob([notice.body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = notice.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function NoticeModal({
  notice,
  onClose,
}: {
  notice: NoticeItem | null;
  onClose: () => void;
}) {
  const { showToast } = useApp();

  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-[#0B1830]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={notice.title}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-[#0B1830] border border-[#0B1830]/15 dark:border-white/15 shadow-2xl max-h-[85vh] flex flex-col"
          >
            <div className="px-6 py-5 border-b border-[#0B1830]/10 dark:border-white/10 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#087F5B] dark:text-[#D4AF37] font-medium">
                  {notice.category} · {notice.date}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-[#0B1830] dark:text-white mt-1">
                  {notice.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close notice preview"
                className="p-1.5 text-[#0B1830]/60 dark:text-white/60 hover:text-[#D4AF37] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#0B1830]/85 dark:text-white/85 bg-[#F5F7FA] dark:bg-[#071021] p-5 border border-[#0B1830]/8 dark:border-white/10">
                {notice.body}
              </pre>
            </div>

            <div className="px-6 py-4 border-t border-[#0B1830]/10 dark:border-white/10 flex flex-wrap items-center justify-end gap-3 bg-[#F5F7FA] dark:bg-[#071021]">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#0B1830]/20 dark:border-white/20 text-[#0B1830] dark:text-white hover:border-[#D4AF37] rounded-sm cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadNoticeFile(notice);
                  showToast(`Downloaded ${notice.fileName}`);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] hover:bg-[#E5C96B] rounded-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Notice
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
