import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  emailVerified: z.boolean(),
  createdAt: z.string().datetime(),
});

export const userListSchema = z.array(userSchema);

export const unauthorizedErrorSchema = z.object({
  error: z.string(),
});
