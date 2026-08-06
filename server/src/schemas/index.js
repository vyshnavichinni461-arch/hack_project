import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(2, 'Full name is required'),
  company: z.string().optional(),
  role: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const createJobSchema = z.object({
  title: z.string().min(2, 'Job title is required'),
  department: z.string().optional(),
  description: z.string().min(10, 'Job description must be at least 10 characters'),
  requirements: z.union([z.array(z.string()), z.string()]),
  location: z.string().optional(),
  experience_level: z.string().optional()
});

export const compareCandidatesSchema = z.object({
  job_id: z.string().uuid().or(z.string().min(1)),
  candidate_ids: z.array(z.string()).min(2, 'At least 2 candidates are required for comparison')
});
