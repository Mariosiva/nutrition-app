export const CURRENT_SCHEMA_VERSION = 1;

export function assertSupportedSchemaVersion(version: number): void {
  if (version !== CURRENT_SCHEMA_VERSION) {
    throw new Error("Versión de backup no soportada: " + version);
  }
}
