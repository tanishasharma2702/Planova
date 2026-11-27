import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileText,
  Download,
  Printer,
  CheckCircle,
  PieChart,
  Users,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { PlanovaEvent, ExpenseItem, GuestItem, TaskItem, TimelineActivity, VendorItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

interface EventReportsTabProps {
  event: PlanovaEvent;
  expenses: ExpenseItem[];
  guests: GuestItem[];
  tasks: TaskItem[];
  timeline: TimelineActivity[];
  vendors: VendorItem[];
}

export const EventReportsTab: React.FC<EventReportsTabProps> = ({
  event,
  expenses,
  guests,
  tasks,
  timeline,
  vendors,
}) => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const [generatingPdf, setGeneratingPdf] = useState(false);

  // Calculations
  const totalBudget = event.totalBudget || 0;
  const totalSpent = expenses.reduce((s, x) => s + (x.actualCost || x.estimatedCost || 0), 0);
  const remainingBudget = totalBudget - totalSpent;
  const utilization = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  const totalGuests = guests.length;
  const totalHeads = guests.reduce((s, g) => s + 1 + (g.plusOnes || 0), 0);
  const acceptedHeads = guests.filter((g) => g.rsvpStatus === 'Accepted' || g.rsvpStatus === 'Attending').reduce((s, g) => s + 1 + (g.plusOnes || 0), 0);
  const declinedCount = guests.filter((g) => g.rsvpStatus === 'Declined').length;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.isCompleted || t.status === 'Completed').length;

  const handleDownloadPdfReport = () => {
    setGeneratingPdf(true);
    try {
      const doc = new jsPDF();

      // Brand Header Palette
      // Deep Brown: #724319 -> [114, 67, 25]
      // Muted Rose: #D88180 -> [216, 129, 128]
      // Warm Cream: #FEEAC7 -> [254, 234, 199]

      // Top Header Bar
      doc.setFillColor(114, 67, 25);
      doc.rect(0, 0, 210, 32, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('PLANOVA', 15, 16);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Plan Smart. Celebrate Big. | Comprehensive Event Report', 15, 24);

      const generatedDate = new Date().toLocaleDateString();
      doc.text(`Generated: ${generatedDate}`, 150, 24);

      // Section 1: Event Overview
      let y = 44;
      doc.setTextColor(114, 67, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text(event.name, 15, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(80, 80, 80);
      doc.text(`Category: ${event.type}  |  Date: ${event.date} ${event.time ? `(${event.time})` : ''}  |  Location: ${event.location}`, 15, y);

      y += 6;
      doc.text(`Status: ${event.status.toUpperCase()}  |  Guest Target Capacity: ${event.guestCount}`, 15, y);

      // Horizontal Divider
      y += 8;
      doc.setDrawColor(216, 129, 128);
      doc.setLineWidth(0.5);
      doc.line(15, y, 195, y);

      // Section 2: Financial Executive Summary
      y += 10;
      doc.setTextColor(114, 67, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('1. Financial & Budget Summary', 15, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);

      doc.setFillColor(248, 245, 240);
      doc.rect(15, y, 180, 18, 'F');
      doc.text(`Total Planned Budget: Rs. ${totalBudget.toLocaleString('en-IN')}`, 20, y + 6);
      doc.text(`Total Committed/Spent: Rs. ${totalSpent.toLocaleString('en-IN')} (${utilization}%)`, 20, y + 12);
      doc.text(`Remaining Balance: Rs. ${remainingBudget.toLocaleString('en-IN')}`, 110, y + 6);
      doc.text(`Total Recorded Expenses: ${expenses.length} items`, 110, y + 12);

      // Itemized Expenses Table (Top 5)
      y += 24;
      if (expenses.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.text('Expense Item', 20, y);
        doc.text('Category', 90, y);
        doc.text('Cost (Rs.)', 140, y);
        doc.text('Status', 170, y);

        doc.setFont('helvetica', 'normal');
        y += 4;
        expenses.slice(0, 6).forEach((exp) => {
          doc.text(exp.title.substring(0, 32), 20, y);
          doc.text(exp.category, 90, y);
          doc.text((exp.actualCost || exp.estimatedCost || 0).toLocaleString('en-IN'), 140, y);
          doc.text(exp.isPaid ? 'Paid' : 'Pending', 170, y);
          y += 5;
        });
      }

      // Section 3: Guest Attendance & RSVP Status
      y += 6;
      doc.setTextColor(114, 67, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('2. Guest RSVP & Attendance Breakdown', 15, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);

      doc.setFillColor(248, 245, 240);
      doc.rect(15, y, 180, 14, 'F');
      doc.text(`Total Invited (Heads): ${totalHeads} (${totalGuests} parties)`, 20, y + 6);
      doc.text(`Confirmed Attending: ${acceptedHeads} guests`, 20, y + 11);
      doc.text(`Declined: ${declinedCount}`, 110, y + 6);
      doc.text(`Awaiting Response: ${totalHeads - acceptedHeads - declinedCount}`, 110, y + 11);

      // Section 4: Task Progress
      y += 20;
      doc.setTextColor(114, 67, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('3. Milestones & Task Completion', 15, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      doc.text(`Total Tasks: ${totalTasks}  |  Completed: ${completedTasks} (${completionRate}%)  |  Pending: ${totalTasks - completedTasks}`, 20, y);

      // Section 5: Timeline & Vendors Snapshot
      y += 10;
      doc.setTextColor(114, 67, 25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('4. Itinerary & Vendor Overview', 15, y);

      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 50);
      doc.text(`Scheduled Itinerary Activities: ${timeline.length} items across all days.`, 20, y);
      y += 5;
      doc.text(`Vendors Engaged: ${vendors.length} vendors (${vendors.filter((v) => v.status === 'Confirmed').length} booked).`, 20, y);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('Generated by PLANOVA – AI-Powered Event Architecture Platform. Confidential & Personal Record.', 15, 285);

      // Save PDF
      const sanitizedName = event.name.replace(/[^a-zA-Z0-9]/g, '_');
      doc.save(`PLANOVA_Report_${sanitizedName}.pdf`);
    } catch (err) {
      console.error('Failed to create PDF report', err);
      alert(isHi ? 'रिपोर्ट पीडीएफ बनाने में विफल।' : 'Failed to generate PDF report.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Report Generator Banner */}
      <Card className="p-6 bg-gradient-to-br from-planova-cream-100 to-planova-pink/20 dark:from-planova-dark-card dark:to-planova-dark-bg border border-planova-pink/40 shadow-warm-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-planova-rose/15 text-xs font-semibold text-planova-rose mb-2">
              <FileText className="w-3.5 h-3.5" />
              <span>{isHi ? 'आधिकारिक प्रिंट-रेडी रिपोर्ट' : 'Official Print-Ready Report'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-planova-brown dark:text-planova-cream-100 mb-1">
              {isHi ? 'सम्पूर्ण इवेंट रिपोर्ट पीडीएफ डाउनलोड' : 'Download Complete Event Report (PDF)'}
            </h3>
            <p className="text-xs sm:text-sm text-planova-brown/70 dark:text-planova-dark-muted max-w-xl">
              {isHi
                ? 'अपने पूरे इवेंट का विवरण, श्रेणीवार बजट, वास्तविक खर्च, मेहमानों की उपस्थिति, चेकलिस्ट और शेड्यूल एक सुंदर, साझा करने योग्य पीडीएफ में संकलित करें।'
                : 'Compile your entire celebration plan—itemized budget, guest headcount, dietary requirements, action items, and schedule—into an elegant, printable PDF dossier.'}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={handleDownloadPdfReport}
            disabled={generatingPdf}
            className="shrink-0 font-bold text-xs py-3 px-6 shadow-warm-md flex items-center gap-2"
          >
            {generatingPdf ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>{isHi ? 'पीडीएफ रिपोर्ट डाउनलोड करें' : 'Download PDF Report'}</span>
          </Button>
        </div>
      </Card>

      {/* Report Preview Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <div className="flex items-center gap-2 mb-3 text-planova-brown dark:text-planova-cream-100 font-bold text-sm">
            <PieChart className="w-4 h-4 text-planova-rose" />
            <span>{isHi ? 'वित्तीय सारांश' : 'Financial Breakdown'}</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'कुल बजट' : 'Planned Budget'}:</span>
              <span className="font-bold">₹{totalBudget.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'कुल खर्च' : 'Committed'}:</span>
              <span className="font-bold">₹{totalSpent.toLocaleString('en-IN')} ({utilization}%)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'शेष राशि' : 'Balance'}:</span>
              <span className={`font-bold ${remainingBudget < 0 ? 'text-red-600' : 'text-planova-olive'}`}>
                ₹{remainingBudget.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <div className="flex items-center gap-2 mb-3 text-planova-brown dark:text-planova-cream-100 font-bold text-sm">
            <Users className="w-4 h-4 text-planova-rose" />
            <span>{isHi ? 'उपस्थिति सारांश' : 'RSVP & Guest Attendance'}</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'कुल आमंत्रित' : 'Total Invited'}:</span>
              <span className="font-bold">{totalHeads} {isHi ? 'व्यक्ति' : 'heads'}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'स्वीकृत (Confirmed)' : 'Attending'}:</span>
              <span className="font-bold text-green-700">{acceptedHeads}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'अस्वीकृत' : 'Declined'}:</span>
              <span className="font-bold text-red-600">{declinedCount}</span>
            </div>
          </div>
        </Card>

        <Card className="p-5 border border-planova-cream-300 dark:border-planova-dark-border">
          <div className="flex items-center gap-2 mb-3 text-planova-brown dark:text-planova-cream-100 font-bold text-sm">
            <Clock className="w-4 h-4 text-planova-rose" />
            <span>{isHi ? 'तैयारी व शेड्यूलिंग' : 'Execution Readiness'}</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'पूर्ण कार्य' : 'Tasks Done'}:</span>
              <span className="font-bold">{completedTasks} / {totalTasks}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-planova-cream-200 dark:border-planova-dark-border">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'शेड्यूल कार्यक्रम' : 'Itinerary Items'}:</span>
              <span className="font-bold">{timeline.length}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-planova-brown/70 dark:text-planova-dark-muted">{isHi ? 'सक्रिय वेंडर' : 'Vendors'}:</span>
              <span className="font-bold">{vendors.length}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
