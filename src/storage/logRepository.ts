import { db } from "./db";
import type { FoodLogEntry } from "../contracts/logContract";
import { FoodLogEntrySchema } from "../contracts/logContract";

export const logRepository = {
  async save(entry: FoodLogEntry): Promise<string> {
    const parsed = FoodLogEntrySchema.parse(entry);
    await db.logs.put(parsed);
    return parsed.id;
  },

  async byDate(date: string): Promise<FoodLogEntry[]> {
    return db.logs.where("date").equals(date).toArray();
  },

  async remove(id: string): Promise<void> {
    await db.logs.delete(id);
  }
};
