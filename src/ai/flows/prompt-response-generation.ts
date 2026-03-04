'use server';
/**
 * @fileOverview A Genkit flow for generating a response to a natural language prompt.
 *
 * - promptResponseGeneration - A function that handles the generation of a response from a given prompt.
 * - PromptResponseGenerationInput - The input type for the promptResponseGeneration function.
 * - PromptResponseGenerationOutput - The return type for the promptResponseGeneration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PromptResponseGenerationInputSchema = z.object({
  prompt: z.string().describe('The natural language prompt provided by the user.'),
});
export type PromptResponseGenerationInput = z.infer<typeof PromptResponseGenerationInputSchema>;

const PromptResponseGenerationOutputSchema = z.object({
  response: z.string().describe('The AI-generated response to the user\'s prompt.'),
});
export type PromptResponseGenerationOutput = z.infer<typeof PromptResponseGenerationOutputSchema>;

export async function promptResponseGeneration(
  input: PromptResponseGenerationInput
): Promise<PromptResponseGenerationOutput> {
  return promptResponseGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'promptResponseGenerationPrompt',
  input: {schema: PromptResponseGenerationInputSchema},
  output: {schema: PromptResponseGenerationOutputSchema},
  prompt: '{{prompt}}',
});

const promptResponseGenerationFlow = ai.defineFlow(
  {
    name: 'promptResponseGenerationFlow',
    inputSchema: PromptResponseGenerationInputSchema,
    outputSchema: PromptResponseGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
