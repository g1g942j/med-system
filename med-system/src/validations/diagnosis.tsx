import { z } from "zod";

export const diagnosisSchema = z.object({
  icdDiagnosisId: z.string().min(1, "Диагноз обязателен"),
  description: z
    .string()
    .max(5000, "Описание диагноза не может быть длиннее 5000 символов"),
  type: z
    .string()
    .min(1, "Тип диагноза обязателен")
    .regex(
      /^(Main|Concomitant|Complication)$/,
      "Тип диагноза должен быть Main, Concomitant или Complication",
    ),
});

export type Diagnosis = z.infer<typeof diagnosisSchema>;
