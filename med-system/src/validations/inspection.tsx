import { z } from "zod";

import { consultationSchema } from "./consultation";
import { diagnosisSchema } from "./diagnosis";

export const createInspectionSchema = z
  .object({
    date: z
      .date({
        error: (issue) => {
          if (
            issue.input === null ||
            issue.input === undefined ||
            issue.input === ""
          ) {
            return { message: "Дата осмотра обязательна" };
          } else {
            return { message: "Неверный формат даты осмотра" };
          }
        },
      })
      .refine(
        (date) => date <= new Date(),
        "Дата осмотра не может быть в будущем",
      ),
    anamnesis: z
      .string()
      .min(1, "Анамнез обязателен")
      .max(5000, "Анамнез не может быть длиннее 5000 символов"),
    complaints: z
      .string()
      .min(1, "Жалобы обязательны")
      .max(5000, "Жалобы не могут быть длиннее 5000 символов"),
    treatment: z
      .string()
      .min(1, "Лечение обязательно")
      .max(5000, "Лечение не может быть длиннее 5000 символов"),
    conclusion: z
      .string()
      .min(1, "Заключение обязательно")
      .regex(
        /^(Disease|Recovery|Death)$/,
        "Заключение должно быть Disease, Recovery или Death",
      ),
    nextVisitDate: z.date().optional(),
    deathDate: z.date().optional(),
    previousInspectionId: z.string().optional(),
    diagnoses: z
      .array(diagnosisSchema)
      .min(1, "Должен быть выбран хотя бы один диагноз"),
    consultations: z.array(consultationSchema),
  })
  .superRefine((data, ctx) => {
    if (data.conclusion === "Disease") {
      if (data.nextVisitDate === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nextVisitDate"],
          message: "Дата следующего визита обязательна для случая заболевания",
        });
      } else if (data.nextVisitDate <= data.date) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["nextVisitDate"],
          message: "Дата следующего визита не может быть раньше даты осмотра",
        });
      }
    }
  })
  .superRefine((data, ctx) => {
    if (data.conclusion === "Death") {
      if (data.deathDate === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["deathDate"],
          message: "Дата смерти обязательна для случая смерти",
        });
      }
    }
  })
  .superRefine((data, ctx) => {
    if (
      data.diagnoses.filter((diagnosis) => diagnosis.type === "Main").length !==
      1
    ) {
      const index = data.diagnoses.findIndex(
        (diagnosis) => diagnosis.type === "Main",
      );

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["diagnoses", index === -1 ? 0 : index, "type"],
        message: "Должен быть ровно один диагноз с типом Main",
      });
    }
  })
  .superRefine((data, ctx) => {
    if (
      new Set(
        data.consultations.map((consultation) => consultation.specialityId),
      ).size !== data.consultations.length
    ) {
      const index = data.consultations.findIndex(
        (consultation, i, consultations) =>
          consultations.findIndex(
            (c) => c.specialityId === consultation.specialityId,
          ) !== i,
      );

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["consultations", index === -1 ? 0 : index, "specialityId"],
        message:
          "Не может быть несколько консультаций с одной и той же специальностью",
      });
    }
  });

export type Inspection = z.infer<typeof createInspectionSchema>;
