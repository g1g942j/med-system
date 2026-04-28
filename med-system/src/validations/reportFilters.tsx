import { z } from "zod";

export const reportFiltersSchema = z
  .object({
    startDate: z.date({
      error: (issue) => {
        if (
          issue.input === null ||
          issue.input === undefined ||
          issue.input === ""
        ) {
          return { message: "Дата начала обязательна" };
        } else {
          return { message: "Неверный формат даты начала" };
        }
      },
    }),
    endDate: z.date({
      error: (issue) => {
        if (
          issue.input === null ||
          issue.input === undefined ||
          issue.input === ""
        ) {
          return { message: "Дата окончания обязательна" };
        } else {
          return { message: "Неверный формат даты окончания" };
        }
      },
    }),
    icd10Roots: z.array(z.string()).optional(),
  })
  .refine((data) => data.startDate <= data.endDate, {
    path: ["endDate"],
    message: "Дата начала не может быть раньше даты окончания",
  });

export type reportFilters = z.infer<typeof reportFiltersSchema>;
