export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
}

interface ApiResponse {
  code: number;
  data?: { ayahs?: Ayah[] };
}

export async function fetchSurah(number: number, signal?: AbortSignal): Promise<Ayah[]> {
  if (!Number.isInteger(number) || number < 1 || number > 114) {
    throw new RangeError("Surah number must be between 1 and 114.");
  }
  const response = await fetch(`https://api.alquran.cloud/v1/surah/${number}/quran-uthmani`, { signal });
  if (!response.ok) throw new Error(`Quran service returned ${response.status}.`);
  const payload = await response.json() as ApiResponse;
  if (payload.code !== 200 || !Array.isArray(payload.data?.ayahs)) {
    throw new Error("The Quran service returned an unexpected response.");
  }
  return payload.data.ayahs;
}

export function ayahAudioUrl(number: number): string {
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${number}.mp3`;
}
