'use server';
/**
 * @fileOverview A document summarization AI flow.
 *
 * - summarizeDocument - A function that handles the document summarization process.
 * - SummarizeDocumentInput - The input type for the summarizeDocument function.
 * - SummarizeDocumentOutput - The return type for the summarizeDocument function.
 */

import { ai } from '@/ai/genkit';
import {z} from 'zod';

// Define input and output schemas
const SummarizeDocumentInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document to be summarized, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  wordCount: z.number().optional().describe('The desired word count for the summary.'),
});
export type SummarizeDocumentInput = z.infer<typeof SummarizeDocumentInputSchema>;

const SummarizeDocumentOutputSchema = z.object({
  facts: z.string().describe('A detailed and comprehensive breakdown of all relevant facts of the case, including the parties involved, the sequence of events, and key evidence presented.'),
  issues: z.string().describe('A clear and concise list of the legal questions and issues that the court is being asked to resolve.'),
  law: z.string().describe('A thorough explanation of the applicable laws, statutes, precedents, and legal principles that are relevant to the case.'),
  analysis: z.string().describe('A detailed analysis and reasoning of how the court applies the law to the facts. This should be the most extensive section, explaining the court\'s thought process.'),
  conclusion: z.string().describe('The final decision, holding, or outcome of the court, stated clearly and without ambiguity.'),
});
export type SummarizeDocumentOutput = z.infer<typeof SummarizeDocumentOutputSchema>;

// Exported wrapper function
export async function summarizeDocument(input: SummarizeDocumentInput): Promise<SummarizeDocumentOutput> {
  return summarizeDocumentFlow(input);
}

// Prompt to summarize the document
const summarizeDocumentPrompt = ai.definePrompt({
  name: 'summarizeDocumentPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: {
    schema: SummarizeDocumentInputSchema,
  },
  output: {
    schema: SummarizeDocumentOutputSchema,
  },
  prompt: `You are an expert legal assistant. Your task is to analyze the provided legal document and generate a highly detailed and structured summary.
{{#if wordCount}}
Please ensure the entire summary is approximately {{wordCount}} words.
{{/if}}

Based *only* on the document provided, structure your response with the following sections. Be as comprehensive and thorough as possible for each one:

- Facts: Provide a detailed and comprehensive breakdown of all relevant facts of the case, including the parties involved, the sequence of events, and key evidence presented.
- Issues: Clearly and concisely list the legal questions and issues that the court is being asked to resolve.
- Law: Thoroughly explain the applicable laws, statutes, precedents, and legal principles that are relevant to the case.
- Analysis: Provide a detailed analysis and reasoning of how the court applies the law to the facts. This should be the most extensive section, explaining the court's thought process step by step.
- Conclusion: State the final decision, holding, or outcome of the court clearly and without ambiguity.

Document:
{{media url=documentDataUri}}
`,
});

// Main Genkit flow
const summarizeDocumentFlow = ai.defineFlow(
  {
    name: 'summarizeDocumentFlow',
    inputSchema: SummarizeDocumentInputSchema,
    outputSchema: SummarizeDocumentOutputSchema,
  },
  async (input) => {
    // 1. Generate Summary from the document
    const {output} = await summarizeDocumentPrompt(input);
    if (!output) {
      throw new Error('Failed to generate a summary for the document.');
    }
    return output;
  }
);
