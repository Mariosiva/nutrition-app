import { db } from "./db";
import type { UserSettings } from "../contracts/userSettingsContract";
import { UserSettingsSchema } from "../contracts/userSettingsContract";

export const settingsRepository = {
  async get(): Promise<UserSettings | undefined> {
    return db.settings.get("default");
  },

  async save(settings: UserSettings): Promise<void> {
    await db.settings.put(UserSettingsSchema.parse(settings));
  }
};
