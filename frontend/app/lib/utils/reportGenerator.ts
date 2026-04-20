/**
 * Report Generation Utilities
 * 
 * PDF and Excel generation for admin reports
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface ReportData {
  donations: Array<{
    id: string;
    amount: number;
    donorName: string;
    donorEmail: string;
    projectId?: string;
    date: Date;
    message?: string;
  }>;
  volunteers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    approvedHours: number;
    pendingHours: number;
  }>;
  projects: Array<{
    id: string;
    title: string;
    targetBudget: number;
    raisedAmount: number;
    totalImpact: number;
  }>;
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
}

/**
 * Generate PDF Report with Financial Summary and Volunteer Impact
 */
export function generatePDF(data: ReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let currentY = 20;

  // Header with Logo
  doc.setFontSize(24);
  doc.text('🤝 CareBridge', 20, currentY);
  doc.setFontSize(10);
  doc.text('NGO Management & Volunteer Coordination', 20, currentY + 8);
  
  // Horizontal line
  doc.setLineWidth(0.5);
  doc.line(20, currentY + 12, pageWidth - 20, currentY + 12);
  
  currentY += 20;

  // Report Title and Date Range
  doc.setFontSize(14);
  doc.text('Financial & Volunteer Impact Report', 20, currentY);
  currentY += 8;
  
  doc.setFontSize(10);
  doc.text(
    `Report Period: ${data.dateRange.startDate.toLocaleDateString()} - ${data.dateRange.endDate.toLocaleDateString()}`,
    20,
    currentY
  );
  currentY += 12;

  // Financial Summary Section
  doc.setFontSize(12);
  doc.text('FINANCIAL SUMMARY', 20, currentY);
  currentY += 8;

  const totalDonations = data.donations.reduce((sum, d) => sum + d.amount, 0);
  const avgDonation = data.donations.length > 0 ? totalDonations / data.donations.length : 0;

  const financialData = [
    ['Metric', 'Value'],
    ['Total Donations', `$${totalDonations.toFixed(2)}`],
    ['Number of Donations', data.donations.length.toString()],
    ['Average Donation', `$${avgDonation.toFixed(2)}`],
  ];

  autoTable(doc, {
    startY: currentY,
    head: [financialData[0]],
    body: financialData.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
    margin: { left: 20, right: 20 },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { cellWidth: 80, halign: 'right' },
    },
  });

  currentY = (doc as any).lastAutoTable.finalY + 15;

  // Projects Budget Utilization
  doc.setFontSize(12);
  doc.text('ACTIVE PROJECTS & BUDGET UTILIZATION', 20, currentY);
  currentY += 8;

  const projectData = data.projects.map(p => [
    p.title,
    `$${p.targetBudget.toFixed(2)}`,
    `$${p.raisedAmount.toFixed(2)}`,
    `${Math.round((p.raisedAmount / p.targetBudget) * 100)}%`,
    `${p.totalImpact}h`,
  ]);

  if (projectData.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['Project Title', 'Target Budget', 'Raised', 'Utilization %', 'Impact (Hours)']],
      body: projectData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
      margin: { left: 20, right: 20 },
      columnStyles: {
        1: { halign: 'right' },
        2: { halign: 'right' },
        3: { halign: 'center' },
        4: { halign: 'right' },
      },
    });
    currentY = (doc as any).lastAutoTable.finalY + 15;
  }

  // Volunteer Impact Section
  if (currentY > pageHeight - 60) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(12);
  doc.text('VOLUNTEER IMPACT', 20, currentY);
  currentY += 8;

  const totalApprovedHours = data.volunteers.reduce((sum, v) => sum + v.approvedHours, 0);
  const totalPendingHours = data.volunteers.reduce((sum, v) => sum + v.pendingHours, 0);
  const activeVolunteers = data.volunteers.filter(v => v.approvedHours > 0).length;

  const volunteerStats = [
    ['Metric', 'Value'],
    ['Total Active Volunteers', activeVolunteers.toString()],
    ['Total Approved Hours', totalApprovedHours.toString()],
    ['Total Pending Hours', totalPendingHours.toString()],
    ['Average Hours per Volunteer', `${(totalApprovedHours / Math.max(activeVolunteers, 1)).toFixed(1)}`],
  ];

  autoTable(doc, {
    startY: currentY,
    head: [volunteerStats[0]],
    body: volunteerStats.slice(1),
    theme: 'grid',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
    margin: { left: 20, right: 20 },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { cellWidth: 80, halign: 'right' },
    },
  });

  currentY = (doc as any).lastAutoTable.finalY + 15;

  // Top Volunteers Table
  if (currentY > pageHeight - 80) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFontSize(11);
  doc.text('Top Volunteers by Hours', 20, currentY);
  currentY += 7;

  const topVolunteers = data.volunteers
    .sort((a, b) => b.approvedHours - a.approvedHours)
    .slice(0, 10)
    .map(v => [
      `${v.firstName} ${v.lastName}`,
      v.email,
      v.approvedHours.toString(),
      v.pendingHours.toString(),
    ]);

  if (topVolunteers.length > 0) {
    autoTable(doc, {
      startY: currentY,
      head: [['Volunteer Name', 'Email', 'Approved Hours', 'Pending Hours']],
      body: topVolunteers,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
      margin: { left: 20, right: 20 },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
      },
    });
  }

  // Footer with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Save PDF
  doc.save(`carebridge-report-${new Date().toISOString().split('T')[0]}.pdf`);
}

/**
 * Generate Excel Export for Donations
 */
export function generateExcel(data: ReportData): void {
  // Donations Sheet
  const donationsSheet = data.donations.map(d => ({
    'ID': d.id,
    'Donor Name': d.donorName,
    'Email': d.donorEmail,
    'Amount': `$${d.amount.toFixed(2)}`,
    'Project ID': d.projectId || 'N/A',
    'Date': d.date.toLocaleDateString(),
    'Message': d.message || 'N/A',
  }));

  // Volunteers Sheet
  const volunteersSheet = data.volunteers.map(v => ({
    'ID': v.id,
    'First Name': v.firstName,
    'Last Name': v.lastName,
    'Email': v.email,
    'Approved Hours': v.approvedHours,
    'Pending Hours': v.pendingHours,
    'Total Hours': v.approvedHours + v.pendingHours,
  }));

  // Projects Sheet
  const projectsSheet = data.projects.map(p => ({
    'Project ID': p.id,
    'Title': p.title,
    'Target Budget': `$${p.targetBudget.toFixed(2)}`,
    'Raised Amount': `$${p.raisedAmount.toFixed(2)}`,
    'Budget Utilization %': `${Math.round((p.raisedAmount / p.targetBudget) * 100)}%`,
    'Total Impact (Hours)': p.totalImpact,
  }));

  // Create workbook
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(donationsSheet), 'Donations');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(volunteersSheet), 'Volunteers');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(projectsSheet), 'Projects');

  // Save Excel
  XLSX.writeFile(wb, `carebridge-report-${new Date().toISOString().split('T')[0]}.xlsx`);
}
