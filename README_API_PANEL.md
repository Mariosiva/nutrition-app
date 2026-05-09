# NutriTrack — Panel API

La app instalada ahora tiene un panel dedicado en Ajustes para ver y guardar conexiones.

## Comidas

- USDA FoodData Central: requiere API key.
- Open Food Facts: no requiere clave.
- Nutritionix: campo preparado para futura conexión.
- CalorieNinjas: campo preparado para futura conexión.

## Recetas

- TheMealDB: no requiere clave y muestra imágenes.
- Spoonacular: requiere API key y busca por ingredientes.
- Edamam: requiere APP ID + APP KEY y muestra imágenes/etiquetas.
- Tasty/RapidAPI: campo preparado para futura conexión.

## Precios

- MercadoLibre Chile: no requiere clave, solo referencia online.
- Open Prices: no requiere clave, conector futuro.
- SerpApi: requiere API key, conector futuro.

## Google Drive

- Google OAuth Client ID: requerido para conectar Drive appDataFolder.
- Permite conectar, subir backup, restaurar y revisar estado.

Las claves quedan en localStorage del dispositivo/PWA y no se suben al repositorio ni al backup.
