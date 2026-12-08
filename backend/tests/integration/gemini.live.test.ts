import { describe, expect, it } from 'vitest';
import { generateCareerRoadmap, generateResumeAnalysis } from '../../src/lib/gemini';
import {
  resumeAnalysisResponseSchema,
  roadmapGenerationResponseSchema,
} from '../../src/schemas/ai-response.schema';

const apiKey = process.env.GEMINI_API_KEY ?? '';
const hasLiveKey = apiKey.length > 0 && !apiKey.startsWith('your_');

describe.skipIf(!hasLiveKey)('Gemini live integration', () => {
  it(
    'returns a schema-valid analysis for a real resume/job pair',
    async () => {
      const result = await generateResumeAnalysis({
        resumeText:
          'Junior full-stack developer with two years of experience building web apps using TypeScript, React, Node.js, Express and PostgreSQL. Containerized services with Docker and wrote automated tests with Jest.',
        jobTitle: 'Junior Full-Stack Developer',
        company: 'FinTech Innovators Inc.',
        jobDescriptionText:
          'We are hiring a Junior Full-Stack Developer proficient in Node.js, Express, PostgreSQL and React. Experience with Docker and automated testing is a plus.',
        experienceLevel: 'JUNIOR',
      });

      expect(resumeAnalysisResponseSchema.safeParse(result).success).toBe(true);
      expect(result.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
    },
    120000
  );

  it(
    'returns a schema-valid phased roadmap for real skill gaps',
    async () => {
      const result = await generateCareerRoadmap({
        targetRole: 'Junior Full-Stack Developer',
        timeframe: '3 Months',
        experienceLevel: 'JUNIOR',
        jobTitle: 'Junior Full-Stack Developer',
        summary: 'Strong React and TypeScript fundamentals with gaps in backend data modeling.',
        missingRequiredSkills: [
          {
            name: 'PostgreSQL',
            category: 'DATABASE',
            relevance: 'HIGH',
            contextualNote: 'Required for relational data modeling and queries.',
          },
        ],
        missingPreferredSkills: [
          {
            name: 'Docker',
            category: 'DEVOPS',
            relevance: 'MEDIUM',
          },
        ],
      });

      expect(roadmapGenerationResponseSchema.safeParse(result).success).toBe(true);
      expect(result.phases.length).toBeGreaterThan(0);
      expect(result.phases[0].tasks.length).toBeGreaterThan(0);
    },
    120000
  );
});
