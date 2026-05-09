export async function getOpenFoodFactsByBarcode(barcode: string): Promise<unknown> {
  const response = await fetch("https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(barcode));

  if (!response.ok) {
    throw new Error("Open Food Facts barcode error: " + response.status);
  }

  return response.json();
}
