import React, { useState } from 'react';
import { Archive, Globe, Plus } from 'lucide-react';
import { useCms } from '../CmsContext';
import { canManageNotices } from '../permissions';
import { CmsNoticeRecord } from '../types';

export function NoticesView() {
  const { notices, currentUser, addNotice, updateNotice } = useCms();
  const canEdit = canManageNotices(currentUser?.role ?? 'teacher');

  const [form, setForm] = useState({
    title: '',
    category: 'Official Notice' as CmsNoticeRecord['category'],
    content: '',
    status: 'Published' as CmsNoticeRecord['status'],
    publishAt: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    await addNotice({
      title: form.title.trim(),
      category: form.category,
      content: form.content.trim(),
      status: form.status,
      publishAt: form.publishAt || undefined,
    });
    setForm({ title: '', category: 'Official Notice', content: '', status: 'Published', publishAt: '' });
  };

  const inputClass = 'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#0B1830]/70">
        Notices marked <strong>Published</strong> appear automatically on the public college website’s News & Announcements board.
      </p>

      {canEdit && (
        <form onSubmit={handleSubmit} className="bg-white border border-[#0B1830]/12 p-6 space-y-4">
          <h3 className="font-serif text-lg">Create Announcement / Official Notice</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input className={`${inputClass} sm:col-span-2`} required placeholder="Notice Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as CmsNoticeRecord['category'] })}>
              <option value="Official Notice">Official Notice</option>
              <option value="Admissions">Admissions</option>
              <option value="Examinations">Examinations</option>
              <option value="Events">Events</option>
            </select>
          </div>
          <textarea required rows={3} className={inputClass} placeholder="Full notice text…" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <select className="border border-[#0B1830]/18 px-3 py-2 text-xs rounded-sm bg-white" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CmsNoticeRecord['status'] })}>
                <option value="Published">Publish Immediately</option>
                <option value="Draft">Save as Draft</option>
                <option value="Scheduled">Schedule</option>
              </select>
              {form.status === 'Scheduled' && (
                <input type="datetime-local" className="border border-[#0B1830]/18 px-3 py-2 text-xs rounded-sm bg-white" value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} />
              )}
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Save Notice
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-[#0B1830]/10 divide-y divide-[#0B1830]/10">
        {notices.length === 0 ? (
          <p className="p-12 text-center text-sm text-[#0B1830]/55">No notices created yet.</p>
        ) : (
          notices.map((n) => (
            <div key={n.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#087F5B] font-medium">
                  {n.category} · {n.status}
                </p>
                <h4 className="font-serif text-lg mt-1">{n.title}</h4>
                <p className="text-xs text-[#0B1830]/70 mt-1.5 max-w-2xl leading-relaxed">{n.content}</p>
              </div>
              {canEdit && (
                <div className="flex items-center gap-2 shrink-0">
                  {n.status !== 'Published' && (
                    <button type="button" onClick={() => void updateNotice(n.id, { status: 'Published' })} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-[#087F5B] text-white rounded-sm cursor-pointer">
                      <Globe className="w-3 h-3" /> Publish
                    </button>
                  )}
                  {n.status !== 'Archived' && (
                    <button type="button" onClick={() => void updateNotice(n.id, { status: 'Archived' })} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#0B1830]/20 rounded-sm cursor-pointer">
                      <Archive className="w-3 h-3" /> Archive
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
