import {
  getApiConnections,
  saveApiConnections
} from "./apiConnectionStore";

export interface GoogleDriveSettings {
  googleClientId: string;
  updatedAt?: string;
}

export function getGoogleDriveSettings(): GoogleDriveSettings {
  const settings = getApiConnections();

  return {
    googleClientId: settings.googleClientId,
    updatedAt: settings.updatedAt
  };
}

export function saveGoogleDriveSettings(settings: GoogleDriveSettings): void {
  const current = getApiConnections();

  saveApiConnections({
    ...current,
    googleClientId: settings.googleClientId
  });
}

export function clearGoogleDriveSettings(): void {
  const current = getApiConnections();

  saveApiConnections({
    ...current,
    googleClientId: ""
  });
}

export function hasGoogleClientId(): boolean {
  return getGoogleDriveSettings().googleClientId.length > 0;
}
