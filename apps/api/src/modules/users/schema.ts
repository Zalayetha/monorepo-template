import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  emailVerified: z.boolean(),
  createdAt: z.iso.datetime(),
});

export const userListSchema = z.array(userSchema);

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").optional(),
    email: z.email("Valid email is required").optional(),
  })
  .refine((data) => data.name !== undefined || data.email !== undefined, {
    message: "At least one field (name or email) must be provided",
  });

export const userIdParamSchema = z.object({
  id: z.string().min(1),
});

export const deleteUserResponseSchema = z.object({
  deleted: z.literal(true),
  id: z.string(),
});

export const errorSchema = z.object({
  error: z.string(),
});
