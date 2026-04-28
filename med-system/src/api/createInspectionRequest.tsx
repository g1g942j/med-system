import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

import type { Inspection } from "../validations/inspection";

dayjs.extend(utc);

const toLocalString = (date: Date) => dayjs(date).utc().format();

export const createInspectionRequest = async ({
  id,
  data,
}: {
  id: string;
  data: Inspection;
}) => {
  const token = localStorage.getItem("token");

  const preparedData = {
    ...data,
    date: toLocalString(data.date),
    nextVisitDate: data.nextVisitDate
      ? toLocalString(data.nextVisitDate)
      : undefined,
    deathDate: data.deathDate ? toLocalString(data.deathDate) : undefined,
  };

  const response = await fetch(
    `https://mis-api.kreosoft.space/api/patient/${id}/inspections`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(preparedData),
    },
  );

  if (!response.ok) {
    throw new Error("Ошибка при создании осмотра: " + response.statusText);
  }

  return response.json();
};
