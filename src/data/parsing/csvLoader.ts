export async function loadCsvText(path: string): Promise<string> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error("CSV dosyasi okunamadi.");
  }
  return res.text();
}