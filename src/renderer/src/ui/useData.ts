import { useCallback, useEffect, useRef, useState } from "react";

/** טוען נתונים פעם אחת ובכל reload, בלי לאפס את המסך (מחליף רק כשהתוכן השתנה). */
export function useData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const last = useRef("");
  const reload = useCallback(async () => {
    try {
      const d = await load();
      const s = JSON.stringify(d);
      if (s !== last.current) {
        last.current = s;
        setData(d);
      }
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { data, error, reload, setError };
}

/** מריץ פעולה ומחזיר שגיאה להצגה, בלי לזרוק. */
export async function attempt(fn: () => Promise<unknown>, onError: (m: string) => void): Promise<boolean> {
  try {
    await fn();
    return true;
  } catch (e) {
    onError(e instanceof Error ? e.message : String(e));
    return false;
  }
}
