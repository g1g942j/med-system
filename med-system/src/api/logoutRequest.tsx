export const logoutRequest = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(
    "https://mis-api.kreosoft.space/api/doctor/logout",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    throw new Error("Ошибка при выходе: " + response.statusText);
  }

  const result = await response.json();
  return result;
};
