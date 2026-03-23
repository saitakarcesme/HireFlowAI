const MAX_PDF_SIZE_BYTES = 8 * 1024 * 1024;

type TextItem = {
  str?: string;
};

export function validatePdfFile(file: File) {
  if (file.type !== "application/pdf") {
    throw new Error("Please upload a PDF file.");
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new Error("Please upload a PDF smaller than 8 MB.");
  }
}

export async function extractTextFromPdf(file: File) {
  validatePdfFile(file);

  const pdfjs = await import("pdfjs-dist/webpack.mjs");
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });
  const pdf = await loadingTask.promise;
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    const text = textContent.items
      .map((item) => (item as TextItem).str ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (text) {
      pages.push(text);
    }
  }

  await pdf.destroy();

  if (pages.length === 0) {
    throw new Error("No readable text was found in that PDF.");
  }

  return pages.join("\n\n");
}

export async function loadPdfFileFromUrl(url: string, fileName: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to load the sample PDF.");
  }

  const blob = await response.blob();
  return new File([blob], fileName, { type: "application/pdf" });
}
