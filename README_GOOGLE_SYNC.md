# NutriTrack Sergio — Google Drive Sync

## Objetivo

La app no guarda una base pesada dentro del repositorio.

Los datos personales se guardan en el dispositivo y se sincronizan manualmente con Google Drive usando `appDataFolder`.

## Qué se sincroniza

- alimentos guardados
- registros de comida
- recetas/plantillas
- settings internos
- perfil corporal
- registros de peso, cintura, sueño, energía, hambre y entrenamiento

## Qué NO se sincroniza

- USDA API key
- Spoonacular API key
- Edamam APP ID / APP KEY
- Google OAuth Client ID

Las claves quedan solo en el dispositivo.

## Configuración Google Cloud

1. Ir a Google Cloud Console.
2. Crear proyecto o usar uno existente.
3. Habilitar Google Drive API.
4. Configurar OAuth consent screen.
5. Crear credencial OAuth Client ID.
6. Tipo: Web application.
7. Agregar orígenes autorizados:
   - http://localhost:5173
   - URL de GitHub Pages cuando publiques la app
8. Copiar Client ID.
9. Abrir la app instalada.
10. Ajustes -> Google Drive Sync -> pegar Client ID.

## Uso

1. Conectar Google Drive.
2. Subir backup a Drive.
3. Restaurar desde Drive en otro dispositivo si hace falta.

## Nota

El backup se guarda en Drive appDataFolder, una zona oculta para datos de la app.
