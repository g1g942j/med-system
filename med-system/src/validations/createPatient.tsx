import { z } from "zod";

export const createPatientSchema = z.object({
  name: z.string().min(1, "Имя обязательно"),
  gender: z
    .string()
    .min(1, "Пол обязателен")
    .regex(/^(Male|Female)$/, "Неверный пол"),
  birthday: z
    .date({
      error: (issue) => {
        if (
          issue.input === null ||
          issue.input === undefined ||
          issue.input === ""
        ) {
          return { message: "Дата рождения обязательна" };
        } else {
          return { message: "Неверный формат даты рождения" };
        }
      },
    })
    .refine(
      (date) => date <= new Date(),
      "Дата рождения не может быть в будущем",
    ),
});

export type CreatePatientFormData = z.infer<typeof createPatientSchema>;
