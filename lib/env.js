
export async function getPublicEnv() {
  const env = {
    NEXT_PUBLIC_CONTACTS_CSV_URL: process.env.NEXT_PUBLIC_CONTACTS_CSV_URL,
    NEXT_PUBLIC_CURRICULUM_CSV_URL: process.env.NEXT_PUBLIC_CURRICULUM_CSV_URL,
    NEXT_PUBLIC_TUTORS_CSV_URL: process.env.NEXT_PUBLIC_TUTORS_CSV_URL,
    NEXT_PUBLIC_SHEET_REFRESH_MS: process.env.NEXT_PUBLIC_SHEET_REFRESH_MS,
    NEXT_PUBLIC_CONTACT_PHONE: process.env.NEXT_PUBLIC_CONTACT_PHONE,
    NEXT_PUBLIC_CAMPUS_NAME: process.env.NEXT_PUBLIC_CAMPUS_NAME,
    NEXT_PUBLIC_CAMPUS_LOGO_URL: process.env.NEXT_PUBLIC_CAMPUS_LOGO_URL,
    NEXT_PUBLIC_CAMPUSES_JSON: process.env.NEXT_PUBLIC_CAMPUSES_JSON,
    NEXT_PUBLIC_UNDO_WINDOW_MS: process.env.NEXT_PUBLIC_UNDO_WINDOW_MS,
  };
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/public-env');
      if (res.ok) {
        const data = await res.json();
        return { ...env, ...data };
      }
    }
  } catch {}
  return env;
}
export function parseCampuses(jsonStr){ try { return JSON.parse(jsonStr || '{}') || {}; } catch { return {}; } }
