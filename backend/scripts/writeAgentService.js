// scripts/writeAgentService.js — run once to regenerate agentService.js
'use strict';
const fs   = require('fs');
const path = require('path');

const out = `/**
 * src/application/agentService.js
 *
 * Factory function — creates the AgentService with injected dependencies.
 * The service has NO knowledge of which repository is active.
 *
 * Responsibilities:
 *   CRUD operations, cascade-delete, AI Prompt Generation.
 */

'use strict';

const AppError = require('../domain/errors/AppError');

const createAgentService = ({ agentRepository, conversationRepository, openAIService }) => {

  const listAgents  = () => agentRepository.findAll();

  const getAgent = async (id) => {
    const agent = await agentRepository.findById(id);
    if (!agent) throw new AppError('Agent not found', 404);
    return agent;
  };

  const createAgent = (data) => agentRepository.create(data);

  const updateAgent = async (id, data) => {
    const agent = await agentRepository.update(id, data);
    if (!agent) throw new AppError('Agent not found', 404);
    return agent;
  };

  const deleteAgent = async (id) => {
    const agent = await agentRepository.remove(id);
    if (!agent) throw new AppError('Agent not found', 404);
    await conversationRepository.deleteByAgentId(id);
  };

  /**
   * Generate a structured system prompt from a plain-English business requirement.
   *
   * Calls OpenAI acting as a prompt engineer and returns:
   *   systemPrompt, role, capabilities, limitations, suggestedTemperature
   *
   * @param {{ name: string, description: string, businessRequirement: string }} params
   * @returns {Promise<GeneratedPrompt>}
   */
  const generatePrompt = async ({ name, description, businessRequirement }) => {
    if (!openAIService) {
      throw new AppError('OpenAI service is not configured', 400);
    }

    const META_SYSTEM = [
      'You are an expert AI prompt engineer with deep experience creating',
      'production-quality system prompts for LLM-powered agents.',
      '',
      'Given an agent name, description, and business requirement, return a',
      'single valid JSON object with EXACTLY these fields (no markdown, no code',
      'blocks, no extra text):',
      '',
      '{',
      '  "systemPrompt":         "A detailed 150-350 word prompt beginning with You are...",',
      '  "role":                 "Short one-line job title",',
      '  "capabilities":         ["3-5 specific things the agent CAN do"],',
      '  "limitations":          ["2-3 things the agent should NOT do"],',
      '  "suggestedTemperature": 0.7',
      '}',
      '',
      'Guidelines for systemPrompt:',
      '- Open with "You are [role]."',
      '- Define communication style (tone, formality).',
      '- List explicit behaviours (always, never, prefer).',
      '- Specify escalation behaviour when uncertain.',
      '- Be specific — avoid vague instructions.',
      '',
      'Return ONLY the raw JSON object. Nothing else.',
    ].join('\\n');

    const messages = [
      { role: 'system', content: META_SYSTEM },
      {
        role: 'user',
        content: [
          'Agent Name: '     + name,
          'Description: '    + (description || 'Not provided'),
          'Business Requirement:',
          businessRequirement,
        ].join('\\n'),
      },
    ];

    const { content } = await openAIService.complete(messages, {
      model:       'gpt-4o',
      temperature: 0.4,
      max_tokens:  1200,
    });

    // Parse JSON — strip any accidental markdown fences
    let result;
    try {
      const clean = content.trim()
        .replace(/^\`\`\`json\\s*/i, '')
        .replace(/\`\`\`\\s*$/, '');
      result = JSON.parse(clean);
    } catch (_) {
      const match = content.match(/\\{[\\s\\S]*\\}/);
      if (match) {
        try { result = JSON.parse(match[0]); } catch (_2) { result = null; }
      }
    }

    if (!result) {
      throw new AppError(
        'AI returned an unstructured response. Please try again.',
        502
      );
    }

    return {
      systemPrompt:         String(result.systemPrompt || ''),
      role:                 String(result.role         || ''),
      capabilities:         Array.isArray(result.capabilities) ? result.capabilities : [],
      limitations:          Array.isArray(result.limitations)  ? result.limitations  : [],
      suggestedTemperature: typeof result.suggestedTemperature === 'number'
                              ? Math.min(2, Math.max(0, result.suggestedTemperature))
                              : 0.7,
    };
  };

  return {
    listAgents, getAgent, createAgent, updateAgent, deleteAgent, generatePrompt,
  };
};

module.exports = { createAgentService };
`;

fs.writeFileSync(
  path.join(__dirname, '../src/application/agentService.js'),
  out,
  'utf8'
);
console.log('agentService.js written successfully.');
