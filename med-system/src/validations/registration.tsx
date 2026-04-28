import { z } from "zod";

export const registrationSchema = z.object({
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
  phone: z
    .string()
    .min(1, "Телефон обязателен")
    .regex(/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/, "Неверный формат телефона"),
  speciality: z
    .string()
    .uuid("Неверная специальность")
    .min(1, "Специальность обязательна"),
  email: z.string().min(1, "Email обязателен").email("Неверный формат email"),
  password: z
    .string()
    .min(1, "Пароль обязателен")
    .min(6, "Пароль должен быть не менее 6 символов"),
});

export type RegistrationFormData = z.infer<typeof registrationSchema>;
