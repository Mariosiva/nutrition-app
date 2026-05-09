# NutriTrack Sergio

App local-first de nutrición, déficit controlado, búsqueda libre USDA, Open Food Facts, recetas sanas y seguimiento semanal.

## Principios

- Dominio separado de UI, storage y APIs externas.
- Datos externos pasan por mapper, contrato y validación.
- IndexedDB como storage local-first.
- PWA instalable.
- Diseño visual premium, móvil primero.
- Tests desde el inicio.

## Flujo USDA

Usuario escribe cualquier alimento -> normalizador/sinónimos -> USDA Search -> USDA Details -> mapper -> FoodContract -> validación -> IndexedDB.

## Flujo recetas

API externa -> mapper -> RecipeContract -> filtro saludable -> cálculo nutricional interno -> plantilla local.

## Estructura

- src/domain: motor nutricional y reglas.
- src/contracts: contratos Zod.
- src/storage: IndexedDB/Dexie.
- src/integrations: USDA, Open Food Facts y recetas.
- src/ui: componentes y vistas.
- src/styles: sistema visual premium.
- tests: pruebas automáticas.
