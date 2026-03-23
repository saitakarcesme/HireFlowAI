const sentencePattern = /[^.!?]+(?:[.!?]+|$)/g;
const greetingPattern = /^(dear\s+[^.!?\n]{0,80}[,:]?|hello\s+[^.!?\n]{0,80}[,:]?|hi\s+[^.!?\n]{0,80}[,:]?)/i;
const closingSentencePattern =
  /\b(thank you|i look forward|i would welcome|i appreciate|please feel free|i am eager to|i would be glad to)\b/i;
const openingSentencePattern =
  /\b(i am writing|i'm writing|i am excited|i'm excited|i am applying|i'm applying|keen interest|interest in)\b/i;
const signOffPattern =
  /^(sincerely|best regards|kind regards|warm regards|regards|respectfully|yours truly)[,]?$/i;

function normalizeText(value: string) {
  return value
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function splitSentences(value: string) {
  return value.match(sentencePattern)?.map((sentence) => sentence.trim()).filter(Boolean) ?? [];
}

function chunkSentences(sentences: string[], chunkSize: number) {
  const chunks: string[] = [];

  for (let index = 0; index < sentences.length; index += chunkSize) {
    const chunk = sentences.slice(index, index + chunkSize).join(" ").trim();

    if (chunk) {
      chunks.push(chunk);
    }
  }

  return chunks;
}

function paragraphizeSingleBlock(block: string) {
  let workingBlock = block.trim();
  const paragraphs: string[] = [];

  const greetingMatch = workingBlock.match(greetingPattern);

  if (greetingMatch) {
    paragraphs.push(greetingMatch[0].trim());
    workingBlock = workingBlock.slice(greetingMatch[0].length).trim();
  }

  const sentences = splitSentences(workingBlock);

  if (sentences.length === 0) {
    return paragraphs.length > 0 ? paragraphs : [block.trim()];
  }

  if (sentences.length <= 2) {
    paragraphs.push(sentences.join(" "));
    return paragraphs;
  }

  const closingIndex = sentences.findIndex(
    (sentence, index) => index > 0 && closingSentencePattern.test(sentence)
  );

  const openingSize =
    sentences.length > 4 && openingSentencePattern.test(sentences[0]) ? 1 : 2;
  const openingParagraph = sentences.slice(0, openingSize).join(" ").trim();

  if (openingParagraph) {
    paragraphs.push(openingParagraph);
  }

  const bodySentences = sentences.slice(
    openingSize,
    closingIndex === -1 ? sentences.length : closingIndex
  );
  const middleChunkSize = bodySentences.length > 3 ? 2 : Math.max(bodySentences.length, 1);

  paragraphs.push(...chunkSentences(bodySentences, middleChunkSize));

  if (closingIndex !== -1) {
    const closingParagraph = sentences.slice(closingIndex).join(" ").trim();

    if (closingParagraph) {
      paragraphs.push(closingParagraph);
    }
  } else if (sentences.length > openingSize + 2) {
    const trailingParagraph = sentences.slice(-2).join(" ").trim();

    if (
      trailingParagraph &&
      paragraphs[paragraphs.length - 1] !== trailingParagraph &&
      closingSentencePattern.test(trailingParagraph)
    ) {
      paragraphs.push(trailingParagraph);
    }
  }

  return paragraphs.filter(Boolean);
}

export function splitReadableParagraphs(value: string) {
  const normalized = normalizeText(value);

  if (!normalized) {
    return [];
  }

  return normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function splitCoverLetterParagraphs(value: string) {
  const normalized = normalizeText(value);

  if (!normalized) {
    return [];
  }

  const explicitParagraphs = normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const hasStructuredParagraphs = explicitParagraphs.length > 1;

  if (hasStructuredParagraphs) {
    return explicitParagraphs.flatMap((paragraph) => {
      if (signOffPattern.test(paragraph) || paragraph.length < 260) {
        return [paragraph];
      }

      return paragraphizeSingleBlock(paragraph);
    });
  }

  return paragraphizeSingleBlock(normalized);
}
