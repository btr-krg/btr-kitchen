import { useEffect, useRef, useState } from "react";

function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    // Object-spread only makes sense for plain-object state (it fills in new
    // fields added to the shape since the value was last persisted, e.g.
    // SurveyAnswers). Arrays, booleans, numbers etc. must be used as-is —
    // spreading an array produces a plain object, not an array.
    if (Array.isArray(fallback) || typeof fallback !== "object" || fallback === null) {
      return parsed as T;
    }
    return { ...fallback, ...parsed } as T;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, fallback: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readFromStorage(key, fallback));
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable (private mode, quota exceeded, etc.) — fail silently.
    }
  }, [key, value]);

  return [value, setValue];
}
