import React, { useState } from 'react';
import { Download, Plus, Printer, Receipt, ShieldAlert } from 'lucide-react';
import { useCms } from '../CmsContext';
import { downloadFeeReceiptPdf, exportToExcel } from '../exportUtils';
import { canApproveConcession, canWriteFees } from '../permissions';
import { FeePaymentRecord } from '../types';

export function FeesView() {
  const {
    students,
    feeAccounts,
    feePayments,
    currentUser,
    addFeeAccount,
    applyConcession,
    recordFeePayment,
  } = useCms();

  const role = currentUser?.role ?? 'teacher';
  const allowed = canWriteFees(role);
  const canConcede = canApproveConcession(role);

  const [tab, setTab] = useState<'accounts' | 'payments'>('accounts');
  const [showAdd, setShowAdd] = useState(false);
  const [accForm, setAccForm] = useState({
    studentId: '',
    feeCategory: 'Tuition Fee',
    billingPeriod: 'Semester / Annual',
    totalAmount: '',
    dueDate: new Date().toISOString().slice(0, 10),
  });
  const [payTarget, setPayTarget] = useState<string | null>(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    method: 'Bank Challan' as FeePaymentRecord['paymentMethod'],
    challanNo: '',
  });
  const [concessionTarget, setConcessionTarget] = useState<string | null>(null);
  const [concessionForm, setConcessionForm] = useState({ amount: '', reason: '' });

  if (!allowed) {
    return (
      <div className="bg-white border border-red-200 p-10 text-center space-y-3">
        <ShieldAlert className="w-8 h-8 text-red-600 mx-auto" />
        <h3 className="font-serif text-xl text-[#0B1830]">Restricted Financial Module</h3>
        <p className="text-sm text-[#0B1830]/70 max-w-md mx-auto">
          Your assigned role ({role.replace('_', ' ')}) is not authorized to view or modify fee accounts or payment records.
        </p>
      </div>
    );
  }

  const totalCollected = feePayments.reduce((s, p) => s + p.amountPaid, 0);
  const totalOutstanding = feeAccounts.reduce(
    (s, a) => s + Math.max(0, a.totalAmount - a.concessionAmount - a.paidAmount),
    0
  );

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find((s) => s.id === accForm.studentId);
    if (!student || !accForm.totalAmount) return;
    await addFeeAccount({
      studentId: student.id,
      studentName: student.fullName,
      registrationNo: student.registrationNo,
      program: student.program,
      academicSession: student.academicSession,
      feeCategory: accForm.feeCategory,
      billingPeriod: accForm.billingPeriod,
      totalAmount: Number(accForm.totalAmount),
      concessionAmount: 0,
      paidAmount: 0,
      dueDate: accForm.dueDate,
      status: 'Pending',
    });
    setShowAdd(false);
    setAccForm({ ...accForm, totalAmount: '' });
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const acc = feeAccounts.find((a) => a.id === payTarget);
    if (!acc || !payForm.amount || Number(payForm.amount) <= 0) return;
    const receipt = await recordFeePayment({
      feeAccountId: acc.id,
      studentId: acc.studentId,
      studentName: acc.studentName,
      registrationNo: acc.registrationNo,
      amountPaid: Number(payForm.amount),
      paymentMethod: payForm.method,
      challanNo: payForm.challanNo || undefined,
      paymentDate: new Date().toISOString().slice(0, 10),
    });
    setPayTarget(null);
    setPayForm({ amount: '', method: 'Bank Challan', challanNo: '' });
    if (receipt) downloadFeeReceiptPdf(receipt);
  };

  const handleConcession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concessionTarget || !concessionForm.amount) return;
    await applyConcession(concessionTarget, Number(concessionForm.amount), concessionForm.reason || 'Authorized concession');
    setConcessionTarget(null);
    setConcessionForm({ amount: '', reason: '' });
  };

  const inputClass = 'w-full border border-[#0B1830]/18 px-3 py-2 text-sm rounded-sm bg-white focus:border-[#D4AF37] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#0B1830]/10 p-5">
          <p className="text-xs text-[#0B1830]/60">Total Collected</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#087F5B] tabular-nums">
            Rs. {totalCollected.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#0B1830]/10 p-5">
          <p className="text-xs text-[#0B1830]/60">Outstanding Dues</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B1830] tabular-nums">
            Rs. {totalOutstanding.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#0B1830]/10 p-5">
          <p className="text-xs text-[#0B1830]/60">Receipts Issued</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#153E75] tabular-nums">
            {feePayments.length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-[#0B1830]/12 p-1 rounded-sm">
          <button type="button" onClick={() => setTab('accounts')} className={`px-4 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${tab === 'accounts' ? 'bg-[#0B1830] text-white' : 'text-[#0B1830]/70'}`}>
            Fee Accounts ({feeAccounts.length})
          </button>
          <button type="button" onClick={() => setTab('payments')} className={`px-4 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${tab === 'payments' ? 'bg-[#0B1830] text-white' : 'text-[#0B1830]/70'}`}>
            Payment History ({feePayments.length})
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToExcel(
                'GACC_Fee_Collection',
                'Payments',
                feePayments.map((p) => ({
                  ReceiptNo: p.receiptNo,
                  Date: p.paymentDate,
                  RegNo: p.registrationNo,
                  Student: p.studentName,
                  AmountPKR: p.amountPaid,
                  Method: p.paymentMethod,
                  Challan: p.challanNo || '',
                }))
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs bg-white border border-[#0B1830]/18 rounded-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
          <button type="button" onClick={() => setShowAdd((v) => !v)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B1830] text-white rounded-sm cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Create Fee Account
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAddAccount} className="bg-white border border-[#0B1830]/12 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs mb-1">Student *</label>
            <select required className={inputClass} value={accForm.studentId} onChange={(e) => setAccForm({ ...accForm, studentId: e.target.value })}>
              <option value="">Select student…</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.registrationNo} — {s.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Category</label>
            <input className={inputClass} value={accForm.feeCategory} onChange={(e) => setAccForm({ ...accForm, feeCategory: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs mb-1">Amount (PKR) *</label>
            <input required type="number" min="0" className={inputClass} value={accForm.totalAmount} onChange={(e) => setAccForm({ ...accForm, totalAmount: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs mb-1">Due Date</label>
            <input type="date" className={inputClass} value={accForm.dueDate} onChange={(e) => setAccForm({ ...accForm, dueDate: e.target.value })} />
          </div>
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer h-[38px]">
            Save Account
          </button>
        </form>
      )}

      {payTarget && (
        <form onSubmit={handlePayment} className="bg-emerald-50/60 border border-[#087F5B]/30 p-5 flex flex-wrap gap-3 items-end">
          <input required type="number" min="1" placeholder="Amount PKR" className="border border-[#0B1830]/20 bg-white px-3 py-2 text-sm rounded-sm w-36" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          <select className="border border-[#0B1830]/20 bg-white px-3 py-2 text-sm rounded-sm" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value as FeePaymentRecord['paymentMethod'] })}>
            <option value="Bank Challan">Bank Challan</option>
            <option value="Cash">Cash</option>
            <option value="Online Transfer">Online Transfer</option>
          </select>
          <input placeholder="Challan / Ref No" className="border border-[#0B1830]/20 bg-white px-3 py-2 text-sm rounded-sm w-44" value={payForm.challanNo} onChange={(e) => setPayForm({ ...payForm, challanNo: e.target.value })} />
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#087F5B] text-white rounded-sm cursor-pointer inline-flex items-center gap-1.5">
            <Receipt className="w-3.5 h-3.5" /> Record & Download Receipt
          </button>
          <button type="button" onClick={() => setPayTarget(null)} className="px-3 py-2 text-xs border border-[#0B1830]/20 bg-white rounded-sm cursor-pointer">Cancel</button>
        </form>
      )}

      {concessionTarget && canConcede && (
        <form onSubmit={handleConcession} className="bg-amber-50/70 border border-[#D4AF37]/50 p-5 flex flex-wrap gap-3 items-end">
          <input required type="number" min="0" placeholder="Concession PKR" className="border border-[#0B1830]/20 bg-white px-3 py-2 text-sm rounded-sm w-40" value={concessionForm.amount} onChange={(e) => setConcessionForm({ ...concessionForm, amount: e.target.value })} />
          <input required placeholder="Authorization reason" className="border border-[#0B1830]/20 bg-white px-3 py-2 text-sm rounded-sm flex-1 min-w-[200px]" value={concessionForm.reason} onChange={(e) => setConcessionForm({ ...concessionForm, reason: e.target.value })} />
          <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0B1830] text-[#D4AF37] rounded-sm cursor-pointer">Approve Concession</button>
          <button type="button" onClick={() => setConcessionTarget(null)} className="px-3 py-2 text-xs border border-[#0B1830]/20 bg-white rounded-sm cursor-pointer">Cancel</button>
        </form>
      )}

      {tab === 'accounts' ? (
        <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
              <tr>
                <th className="py-3 px-4">Reg No / Student</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-right">Concession</th>
                <th className="py-3 px-4 text-right">Paid</th>
                <th className="py-3 px-4 text-right">Balance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B1830]/8">
              {feeAccounts.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-sm text-[#0B1830]/55">No fee accounts created yet.</td></tr>
              ) : (
                feeAccounts.map((a) => {
                  const balance = Math.max(0, a.totalAmount - a.concessionAmount - a.paidAmount);
                  return (
                    <tr key={a.id}>
                      <td className="py-3 px-4"><p className="font-medium">{a.studentName}</p><p className="text-xs font-mono text-[#0B1830]/55">{a.registrationNo}</p></td>
                      <td className="py-3 px-4 text-xs">{a.feeCategory}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{a.totalAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{a.concessionAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-[#087F5B]">{a.paidAmount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{balance.toLocaleString()}</td>
                      <td className="py-3 px-4 text-xs font-medium">{a.status}</td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        {balance > 0 && (
                          <button type="button" onClick={() => setPayTarget(a.id)} className="px-2.5 py-1 text-xs bg-[#087F5B] text-white rounded-sm cursor-pointer">
                            Collect
                          </button>
                        )}
                        {canConcede && (
                          <button type="button" onClick={() => setConcessionTarget(a.id)} className="px-2.5 py-1 text-xs border border-[#D4AF37] text-[#0B1830] rounded-sm cursor-pointer">
                            Concession
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-[#0B1830]/10 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F7FA] border-b border-[#0B1830]/10 text-xs text-[#0B1830]/70">
              <tr>
                <th className="py-3 px-4">Receipt No</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4 text-right">Amount (PKR)</th>
                <th className="py-3 px-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B1830]/8">
              {feePayments.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-[#0B1830]/55">No payments recorded yet.</td></tr>
              ) : (
                feePayments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-mono text-xs">{p.receiptNo}</td>
                    <td className="py-3 px-4 font-mono text-xs">{p.paymentDate}</td>
                    <td className="py-3 px-4">{p.studentName}</td>
                    <td className="py-3 px-4 text-xs">{p.paymentMethod}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{p.amountPaid.toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => downloadFeeReceiptPdf(p)} className="inline-flex items-center gap-1 text-xs text-[#153E75] hover:underline cursor-pointer">
                        <Printer className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
