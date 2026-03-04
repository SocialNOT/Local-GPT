'use server';
/**
 * @fileOverview A Genkit flow for intelligently summarizing older parts of a conversation
 * to fit within an LLM's context window.
 *
 * - contextAwareChat - A function that initiates the conversation summarization process.
 * - ContextAwareChatInput - The input type for the contextAwareChat function.
 * - ContextAwareChatOutput - The return type for the contextAwareChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const ContextAwareChatInputSchema = z.object({
  conversationHistory: z.array(
    z.object({
      role: z.enum(['user', 'model']).describe('The role of the message sender (user or model).'),
      content: z.string().describe('The content of the message.'),
    })
  ).describe('The full conversation history to potentially summarize.'),
});
export type ContextAwareChatInput = z.infer<typeof ContextAwareChatInputSchema>;

// Output Schema
const ContextAwareChatOutputSchema = z.object({
  summarizedConversation: z.string().describe('A concise summary of the conversation history, retaining key information.'),
});
export type ContextAwareChatOutput = z.infer<typeof ContextAwareChatOutputSchema>;

/**
 * Summarizes the provided conversation history to condense older parts of the conversation
 * for better context management within an LLM's context window.
 * @param input The input containing the conversation history.
 * @returns A promise that resolves to the summarized conversation.
 */
export async function contextAwareChat(input: ContextAwareChatInput): Promise<ContextAwareChatOutput> {
  return contextAwareChatFlow(input);
}

// Define the prompt for summarization
const summarizeConversationPrompt = ai.definePrompt({
  name: 'summarizeConversationPrompt',
  input: { schema: ContextAwareChatInputSchema },
  output: { schema: ContextAwareChatOutputSchema },
  prompt: `You are an AI assistant designed to summarize conversations. Your task is to condense the following chat history into a concise summary. The summary should retain all essential information, key decisions, and important questions asked, so that it can be used to provide context for future interactions. The summary should be a coherent paragraph or a few bullet points, not a re-telling of the entire conversation. Do not add any new information or conversational filler.

Conversation History:
{{#each conversationHistory}}
{{this.role}}: {{this.content}}
{{/each}}`,
});

// Define the Genkit flow
const contextAwareChatFlow = ai.defineFlow(
  {
    name: 'contextAwareChatFlow',
    inputSchema: ContextAwareChatInputSchema,
    outputSchema: ContextAwareChatOutputSchema,
  },
  async (input) => {
    const { output } = await summarizeConversationPrompt(input);
    if (!output) {
      throw new Error('Failed to generate conversation summary.');
    }
    return output;
  }
);
