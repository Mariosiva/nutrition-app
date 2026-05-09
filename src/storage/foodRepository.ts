import { db } from "./db";
import { parseFood, type Food } from "../contracts/foodContract";

export const foodRepository = {
  async save(food: Food): Promise<string> {
    const parsed = parseFood(food);
    await db.foods.put(parsed);
    return parsed.id;
  },

  async all(): Promise<Food[]> {
    return db.foods.orderBy("name").toArray();
  },

  async get(id: string): Promise<Food | undefined> {
    return db.foods.get(id);
  },

  async searchLocal(query: string): Promise<Food[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const foods = await db.foods.toArray();
    return foods.filter((food) => food.name.toLowerCase().includes(q));
  },

  async remove(id: string): Promise<void> {
    await db.foods.delete(id);
  }
};
