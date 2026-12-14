import { useLocalStorage } from "./useLocalStorage";

/**
 * Persists how many times the user has swapped each dish *away* via
 * "Заменить блюдо", across sessions — not just within the current plan. Used
 * to gradually deprioritize dishes the user keeps rejecting, without
 * permanently banning them the way an explicit "avoid" rating does.
 */
export function useReplacementFeedback() {
  const [rejectionCounts, setRejectionCounts] = useLocalStorage<Record<string, number>>(
    "btr-kitchen-replacement-feedback",
    {},
  );

  const recordReplacement = (dishId: string) => {
    setRejectionCounts({ ...rejectionCounts, [dishId]: (rejectionCounts[dishId] ?? 0) + 1 });
  };

  return { rejectionCounts, recordReplacement };
}
