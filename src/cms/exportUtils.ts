import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { COLLEGE_INFO } from '../data/collegeData';
import { FeePaymentRecord, GradingRule, MarkRecord, StudentRecord } from './types';

function sanitizeCell(val: unknown): string | number {
  if (typeof val === 'number') return val;
  const str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function exportToExcel(fileName: string, sheetName: string, rows: Record<string, unknown>[]) {
  const safeRows = rows.map((row) => {
    const clean: Record<string, string | number> = {};
    Object.entries(row).forEach(([k, v]) => {
      clean[k] = sanitizeCell(v);
    });
    return clean;
  });
  const ws = XLSX.utils.json_to_sheet(safeRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

export function exportTableToPdf(
  title: string,
  subtitle: string,
  headers: string[],
  rows: (string | number)[][],
  fileName: string
) {
  const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' });
  doc.setFillColor(11, 24, 48);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(12);
  doc.text(COLLEGE_INFO.name, 14, 12);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(title, 14, 19);
  doc.text(`${subtitle} · Generated ${new Date().toLocaleDateString()}`, 14, 24);

  autoTable(doc, {
    startY: 35,
    head: [headers],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [21, 62, 117], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [11, 24, 48] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
  });

  doc.save(`${fileName}.pdf`);
}

export function downloadFeeReceiptPdf(payment: FeePaymentRecord) {
  const doc = new jsPDF({ format: 'a5', orientation: 'landscape' });
  doc.setFillColor(11, 24, 48);
  doc.rect(0, 0, 210, 26, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(12);
  doc.text(COLLEGE_INFO.name, 12, 11);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(`Official Fee Receipt · Receipt No: ${payment.receiptNo}`, 12, 19);

  doc.setTextColor(11, 24, 48);
  autoTable(doc, {
    startY: 34,
    body: [
      ['Student Name', payment.studentName, 'Registration No', payment.registrationNo],
      ['Payment Date', payment.paymentDate, 'Payment Method', payment.paymentMethod],
      ['Challan / Ref No', payment.challanNo || 'N/A', 'Collected By', payment.collectedBy],
      ['Amount Paid (PKR)', `Rs. ${payment.amountPaid.toLocaleString()}`, 'Status', 'Verified'],
    ],
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 4 },
  });

  doc.setFontSize(8);
  doc.setTextColor(90, 90, 90);
  doc.text('Authorized Signature: ______________________', 12, 112);
  doc.text(`${COLLEGE_INFO.address} · ${COLLEGE_INFO.phonePrimary}`, 12, 124);
  doc.save(`Fee_Receipt_${payment.receiptNo}.pdf`);
}

export function computeGrade(percentage: number, rules: GradingRule[]): string {
  const sorted = [...rules].sort((a, b) => b.minPct - a.minPct);
  const hit = sorted.find((r) => percentage >= r.minPct);
  return hit ? hit.grade : 'F';
}

export function downloadResultCardPdf(
  student: StudentRecord,
  examTitle: string,
  marks: MarkRecord[],
  gradingRules: GradingRule[]
) {
  const doc = new jsPDF();
  doc.setFillColor(11, 24, 48);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(13);
  doc.text(COLLEGE_INFO.name, 14, 13);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(`Student Result Card — ${examTitle}`, 14, 22);

  doc.setTextColor(11, 24, 48);
  doc.setFontSize(10);
  doc.text(`Student: ${student.fullName} (S/D of ${student.fatherName})`, 14, 44);
  doc.text(`Registration No: ${student.registrationNo}   |   Program: ${student.program}   |   Class: ${student.className}-${student.section}`, 14, 51);

  const totalObtained = marks.reduce((s, m) => s + m.obtainedMarks, 0);
  const totalMax = marks.reduce((s, m) => s + m.maxMarks, 0);
  const pct = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const grade = computeGrade(pct, gradingRules);

  autoTable(doc, {
    startY: 59,
    head: [['Subject', 'Max Marks', 'Obtained Marks', 'Percentage']],
    body: marks.map((m) => [
      m.subjectTitle,
      m.maxMarks,
      m.obtainedMarks,
      `${((m.obtainedMarks / m.maxMarks) * 100).toFixed(1)}%`,
    ]),
    foot: [['Total', totalMax, totalObtained, `${pct.toFixed(1)}% · Grade ${grade}`]],
    headStyles: { fillColor: [21, 62, 117] },
    footStyles: { fillColor: [11, 24, 48], textColor: [212, 175, 55] },
  });

  doc.save(`Result_Card_${student.registrationNo}.pdf`);
}
