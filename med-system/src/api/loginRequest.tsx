import type { LoginFormData } from "../validations/login";

export const loginRequest = async (data: LoginFormData) => {
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/doctor/login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    let message = "Произошла ошибка при входе";
    try {
      const errorData = await response.json();
      message = errorData.message || message;
    } catch {
      //
    }
    throw new Error(message);
  }

  const result = await response.json();
  return result;
};
