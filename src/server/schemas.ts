import { z } from 'zod';

const TOPIC_IDS = [
  'values',
  'difficult_moment',
  'support_rhythm',
  'disagreement',
  'growth_drain',
  'connection_intent',
  'semester_goal',
] as const;

const DIMS = ['EI', 'SN', 'TF', 'JP'] as const;

const mbtiDimensionResultSchema = z.object({
  pole: z.enum(['E', 'I', 'S', 'N', 'T', 'F', 'J', 'P', 'X']),
  lean: z.number().min(-1).max(1),
  clarity: z.enum(['Slight', 'Moderate', 'Clear']),
  userDisputed: z.boolean(),
});

const mbtiProfileSchema = z.object({
  mode: z.enum(['quick', 'full']),
  dims: z.object({
    EI: mbtiDimensionResultSchema,
    SN: mbtiDimensionResultSchema,
    TF: mbtiDimensionResultSchema,
    JP: mbtiDimensionResultSchema,
  }),
  disputed: z.array(z.enum(DIMS)).max(4),
  contextNotes: z
    .array(
      z.object({
        questionId: z.string().max(40),
        prompt: z.string().max(350),
        note: z.string().max(450),
      })
    )
    .max(40),
  softLetters: z.string().max(8),
});

export const guideRequestSchema = z.object({
  conversation: z
    .array(
      z.object({
        sender: z.enum(['guide', 'user', 'stance']),
        text: z.string().max(1800),
        topic: z.string().max(64).optional(),
      })
    )
    .max(40)
    .default([]),
  latestUserText: z.string().max(1800),
  mbtiResult: mbtiProfileSchema.nullable().optional().default(null),
  uncoveredTopics: z.array(z.enum(TOPIC_IDS)).max(7).default([]),
  currentTopic: z.enum(TOPIC_IDS),
  crossCheckedDims: z.array(z.enum(DIMS)).max(4).optional(),
  resolvingCrossCheckDim: z.enum(DIMS).nullable().optional(),
});

export const chatRequestSchema = z.object({
  candidateProfile: z.object({
    id: z.string().min(1).max(64),
    displayName: z.string().min(1).max(100),
    program: z.string().max(160),
    year: z.string().max(60),
    interests: z.array(z.string().max(260)).max(12),
    goals: z.array(z.string().max(260)).max(12),
    values: z.array(z.string().max(260)).max(12),
    communicationStyle: z.string().max(500),
    copingStyle: z.string().max(500),
    conflictStyle: z.string().max(500),
    strengths: z.array(z.string().max(260)).max(12),
    growthAreas: z.array(z.string().max(260)).max(12),
    lifeStory: z.string().max(800),
    availabilityWindows: z.array(z.string().max(120)).max(12),
  }),
  conversationHistory: z
    .array(
      z.object({
        sender: z.enum(['user', 'persona']),
        text: z.string().max(1200),
      })
    )
    .max(30)
    .default([]),
  userMessage: z.string().trim().min(1).max(1200),
});
