import { z } from "zod";

export const consultationSchema = z.object({
  specialityId: z.string().min(1, "Специальность обязательна"),
  comment: z.object({
    content: z
      .string()
      .min(1, "Комментарий обязателен")
      .max(5000, "Комментарий не может быть длиннее 5000 символов"),
  }),
});

export type Consultation = z.infer<typeof consultationSchema>;
