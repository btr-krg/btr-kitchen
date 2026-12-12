import { useLocalStorage } from "./useLocalStorage";

export type ExtraShoppingItems = Record<string, number>;

export function useExtraShoppingItems() {
  const [items, setItems] = useLocalStorage<ExtraShoppingItems>("btr-kitchen-extra-shopping", {});

  const addExtra = (productId: string, amount: number) => {
    setItems({ ...items, [productId]: (items[productId] ?? 0) + amount });
  };

  const setExtraAmount = (productId: string, amount: number) => {
    if (amount <= 0) {
      const next = { ...items };
      delete next[productId];
      setItems(next);
      return;
    }
    setItems({ ...items, [productId]: amount });
  };

  const removeExtra = (productId: string) => {
    const next = { ...items };
    delete next[productId];
    setItems(next);
  };

  return { extraItems: items, addExtra, setExtraAmount, removeExtra };
}
