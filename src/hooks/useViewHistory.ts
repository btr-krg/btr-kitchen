import { useLocalStorage } from "./useLocalStorage";

const MAX_HISTORY = 24;

export function useViewHistory() {
  const [ids, setIds] = useLocalStorage<string[]>("btr-kitchen-recent-dishes", []);

  const addToHistory = (dishId: string) => {
    const next = [dishId, ...ids.filter((id) => id !== dishId)].slice(0, MAX_HISTORY);
    setIds(next);
  };

  return { recentIds: ids, addToHistory };
}
