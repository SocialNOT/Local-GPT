'use server';
/**
 * @fileOverview This file implements a Genkit flow that enables the AI to intelligently identify
 * when external information (like local files or web data) is needed, automatically use
 * the appropriate tools to fetch that information, and then synthesize it into a comprehensive response.
 *
 * - smartToolExecution - A function that orchestrates tool-based information retrieval and synthesis.
 * - SmartToolExecutionInput - The input type for the smartToolExecution function.
 * - SmartToolExecutionOutput - The return type for the smartToolExecution function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartToolExecutionInputSchema = z
  .string()
  .describe('The user prompt requesting information that might require external tools.');
export type SmartToolExecutionInput = z.infer<typeof SmartToolExecutionInputSchema>;

const SmartToolExecutionOutputSchema = z
  .string()
  .describe('The comprehensive, synthesized response from the AI, potentially incorporating tool outputs.');
export type SmartToolExecutionOutput = z.infer<typeof SmartToolExecutionOutputSchema>;

// Simulate a tool to read local file content
const readLocalFileTool = ai.defineTool(
  {
    name: 'readLocalFile',
    description: 'Reads the content of a local file by its name. Useful for getting information from user-specific documents or logs.',
    inputSchema: z.object({
      fileName: z.string().describe('The name of the local file to read (e.g., "my-logs.txt", "report.pdf").'),
    }),
    outputSchema: z.string(),
  },
  async input => {
    // In a real application, this would interact with a backend service to access local files.
    // For this prototype, we return simulated content.
    return `Simulated content from file '${input.fileName}': This file contains various system logs and user preferences.`;
  }
);

// Simulate a tool to search the web
const searchWebTool = ai.defineTool(
  {
    name: 'searchWeb',
    description: 'Searches the internet for up-to-date information on a given query. Useful for current events, definitions, or general knowledge.',
    inputSchema: z.object({
      query: z
        .string()
        .describe('The search query (e.g., "current weather in London", "latest AI news").'),
    }),
    outputSchema: z.string(),
  },
  async input => {
    // In a real application, this would integrate with a web search API.
    // For this prototype, we return simulated search results.
    return `Simulated web search result for '${input.query}': The internet indicates that '${input.query}' is a highly relevant topic, with recent developments focusing on its impact on global trends.`;
  }
);

const smartToolExecutionPrompt = ai.definePrompt({
  name: 'smartToolExecutionPrompt',
  tools: [readLocalFileTool, searchWebTool],
  input: {schema: SmartToolExecutionInputSchema},
  output: {schema: SmartToolExecutionOutputSchema},
  prompt: `You are a sophisticated AI assistant designed to provide comprehensive answers by leveraging external tools when necessary.

Instructions:
1. Analyze the user's prompt carefully.
2. If the prompt explicitly or implicitly requests information that could be found in a local file (e.g., logs, documents), use the 'readLocalFile' tool.
3. If the prompt requires up-to-date information from the web (e.g., news, weather, or current events), use the 'searchWeb' tool.
4. Once you have retrieved the necessary information, synthesize it into a clear, detailed, and professional response for the user.
5. If no external tools are needed, answer the prompt using your general knowledge.

User Prompt: {{{this}}}`,
});

const smartToolExecutionFlow = ai.defineFlow(
  {
    name: 'smartToolExecutionFlow',
    inputSchema: SmartToolExecutionInputSchema,
    outputSchema: SmartToolExecutionOutputSchema,
  },
  async input => {
    const {output} = await smartToolExecutionPrompt(input);
    return output!;
  }
);

export async function smartToolExecution(input: SmartToolExecutionInput): Promise<SmartToolExecutionOutput> {
  return smartToolExecutionFlow(input);
}
