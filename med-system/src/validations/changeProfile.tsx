import { z } from "zod";

export const changeProfileSchema = z.object({
  email: z.string().min(1, "Email обязателен").email("Неверный формат email"),
  name: z.string().min(1, "Имя обязательно"),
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
  gender: z
    .string()
    .min(1, "Пол обязателен")
    .regex(/^(Male|Female)$/, "Неверный пол"),
  phone: z
    .string()
    .min(1, "Телефон обязателен")
    .regex(/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/, "Неверный формат телефона"),
});

export type ChangeProfileFormData = z.infer<typeof changeProfileSchema>;
