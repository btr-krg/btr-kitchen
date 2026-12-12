import { useLocalStorage } from "./useLocalStorage";

export function useFavorites() {
  const [ids, setIds] = useLocalStorage<string[]>("btr-kitchen-favorites", []);

  const isFavorite = (dishId: string) => ids.includes(dishId);

  const toggleFavorite = (dishId: string) => {
    setIds(isFavorite(dishId) ? ids.filter((id) => id !== dishId) : [...ids, dishId]);
  };

  return { favoriteIds: ids, isFavorite, toggleFavorite };
}
