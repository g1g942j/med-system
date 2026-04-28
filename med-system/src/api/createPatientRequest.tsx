import dayjs from "dayjs";

import type { CreatePatientFormData } from "../validations/createPatient";

const toLocalString = (date: Date) => dayjs(date).format("YYYY-MM-DDTHH:mm:ss");

export const createPatientRequest = async (data: CreatePatientFormData) => {
  const token = localStorage.getItem("token");

  const preparedData = {
    ...data,
    birthday: toLocalString(data.birthday),
  };

  const response = await fetch("https://mis-api.kreosoft.space/api/patient", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(preparedData),
  });

  if (!response.ok) {
    throw new Error("Ошибка при создании пациента: " + response.statusText);
  }

  return response.json();
};
