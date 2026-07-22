import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GearCombinationResult, GearItem } from '../types';

export function exportResultsToExcel(results: GearCombinationResult[], filename = 'Sondh_GearMaster_Results.xlsx') {
  const data = results.map((r) => ({
    Rank: r.rank,
    'Gear A': r.gearA,
    'Gear B': r.gearB,
    'Gear C': r.gearC || '-',
    'Gear D': r.gearD || '-',
    'Calculated Value': r.calculatedValue.toFixed(8),
    'Target Value': r.targetValue.toFixed(8),
    'Error %': r.errorPercentage.toFixed(6) + '%',
    'Exact Match': r.isExactMatch ? 'YES' : 'NO',
    Machine: r.machineName,
    Inventory: r.inventoryUsedName,
    Date: new Date(r.timestamp).toLocaleString(),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Gear Results');

  XLSX.writeFile(workbook, filename);
}

export function exportResultsToCSV(results: GearCombinationResult[], filename = 'Sondh_GearMaster_Results.csv') {
  const headers = ['Rank', 'Gear A', 'Gear B', 'Gear C', 'Gear D', 'Calculated Value', 'Target Value', 'Error %', 'Exact Match', 'Machine', 'Inventory'];
  const rows = results.map((r) => [
    r.rank,
    r.gearA,
    r.gearB,
    r.gearC || '',
    r.gearD || '',
    r.calculatedValue,
    r.targetValue,
    r.errorPercentage.toFixed(6),
    r.isExactMatch ? 'YES' : 'NO',
    `"${r.machineName}"`,
    `"${r.inventoryUsedName}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportInventoryToExcel(gears: GearItem[], inventoryName: string) {
  const data = gears.map((g) => ({
    Teeth: g.teeth,
    Quantity: g.quantity,
    Available: g.available,
    Status: g.disabled ? 'Disabled' : 'Active',
    Condition: g.condition,
    'Storage Location': g.storageLocation,
    Notes: g.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Gears');

  XLSX.writeFile(workbook, `${inventoryName.replace(/\s+/g, '_')}_Inventory.xlsx`);
}

export function generateEngineeringPDFReport(
  results: GearCombinationResult[],
  selectedResult: GearCombinationResult | null,
  calcTitle = 'Gear Hobbing Calculation Report',
  notes = ''
) {
  const doc = new jsPDF();
  const topResult = selectedResult || results[0];

  // Header Banner - Sondh Engineering Works
  doc.setFillColor(11, 16, 32); // #0B1020
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(59, 130, 246); // Blue
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('SONDH ENGINEERING WORKS', 14, 16);

  doc.setTextColor(148, 163, 184); // Light text
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Sondh GearMaster Pro — Precision Gear Hobbing Software', 14, 25);
  doc.text(`Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 140, 25);

  // Divider line
  doc.setDrawColor(6, 182, 212);
  doc.setLineWidth(1);
  doc.line(14, 38, 196, 38);

  // Section 1: Calculation Overview
  doc.setTextColor(17, 24, 39);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(calcTitle, 14, 48);

  if (topResult) {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    doc.text(`Machine Profile: ${topResult.machineName}`, 14, 56);
    doc.text(`Inventory Used: ${topResult.inventoryUsedName}`, 14, 62);
    doc.text(`Formula / Target: ${topResult.formulaUsed}`, 14, 68);
    doc.text(`Target Value: ${topResult.targetValue.toFixed(8)}`, 120, 56);
    doc.text(`Calculated Ratio: ${topResult.calculatedValue.toFixed(8)}`, 120, 62);
    doc.text(`Abs Error: ${topResult.errorAbsolute.toExponential(4)} (${topResult.errorPercentage.toFixed(6)}%)`, 120, 68);

    // Highlight Selected Combination Box
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, 74, 182, 28, 3, 3, 'F');
    doc.setDrawColor(59, 130, 246);
    doc.rect(14, 74, 182, 28);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('RECOMMENDED GEAR COMBINATION', 20, 82);

    doc.setFontSize(14);
    const comboText = topResult.gearC
      ? `Gear A = ${topResult.gearA}T  |  Gear B = ${topResult.gearB}T  |  Gear C = ${topResult.gearC}T  |  Gear D = ${topResult.gearD}T`
      : `Gear A = ${topResult.gearA}T  |  Gear B = ${topResult.gearB}T`;

    doc.setTextColor(37, 99, 235);
    doc.text(comboText, 20, 94);
  }

  if (notes) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Operator Notes: ${notes}`, 14, 108);
  }

  // Table of Top Results
  const tableData = results.slice(0, 20).map((r) => [
    r.rank,
    `${r.gearA}T`,
    `${r.gearB}T`,
    r.gearC ? `${r.gearC}T` : '-',
    r.gearD ? `${r.gearD}T` : '-',
    r.calculatedValue.toFixed(8),
    r.errorPercentage.toFixed(5) + '%',
    r.isExactMatch ? 'EXACT' : 'APPROX',
  ]);

  autoTable(doc, {
    startY: notes ? 114 : 108,
    head: [['Rank', 'Gear A', 'Gear B', 'Gear C', 'Gear D', 'Calculated', 'Error %', 'Match']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [17, 24, 39], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    styles: { fontSize: 9, cellPadding: 3 },
  });

  // Footer Signature & Approval block
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  if (finalY < 270) {
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Prepared By: __________________________', 14, finalY);
    doc.text('Approved By: __________________________', 120, finalY);
  }

  doc.save(`${calcTitle.replace(/\s+/g, '_')}_Report.pdf`);
}
