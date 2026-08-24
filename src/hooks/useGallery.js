import { useState, useCallback } from 'react';

const STORAGE_KEY = 'nsrevive_gallery';
const MAX_ITEMS = 50;

function loadFromStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Erro ao salvar na galeria:', e);
  }
}

export default function useGallery() {
  const [items, setItems] = useState(loadFromStorage);

  const addItem = useCallback((item) => {
    setItems(prev => {
      const newItem = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        date: new Date().toISOString(),
        ...item
      };
      const updated = [newItem, ...prev].slice(0, MAX_ITEMS);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => {
      const updated = prev.filter(item => item.id !== id);
      saveToStorage(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
    saveToStorage([]);
  }, []);

  return {
    items,
    addItem,
    removeItem,
    clearAll,
    count: items.length
  };
}
