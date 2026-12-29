import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EmergencyReportData } from './emergencyReportBuilder';

// Print-friendly official report palette (white page + dark forest headings)
const FOREST_DARK: [number, number, number] = [13, 43, 33];
const FOREST_MID: [number, number, number] = [34, 78, 56];
const SLATE_TEXT: [number, number, number] = [33, 43, 38];
const MUTED_TEXT: [number, number, number] = [94, 108, 100];
const BORDER_LIGHT: [number, number, number] = [212, 222, 215];
const ROW_ALT: [number, number, number] = [245, 248, 246];
const RED_BG: [number, number, number] = [254, 236, 236];
const RED_TEXT: [number, number, number] = [153, 27, 27];
const AMBER_BG: [number, number, number] = [255, 246, 226];
const AMBER_BORDER: [number, number, number] = [217, 119, 6];
const AMBER_TEXT: [number, number, number] = [146, 64, 14];
const GREEN_BG: [number, number, number] = [232, 248, 237];
const GREEN_BORDER: [number, number, number] = [22, 163, 74];
const GREEN_TEXT: [number, number, number] = [22, 101, 52];

type DocWithAutoTable = jsPDF & { lastAutoTable?: { finalY: number } };

export function createEmergencyReportPdf(data: EmergencyReportData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  }) as DocWithAutoTable;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  let cursorY = 34;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > pageHeight - 44) {
      doc.addPage();
      cursorY = 36;
    }
  };

  const drawSectionHeading = (number: string, title: string) => {
    ensureSpace(46);
    doc.setFillColor(...FOREST_DARK);
    doc.rect(marginX, cursorY, 4, 15, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...FOREST_DARK);
    doc.text(`${number}. ${title}`, marginX + 10, cursorY + 11.5);
    cursorY += 21;
  };

  const drawSubheading = (label: string) => {
    ensureSpace(32);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...FOREST_MID);
    doc.text(label, marginX, cursorY + 8);
    cursorY += 14;
  };

  const drawEmptyNote = (text: string) => {
    ensureSpace(26);
    doc.setFillColor(...ROW_ALT);
    doc.setDrawColor(...BORDER_LIGHT);
    doc.roundedRect(marginX, cursorY, contentWidth, 22, 3, 3, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED_TEXT);
    doc.text(text, marginX + 10, cursorY + 14);
    cursorY += 32;
  };

  const advanceAfterTable = (gap = 16) => {
    cursorY = (doc.lastAutoTable?.finalY ?? cursorY) + gap;
  };

  // =========================================================
  // SECTION 1 — HEADER & MODE STRIP
  // =========================================================
  doc.setFillColor(...FOREST_DARK);
  doc.rect(0, 0, pageWidth, 82, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(183, 228, 122);
  doc.text('EARTHPULSE AUTHORITY DASHBOARD', marginX, 27);

  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('Emergency Situation Report', marginX, 49);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(210, 224, 214);
  doc.text(
    `Region: ${data.regionName}   |   Generated: ${data.generatedTimestampDisplay}`,
    marginX,
    67
  );

  // Highly visible data-mode badge (top right)
  const isSimulated = data.dataMode === 'SIMULATED';
  const badgeW = 92;
  const badgeH = 22;
  const badgeX = pageWidth - marginX - badgeW;
  const badgeY = 20;
  doc.setFillColor(...(isSimulated ? AMBER_BG : GREEN_BG));
  doc.setDrawColor(...(isSimulated ? AMBER_BORDER : GREEN_BORDER));
  doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...(isSimulated ? AMBER_TEXT : GREEN_TEXT));
  doc.text(data.dataMode, badgeX + badgeW / 2, badgeY + 14.5, {
    align: 'center',
  });

  // Overall Threat Score box below header
  cursorY = 96;
  doc.setFillColor(...ROW_ALT);
  doc.setDrawColor(...BORDER_LIGHT);
  doc.roundedRect(marginX, cursorY, contentWidth, 38, 4, 4, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED_TEXT);
  doc.text('OVERALL THREAT SCORE', marginX + 12, cursorY + 14);

  doc.setFontSize(15);
  doc.setTextColor(...(data.overallThreatScore >= 70 ? RED_TEXT : AMBER_TEXT));
  doc.text(`${data.overallThreatScore}/100`, marginX + 12, cursorY + 30);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(`(${data.threatLevel})`, marginX + 78, cursorY + 29);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SLATE_TEXT);
  const modeNotice = isSimulated
    ? 'DATA MODE: SIMULATED — Demonstration estimates only. Do not use as real-world emergency authorization.'
    : 'DATA MODE: LIVE — Reflects active live telemetry snapshot at generation time.';
  doc.text(modeNotice, marginX + 165, cursorY + 23, {
    maxWidth: contentWidth - 175,
  });

  cursorY += 54;

  // =========================================================
  // SECTION 2 — BLOCKED ROUTES & SAFE DIVERSIONS
  // =========================================================
  drawSectionHeading('2', 'BLOCKED ROUTES & SAFE DIVERSIONS');
  if (data.blockedRoutes.length === 0) {
    drawEmptyNote('No blocked or at-risk routes reported.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Route Name',
          'Status',
          'Reason',
          'Safe Alternative',
          'Extra Travel Time',
          'Vehicle Restriction',
        ],
      ],
      body: data.blockedRoutes.map((r) => [
        r.routeName,
        r.status,
        r.reason,
        r.safeAlternative,
        r.extraTravelTime,
        r.vehicleRestriction,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_DARK,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        const rowStatus = data.blockedRoutes[hook.row.index]?.status;
        if (rowStatus === 'BLOCKED') {
          hook.cell.styles.fillColor = RED_BG;
          if (hook.column.index === 1) {
            hook.cell.styles.textColor = RED_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          }
        } else if (rowStatus === 'AT RISK') {
          hook.cell.styles.fillColor = AMBER_BG;
          if (hook.column.index === 1) {
            hook.cell.styles.textColor = AMBER_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          }
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable();
  }

  // =========================================================
  // SECTION 3 — ISOLATED / CUT-OFF SETTLEMENTS
  // =========================================================
  drawSectionHeading('3', 'ISOLATED / CUT-OFF SETTLEMENTS');
  if (data.affectedSettlements.length === 0) {
    drawEmptyNote('No isolated or access-affected settlements reported.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Village Name',
          'Estimated Population',
          'Access Status',
          'Communications Warning',
        ],
      ],
      body: data.affectedSettlements.map((s) => [
        s.villageName,
        s.estimatedPopulation,
        s.accessStatus,
        s.communicationsWarning,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_DARK,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: ROW_ALT },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        const row = data.affectedSettlements[hook.row.index];
        if (!row) return;
        if (hook.column.index === 2) {
          if (row.accessStatus === 'CUT OFF') {
            hook.cell.styles.fillColor = RED_BG;
            hook.cell.styles.textColor = RED_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          } else {
            hook.cell.styles.fillColor = AMBER_BG;
            hook.cell.styles.textColor = AMBER_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          }
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable();
  }

  // =========================================================
  // SECTION 4 — SHELTERS: CAPACITY & REMAINING STOCK
  // =========================================================
  drawSectionHeading('4', 'SHELTERS: CAPACITY & REMAINING STOCK');
  if (data.shelters.length === 0) {
    drawEmptyNote('No active shelters tracked.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Shelter Name',
          'Occupancy',
          'Drinking Water Remaining',
          'Food Packets Remaining',
          'Backup Power / Fuel Remaining',
        ],
      ],
      body: data.shelters.map((s) => [
        s.shelterName,
        s.occupancyText,
        s.drinkingWaterRemaining,
        s.foodPacketsRemaining,
        s.backupPowerRemaining,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_DARK,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        const row = data.shelters[hook.row.index];
        if (!row) return;
        if (row.isFull) {
          hook.cell.styles.fillColor = RED_BG;
          if (hook.column.index === 1) {
            hook.cell.styles.textColor = RED_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          }
        } else if (row.isLowStock) {
          hook.cell.styles.fillColor = AMBER_BG;
          if (hook.column.index >= 2) {
            hook.cell.styles.textColor = AMBER_TEXT;
          }
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable();
  }

  // =========================================================
  // SECTION 5 — HOSPITALS: MEDICAL & FUEL READINESS
  // =========================================================
  drawSectionHeading('5', 'HOSPITALS: MEDICAL & FUEL READINESS');
  if (data.hospitals.length === 0) {
    drawEmptyNote('No hospitals tracked.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Hospital Name',
          'Trauma Beds Free',
          'General Beds Free',
          'Ambulances Ready',
          'Oxygen Status',
          'Generator Fuel Remaining (Hours)',
          'Access Alert',
        ],
      ],
      body: data.hospitals.map((h) => [
        h.hospitalName,
        `${h.traumaBedsFree}`,
        `${h.generalBedsFree}`,
        `${h.ambulancesReady}`,
        h.oxygenStatus,
        h.generatorFuelHours,
        h.accessAlert,
      ]),
      styles: {
        fontSize: 7.5,
        cellPadding: 4.5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_DARK,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: ROW_ALT },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        const row = data.hospitals[hook.row.index];
        if (!row) return;
        if (hook.column.index === 1 && row.isLowTrauma) {
          hook.cell.styles.fillColor = RED_BG;
          hook.cell.styles.textColor = RED_TEXT;
          hook.cell.styles.fontStyle = 'bold';
        }
        if (hook.column.index === 4 && row.isLowOxygen) {
          hook.cell.styles.fillColor = AMBER_BG;
          hook.cell.styles.textColor = AMBER_TEXT;
          hook.cell.styles.fontStyle = 'bold';
        }
        if (hook.column.index === 6 && row.isAccessRestricted) {
          hook.cell.styles.fillColor = AMBER_BG;
          hook.cell.styles.textColor = AMBER_TEXT;
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable();
  }

  // =========================================================
  // SECTION 6 — CRITICAL OUTAGES & PENDING SAFETY VERIFICATIONS
  // =========================================================
  drawSectionHeading('6', 'CRITICAL OUTAGES & PENDING SAFETY VERIFICATIONS');

  drawSubheading('A. Critical Utility Outages');
  if (data.utilityOutages.length === 0) {
    drawEmptyNote('No critical utility outages reported.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Utility / Infrastructure Name',
          'Current Status',
          'Location',
          'Impact',
          'Assigned Response Agency',
        ],
      ],
      body: data.utilityOutages.map((u) => [
        u.utilityName,
        u.currentStatus,
        u.location,
        u.impact,
        u.assignedAgency,
      ]),
      styles: {
        fontSize: 7.8,
        cellPadding: 4.5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_MID,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        const st = data.utilityOutages[hook.row.index]?.currentStatus;
        if (hook.column.index === 1) {
          if (st === 'OFFLINE' || st === 'DOWN') {
            hook.cell.styles.fillColor = RED_BG;
            hook.cell.styles.textColor = RED_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          } else {
            hook.cell.styles.fillColor = AMBER_BG;
            hook.cell.styles.textColor = AMBER_TEXT;
            hook.cell.styles.fontStyle = 'bold';
          }
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable(12);
  }

  drawSubheading('B. Pending Safety Verifications');
  if (data.pendingSafetyVerifications.length === 0) {
    drawEmptyNote('No pending safety verifications.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Verification Name',
          'Related Location',
          'What Needs to Be Confirmed',
          'Current Status',
          'Responsible Department',
        ],
      ],
      body: data.pendingSafetyVerifications.map((v) => [
        v.name,
        v.location,
        v.requirement,
        v.status,
        v.responsibleDepartment,
      ]),
      styles: {
        fontSize: 7.8,
        cellPadding: 4.5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_MID,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (hook) => {
        if (hook.section !== 'body') return;
        if (hook.column.index === 3) {
          hook.cell.styles.fillColor = AMBER_BG;
          hook.cell.styles.textColor = AMBER_TEXT;
          hook.cell.styles.fontStyle = 'bold';
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable(4);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED_TEXT);
    doc.text(
      'Note: Simulated reporting records only — not real-world operational authorization.',
      marginX,
      cursorY + 6
    );
    cursorY += 18;
  }

  // =========================================================
  // SECTION 7 — ACTIVE DISPATCHES (EN ROUTE ONLY)
  // =========================================================
  drawSectionHeading('7', 'ACTIVE DISPATCHES');
  if (data.activeDispatches.length === 0) {
    drawEmptyNote('No active en-route dispatches.');
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [
        [
          'Unit Name',
          'Assigned Department',
          'Destination',
          'Estimated Arrival Time',
          'Dispatch Status',
        ],
      ],
      body: data.activeDispatches.map((d) => [
        d.unitName,
        d.assignedDepartment,
        d.destination,
        d.eta,
        d.status,
      ]),
      styles: {
        fontSize: 8,
        cellPadding: 5,
        textColor: SLATE_TEXT,
        lineColor: BORDER_LIGHT,
        lineWidth: 0.5,
        valign: 'top',
      },
      headStyles: {
        fillColor: FOREST_DARK,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: ROW_ALT },
      didParseCell: (hook) => {
        if (hook.section === 'body' && hook.column.index === 4) {
          hook.cell.styles.fillColor = GREEN_BG;
          hook.cell.styles.textColor = GREEN_TEXT;
          hook.cell.styles.fontStyle = 'bold';
        }
      },
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
    });
    advanceAfterTable();
  }

  // Page numbers & footer timestamp on every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER_LIGHT);
    doc.line(marginX, pageHeight - 30, pageWidth - marginX, pageHeight - 30);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED_TEXT);
    doc.text(
      `EarthPulse Emergency Situation Report · ${data.dataMode} · Generated ${data.generatedTimestampDisplay}`,
      marginX,
      pageHeight - 18
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - marginX, pageHeight - 18, {
      align: 'right',
    });
  }

  return doc;
}

export function downloadEmergencyReportPdf(data: EmergencyReportData): void {
  const doc = createEmergencyReportPdf(data);
  doc.save(data.filename);
}
