import { useEffect, useState } from 'react';

/**
 * Hook pour sauvegarder automatiquement l'état d'un formulaire dans le localStorage.
 * Utile pour ne pas perdre un long message en cas de rafraîchissement ou perte de connexion.
 * 
 * @param key La clé unique dans localStorage
 * @param initialValue La valeur initiale si rien n'est en cache
 */
export function useAutosave<T>(key: string, initialValue: T) {
  // Initialiser avec la valeur du cache ou la valeur par défaut
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Mettre à jour localStorage à chaque changement
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    }
  }, [key, value]);

  // Fonction pour vider le cache (après un envoi réussi)
  const clearAutosave = () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        console.warn(`Error clearing localStorage key "${key}":`, error);
      }
    }
    setValue(initialValue);
  };

  return [value, setValue, clearAutosave] as const;
}
