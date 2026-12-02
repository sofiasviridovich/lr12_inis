export async function requestJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Не удалось выполнить запрос");
  }

  return response.json() as Promise<T>;
}
