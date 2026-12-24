import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACADEMIC_PROGRAMS, COLLEGE_INFO } from '../data/collegeData';
import { MagneticButton } from './MagneticButton';

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  program: string;
  previousQualification: string;
  message: string;
}

const INITIAL_STATE: FormState = {
  fullName: '',
  phone: '',
  email: '',
  program: 'D.Com',
  previousQualification: '',
  message: '',
};

export function AdmissionForm({ compact = false }: { compact?: boolean }) {
  const { showToast } = useApp();
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitted, setSubmitted] = useState<FormState | null>(null);

  const validate = () => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 3) {
      next.fullName = 'Please enter your full name (at least 3 characters).';
    }
    if (!/^[0-9+\-\s]{7,18}$/.test(form.phone.trim())) {
      next.phone = 'Enter a valid Pakistani phone or mobile number.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.previousQualification.trim()) {
      next.previousQualification = 'Please specify your last completed degree or board exam.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const existing = JSON.parse(localStorage.getItem('gacc-enquiries') || '[]');
      existing.unshift({ ...form, submittedAt: new Date().toISOString() });
      localStorage.setItem('gacc-enquiries', JSON.stringify(existing.slice(0, 20)));
    } catch {
      // ignore storage errors
    }

    setSubmitted(form);
    showToast('Your admission enquiry has been recorded locally for your reference.');
  };

  const whatsappSummary = submitted
    ? `https://wa.me/${COLLEGE_INFO.whatsappNumber}?text=${encodeURIComponent(
        `Admission Enquiry — GACC Jauharabad\nName: ${submitted.fullName}\nPhone: ${submitted.phone}\nProgram: ${submitted.program}\nQualification: ${submitted.previousQualification}\nNotes: ${submitted.message || 'Please share admission schedule and requirements.'}`
      )}`
    : '#';

  const inputClass =
    'w-full bg-white dark:bg-[#071021] border border-[#0B1830]/18 dark:border-white/18 px-4 py-3 text-sm text-[#0B1830] dark:text-white placeholder:text-[#0B1830]/40 dark:placeholder:text-white/40 focus:border-[#D4AF37] focus:outline-none transition-colors rounded-sm';

  if (submitted) {
    return (
      <div className="bg-white dark:bg-[#0B1830] border border-[#0B1830]/12 dark:border-white/12 p-8 sm:p-10 space-y-5">
        <div className="inline-flex items-center gap-2.5 text-[#087F5B]">
          <CheckCircle2 className="w-6 h-6" />
          <span className="font-serif text-xl text-[#0B1830] dark:text-white">
            Enquiry Ready for Submission
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[#0B1830]/75 dark:text-white/75">
          Thank you, <strong>{submitted.fullName}</strong>. Your enquiry for{' '}
          <strong>{submitted.program}</strong> has been saved in this browser for your convenience.
          Because official admissions are processed through the college office, please forward your
          enquiry directly via WhatsApp or call{' '}
          <span className="tabular-nums font-medium">{COLLEGE_INFO.phonePrimary}</span>.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <MagneticButton href={whatsappSummary} variant="gold">
            <MessageCircle className="w-4 h-4" />
            Send via WhatsApp
          </MagneticButton>
          <MagneticButton
            variant="outline"
            onClick={() => {
              setSubmitted(null);
              setForm(INITIAL_STATE);
            }}
          >
            Submit Another Enquiry
          </MagneticButton>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={`bg-white dark:bg-[#0B1830] border border-[#0B1830]/12 dark:border-white/12 ${
        compact ? 'p-6 sm:p-8' : 'p-8 sm:p-10'
      } space-y-5`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="fullName" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
            Full Name *
          </label>
          <input
            id="fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="e.g., Muhammad Bilal"
            className={inputClass}
          />
          {errors.fullName && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
            Phone / WhatsApp Number *
          </label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="03XX-XXXXXXX"
            className={inputClass}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
            Email Address (Optional)
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="student@example.com"
            className={inputClass}
          />
          {errors.email && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="program" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
            Program of Interest *
          </label>
          <select
            id="program"
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
            className={inputClass}
          >
            {ACADEMIC_PROGRAMS.map((p) => (
              <option key={p.id} value={p.code}>
                {p.code} — {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="qual" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
          Previous Qualification & Board *
        </label>
        <input
          id="qual"
          type="text"
          value={form.previousQualification}
          onChange={(e) => setForm({ ...form, previousQualification: e.target.value })}
          placeholder="e.g., Matric (Science) — BISE Sargodha"
          className={inputClass}
        />
        {errors.previousQualification && (
          <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.previousQualification}</p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-medium text-[#0B1830]/75 dark:text-white/75 mb-2">
          Questions or Notes
        </label>
        <textarea
          id="message"
          rows={compact ? 3 : 4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Ask about admission opening dates, document verification, or class timings…"
          className={inputClass}
        />
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#0B1830]/55 dark:text-white/55 max-w-sm">
          Client-side enquiry helper. No data is transmitted to external third parties without your action.
        </p>
        <MagneticButton type="submit" variant="navy">
          <Send className="w-4 h-4" />
          Prepare Enquiry
        </MagneticButton>
      </div>
    </form>
  );
}
