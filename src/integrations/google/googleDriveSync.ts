import {
  createCloudBackupSnapshot,
  restoreCloudBackupSnapshot,
  type CloudBackupSnapshot
} from "../../storage/cloudBackupSnapshot";
import { getGoogleDriveSettings } from "../../storage/googleDriveSettings";

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: GoogleTokenResponse) => void;
            error_callback?: (error: unknown) => void;
          }) => GoogleTokenClient;
        };
      };
    };
  }
}

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface GoogleTokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void;
}

export interface GoogleDriveBackupFile {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface GoogleDriveSyncResult {
  ok: boolean;
  message: string;
  file?: GoogleDriveBackupFile;
}

const GIS_SCRIPT_ID = "google-identity-services";
const GIS_SRC = "https://accounts.google.com/gsi/client";
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const BACKUP_FILE_NAME = "nutritrack_backup_v1.json";
const BACKUP_MIME = "application/json";

let accessTokenMemory = "";
let tokenClientMemory: GoogleTokenClient | null = null;

function assertClientId(): string {
  const settings = getGoogleDriveSettings();

  if (!settings.googleClientId) {
    throw new Error("Falta Google OAuth Client ID en Ajustes.");
  }

  return settings.googleClientId;
}

function loadGoogleIdentityServices(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }

    const existing = document.getElementById(GIS_SCRIPT_ID) as HTMLScriptElement | null;

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("No se pudo cargar Google Identity Services.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = GIS_SCRIPT_ID;
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("No se pudo cargar Google Identity Services."));
    document.head.appendChild(script);
  });
}

export async function ensureGoogleAccessToken(prompt: "consent" | "" = ""): Promise<string> {
  if (accessTokenMemory && prompt === "") return accessTokenMemory;

  const clientId = assertClientId();
  await loadGoogleIdentityServices();

  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("Google Identity Services no disponible."));
      return;
    }

    tokenClientMemory = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }

        if (!response.access_token) {
          reject(new Error("Google no devolvió access token."));
          return;
        }

        accessTokenMemory = response.access_token;
        resolve(accessTokenMemory);
      },
      error_callback: (error) => {
        reject(error instanceof Error ? error : new Error("Error autorizando Google Drive."));
      }
    });

    tokenClientMemory.requestAccessToken({ prompt });
  });
}

async function driveFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await ensureGoogleAccessToken("");
  const headers = new Headers(init.headers);
  headers.set("Authorization", "Bearer " + token);

  return fetch(path, {
    ...init,
    headers
  });
}

async function findBackupFile(): Promise<GoogleDriveBackupFile | null> {
  const q = encodeURIComponent(`name='${BACKUP_FILE_NAME}' and trashed=false`);
  const fields = encodeURIComponent("files(id,name,modifiedTime)");
  const url = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${q}&fields=${fields}`;

  const response = await driveFetch(url);

  if (!response.ok) {
    throw new Error("No se pudo listar backup en Google Drive: " + response.status);
  }

  const json = await response.json();
  const files = Array.isArray(json.files) ? json.files : [];

  if (files.length === 0) return null;

  return {
    id: String(files[0].id),
    name: String(files[0].name),
    modifiedTime: files[0].modifiedTime ? String(files[0].modifiedTime) : undefined
  };
}

function createMultipartBody(metadata: Record<string, unknown>, content: unknown): { body: string; contentType: string } {
  const boundary = "nutritrack_boundary_" + crypto.randomUUID();

  const body =
    `--${boundary}\r\n` +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata) +
    "\r\n" +
    `--${boundary}\r\n` +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(content, null, 2) +
    "\r\n" +
    `--${boundary}--`;

  return {
    body,
    contentType: `multipart/related; boundary=${boundary}`
  };
}

async function createBackupFile(snapshot: CloudBackupSnapshot): Promise<GoogleDriveBackupFile> {
  const metadata = {
    name: BACKUP_FILE_NAME,
    parents: ["appDataFolder"],
    mimeType: BACKUP_MIME
  };

  const multipart = createMultipartBody(metadata, snapshot);

  const response = await driveFetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime",
    {
      method: "POST",
      headers: {
        "Content-Type": multipart.contentType
      },
      body: multipart.body
    }
  );

  if (!response.ok) {
    throw new Error("No se pudo crear backup en Google Drive: " + response.status);
  }

  const json = await response.json();

  return {
    id: String(json.id),
    name: String(json.name),
    modifiedTime: json.modifiedTime ? String(json.modifiedTime) : undefined
  };
}

async function updateBackupFile(fileId: string, snapshot: CloudBackupSnapshot): Promise<GoogleDriveBackupFile> {
  const metadata = {
    name: BACKUP_FILE_NAME,
    mimeType: BACKUP_MIME
  };

  const multipart = createMultipartBody(metadata, snapshot);

  const response = await driveFetch(
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,modifiedTime`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": multipart.contentType
      },
      body: multipart.body
    }
  );

  if (!response.ok) {
    throw new Error("No se pudo actualizar backup en Google Drive: " + response.status);
  }

  const json = await response.json();

  return {
    id: String(json.id),
    name: String(json.name),
    modifiedTime: json.modifiedTime ? String(json.modifiedTime) : undefined
  };
}

export async function connectGoogleDrive(): Promise<GoogleDriveSyncResult> {
  await ensureGoogleAccessToken("consent");

  return {
    ok: true,
    message: "Google Drive conectado para esta sesión."
  };
}

export async function syncBackupToGoogleDrive(): Promise<GoogleDriveSyncResult> {
  const snapshot = await createCloudBackupSnapshot();
  const existing = await findBackupFile();
  const file = existing ? await updateBackupFile(existing.id, snapshot) : await createBackupFile(snapshot);

  return {
    ok: true,
    message: "Backup subido a Google Drive.",
    file
  };
}

export async function restoreBackupFromGoogleDrive(): Promise<GoogleDriveSyncResult> {
  const existing = await findBackupFile();

  if (!existing) {
    return {
      ok: false,
      message: "No existe backup previo en Google Drive."
    };
  }

  const response = await driveFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existing.id)}?alt=media`
  );

  if (!response.ok) {
    throw new Error("No se pudo descargar backup desde Google Drive: " + response.status);
  }

  const snapshot = (await response.json()) as CloudBackupSnapshot;
  await restoreCloudBackupSnapshot(snapshot);

  return {
    ok: true,
    message: "Backup restaurado desde Google Drive.",
    file: existing
  };
}

export async function getGoogleDriveBackupStatus(): Promise<GoogleDriveSyncResult> {
  const existing = await findBackupFile();

  if (!existing) {
    return {
      ok: false,
      message: "Google Drive conectado, pero todavía no hay backup."
    };
  }

  return {
    ok: true,
    message: "Backup encontrado en Google Drive.",
    file: existing
  };
}
