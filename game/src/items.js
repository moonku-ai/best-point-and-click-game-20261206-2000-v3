// The inventory strip: a plain list of item ids with add / remove / has, plus the
// combine recipes from config. Combining needs two different items; a failed pair
// just says so in the dialogue line instead of failing silently.
import { ITEMS, RECIPES } from './config.js';

export function createInventory() {
  const list = [];

  return {
    list() {
      return list.slice();
    },
    has(id) {
      return list.includes(id);
    },
    add(id) {
      if (!list.includes(id)) list.push(id);
      return ITEMS[id] ? ITEMS[id].label : id;
    },
    remove(id) {
      const at = list.indexOf(id);
      if (at >= 0) list.splice(at, 1);
    },
    clear() {
      list.length = 0;
    },
    load(ids) {
      list.length = 0;
      for (const id of ids) if (ITEMS[id] && !list.includes(id)) list.push(id);
    },
    /** Try to combine two items. Returns {result, text} or {error}. */
    combine(a, b) {
      if (a === b) return { error: 'Pilih dua barang yang berbeda untuk digabung.' };
      for (const recipe of RECIPES) {
        const match =
          (recipe.a === a && recipe.b === b) || (recipe.a === b && recipe.b === a);
        if (match) {
          this.remove(a);
          this.remove(b);
          this.add(recipe.result);
          return { result: recipe.result, text: recipe.text };
        }
      }
      return { error: 'Dua barang itu tidak bisa digabung.' };
    },
  };
}
