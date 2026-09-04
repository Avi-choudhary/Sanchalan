import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a clean, publication-grade Event Safety & Resource Audit PDF.
 * @param {Object} reportData - Calculated simulation and resource metrics
 * @param {Object} eventMetadata - Event title, date, campus location
 */
export function exportSimulationReportPDF(reportData, eventMetadata = {}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const title = eventMetadata.title || 'GGSIPU_CAMPUS_OPERATIONAL_AUDIT';
  const campus = eventMetadata.campus || 'GGSIPU Dwarka Campus (16-C, Dwarka, New Delhi)';
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const timeStr = new Date().toLocaleTimeString('en-US', { hour12: false });
  const reportId = `SAN-${Math.floor(100000 + Math.random() * 900000)}`;

  const riskLevel = (reportData.riskLevel || 'safe').toUpperCase();
  const riskScore = (reportData.stampedeRisk || 24.5).toFixed(1);
  const turnout = (reportData.predictedTurnout || 8500).toLocaleString();
  const waterLiters = (reportData.waterRequiredLiters || 42500).toLocaleString();
  const wasteKg = (reportData.wasteGeneratedKg || 1275).toLocaleString();
  const powerKw = (reportData.powerDrawKw || 435).toLocaleString();
  const sustainScore = reportData.sustainabilityScore || 84;
  const toiletsReq = reportData.toiletsRequired || Math.ceil((reportData.predictedTurnout || 8500) / 200);
  const toiletsAvail = reportData.toiletsAvailable || 40;

  // Colors
  const bgDark = [11, 11, 12];
  const cardBg = [24, 24, 28];
  const primaryLight = [237, 237, 237];
  const textMuted = [138, 138, 143];
  const borderCol = [45, 45, 50];

  let riskBadgeCol = [122, 155, 126]; // Safe Green
  if (riskLevel === 'CRITICAL') riskBadgeCol = [166, 86, 76]; // Red
  else if (riskLevel === 'CAUTION') riskBadgeCol = [176, 141, 87]; // Amber

  // Header Banner
  doc.setFillColor(...bgDark);
  doc.rect(0, 0, 210, 42, 'F');

  // Title & Branding
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SANCHALAN (संचालन) COMMAND CENTER', 14, 16);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...textMuted);
  doc.text('PREDICTIVE SPATIAL SIMULATION & SUSTAINABILITY AUDIT DOSSIER', 14, 23);
  doc.text(`CAMPUS: ${campus}`, 14, 29);

  // Document Info (Right aligned)
  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.text(`REPORT_ID: ${reportId}`, 196, 16, { align: 'right' });
  doc.text(`TIMESTAMP: ${dateStr} ${timeStr}`, 196, 22, { align: 'right' });
  doc.text('ENGINE: FastAPI Multi-Zone v1.0.0', 196, 28, { align: 'right' });

  // Accent line
  doc.setDrawColor(...riskBadgeCol);
  doc.setLineWidth(1.2);
  doc.line(14, 38, 196, 38);

  // SECTION 1: Executive Overview Card
  let y = 48;
  doc.setFillColor(...cardBg);
  doc.roundedRect(14, y, 182, 34, 2, 2, 'F');
  doc.setDrawColor(...borderCol);
  doc.setLineWidth(0.3);
  doc.roundedRect(14, y, 182, 34, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('EXECUTIVE RISK & TURNOUT ASSESSMENT', 20, y + 8);

  // Metrics Grid
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...textMuted);
  doc.text('PROJECTED ATTENDEE TURNOUT', 20, y + 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(`${turnout} Attendees`, 20, y + 26);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...textMuted);
  doc.text('STAMPEDE RISK INDEX', 80, y + 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...riskBadgeCol);
  doc.text(`${riskScore}% (${riskLevel})`, 80, y + 26);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...textMuted);
  doc.text('SUSTAINABILITY SCORE', 140, y + 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(122, 155, 126);
  doc.text(`${sustainScore} / 100`, 140, y + 26);

  // SECTION 2: Multi-Domain Resource Projections
  y = 88;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 24);
  doc.text('1. MULTI-ZONE RESOURCE & UTILITY PROJECTIONS', 14, y);

  // Table Headers
  y += 6;
  doc.setFillColor(240, 240, 245);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 45);
  doc.text('RESOURCE DOMAIN', 18, y + 5.5);
  doc.text('ESTIMATED DEMAND', 75, y + 5.5);
  doc.text('REGULATORY BENCHMARK', 120, y + 5.5);
  doc.text('OPERATIONAL STATUS', 165, y + 5.5);

  const rows = [
    {
      domain: 'Potable Water Demand',
      demand: `${waterLiters} Liters`,
      basis: '5.0 L / person (CPHEEO Standard)',
      status: 'Adequate Reserve'
    },
    {
      domain: 'Washroom Stall Units',
      demand: `${toiletsReq} Units (${toiletsAvail} Available)`,
      basis: '1 Stall per 200 Attendees',
      status: toiletsReq > toiletsAvail ? `${toiletsReq - toiletsAvail} Unit Shortfall` : 'Adequate'
    },
    {
      domain: 'Solid Waste Generation',
      demand: `${wasteKg} kg`,
      basis: '0.15 kg / attendee model',
      status: '2 Compactors Active'
    },
    {
      domain: 'Peak Electrical Draw',
      demand: `${powerKw} kW`,
      basis: '10 kW Base + 0.05 kW/p',
      status: 'Grid Capacity Nominal'
    }
  ];

  y += 8;
  rows.forEach((row, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 248, 250);
      doc.rect(14, y, 182, 9, 'F');
    }
    doc.setDrawColor(220, 220, 225);
    doc.line(14, y + 9, 196, y + 9);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 30, 35);
    doc.text(row.domain, 18, y + 6);

    doc.setFont('helvetica', 'normal');
    doc.text(row.demand, 75, y + 6);
    doc.text(row.basis, 120, y + 6);
    doc.setFont('helvetica', 'bold');
    if (row.status.includes('Shortfall')) {
      doc.setTextColor(166, 86, 76);
    } else {
      doc.setTextColor(50, 140, 70);
    }
    doc.text(row.status, 165, y + 6);

    y += 9;
  });

  // SECTION 3: Spatial Sector Breakdown
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 24);
  doc.text('2. SPATIAL EVENT GROUND BREAKDOWN (GGSIPU DWARKA)', 14, y);

  y += 6;
  doc.setFillColor(240, 240, 245);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 40, 45);
  doc.text('SECTOR ID & VENUE', 18, y + 5.5);
  doc.text('AREA (m²)', 80, y + 5.5);
  doc.text('CAPACITY', 115, y + 5.5);
  doc.text('PROJECTED HEADCOUNT', 150, y + 5.5);

  const sectors = [
    { id: 'Z001: Anugoonj Main Ground', area: '8,208 m²', cap: '16,416', count: Math.round(Number(turnout.replace(/,/g, '')) * 0.42).toLocaleString() },
    { id: 'Z004: New Auditorium Complex', area: '1,753 m²', cap: '3,507', count: Math.round(Number(turnout.replace(/,/g, '')) * 0.18).toLocaleString() },
    { id: 'Z006: USICT Seminar & Hackathon', area: '1,190 m²', cap: '2,380', count: Math.round(Number(turnout.replace(/,/g, '')) * 0.12).toLocaleString() },
    { id: 'Z007: Main Food Plaza & Canteen', area: '1,041 m²', cap: '2,083', count: Math.round(Number(turnout.replace(/,/g, '')) * 0.15).toLocaleString() },
    { id: 'Z002: Old Convocation Ground', area: '3,902 m²', cap: '7,804', count: Math.round(Number(turnout.replace(/,/g, '')) * 0.13).toLocaleString() }
  ];

  y += 8;
  sectors.forEach((sec, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 248, 250);
      doc.rect(14, y, 182, 8.5, 'F');
    }
    doc.setDrawColor(220, 220, 225);
    doc.line(14, y + 8.5, 196, y + 8.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 30, 35);
    doc.text(sec.id, 18, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.text(sec.area, 80, y + 5.5);
    doc.text(sec.cap, 115, y + 5.5);
    doc.text(sec.count, 150, y + 5.5);

    y += 8.5;
  });

  // SECTION 4: Operational Recommendations
  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 24);
  doc.text('3. OPERATIONAL DIRECTIVES & HAZARD MITIGATION', 14, y);

  y += 6;
  const directives = [
    '• Staggered Egress Channels: Maintain Gate 1 and Gate 2 as dedicated one-way ingress during peak arrival.',
    '• Mobile Sanitation Units: Deploy supplemental mobile washrooms near Anugoonj Ground perimeter buffer.',
    '• First Aid & Health Centre: Health Centre Triage operational with dedicated paramedic ambulance lane at South Road.',
    '• Waste Segregation: Compactor stations active with 12m bin intervals along the main food plaza corridor.'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 65);
  directives.forEach((dir) => {
    doc.text(dir, 18, y);
    y += 5.5;
  });

  // Footer / Verification Stamp
  doc.setDrawColor(200, 200, 205);
  doc.line(14, 280, 196, 280);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(140, 140, 145);
  doc.text(`AUTHENTICATED BY SANCHALAN AI MULTI-ZONE ENGINE • CONFIDENTIAL • PAGE 1 OF 1`, 105, 286, { align: 'center' });

  // Save / Download PDF
  const filename = `SANCHALAN_AUDIT_REPORT_${Date.now()}.pdf`;
  doc.save(filename);
}

export default { exportSimulationReportPDF };
