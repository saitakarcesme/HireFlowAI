import { splitCoverLetterParagraphs } from "@/lib/text-formatting";

function normalizeForPdf(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, "-");
}

export async function downloadCoverLetterPdf(coverLetter: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    unit: "pt",
    format: "letter",
  });

  const margin = 54;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  const footerY = pageHeight - 26;
  const paragraphs = splitCoverLetterParagraphs(normalizeForPdf(coverLetter));

  let y = 64;
  doc.setFont("times", "italic");
  doc.setFontSize(12);
  doc.setTextColor(98, 85, 132);
  doc.text("HireFlowAI", margin, y);

  y += 30;
  doc.setFont("times", "bold");
  doc.setFontSize(20);
  doc.setTextColor(28, 24, 31);
  doc.text("Cover Letter Draft", margin, y);

  y += 24;
  doc.setDrawColor(184, 172, 213);
  doc.line(margin, y, pageWidth - margin, y);
  y += 26;

  doc.setFont("times", "normal");
  doc.setFontSize(12);
  doc.setTextColor(48, 41, 52);

  for (const [index, paragraph] of paragraphs.entries()) {
    const lines = doc.splitTextToSize(paragraph, contentWidth);
    const paragraphHeight = lines.length * 16;
    const spacingAfter = index === 0 ? 18 : 16;

    if (y + paragraphHeight > pageHeight - margin - 26) {
      doc.addPage();
      y = 64;
      doc.setFont("times", "normal");
      doc.setFontSize(12);
      doc.setTextColor(48, 41, 52);
    }

    doc.text(lines, margin, y, {
      maxWidth: contentWidth,
      lineHeightFactor: 1.5,
    });

    y += paragraphHeight + spacingAfter;
  }

  const pageCount = doc.getNumberOfPages();

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    doc.setPage(pageNumber);
    doc.setDrawColor(220, 214, 230);
    doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
    doc.setFont("times", "italic");
    doc.setFontSize(9);
    doc.setTextColor(116, 103, 136);
    doc.text("HireFlowAI", margin, footerY);
    doc.text("Made by ISA", pageWidth - margin, footerY, {
      align: "right",
    });
  }

  doc.save("hireflowai-cover-letter.pdf");
}
