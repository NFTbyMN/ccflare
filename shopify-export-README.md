# Shopify Store Data Export Tool

Narzędzie do eksportu danych ze sklepu Shopify, w tym produktów, kolekcji, metaobiektów i definicji metapól.

## Instalacja

Nie wymaga instalacji - używa `npx` do uruchomienia.

## Użycie

### Metoda 1: Zmienne środowiskowe

```bash
SHOPIFY_SHOP_NAME=your-shop-name \
SHOPIFY_ACCESS_TOKEN=your-access-token \
SHOPIFY_API_VERSION=2024-10 \
npx tsx shopify-export.ts
```

### Metoda 2: Argumenty wiersza poleceń

```bash
npx tsx shopify-export.ts <shop-name> <access-token> [api-version]
```

Przykład:
```bash
npx tsx shopify-export.ts betrip-98 shpss_xxxxxxxxxxxxx 2024-10
```

## Parametry

- `shop-name` - Nazwa sklepu w formacie używanym w domenie myshopify.com (np. "my-shop" dla "my-shop.myshopify.com")
- `access-token` - Token dostępu do Shopify Admin API
- `api-version` - (opcjonalnie) Wersja API Shopify, domyślnie "2024-10"

## Co jest eksportowane?

Narzędzie pobiera i eksportuje:

1. **Produkty** - pełne dane produktów, w tym:
   - Podstawowe informacje (tytuł, opis, handle, typ, vendor, tagi)
   - Warianty produktów (SKU, cena, stan magazynowy)
   - Obrazy
   - Metapola produktów
   - SEO

2. **Kolekcje** - wszystkie kolekcje, w tym:
   - Podstawowe informacje
   - Reguły kolekcji
   - Metapola kolekcji
   - SEO

3. **Metaobiekty** - wszystkie metaobiekty z ich polami i referencjami

4. **Definicje metaobiektów** - struktury i schematy metaobiektów

5. **Definicje metapól** - wszystkie zdefiniowane metapola dla różnych typów obiektów

## Format wyjściowy

Dane są zapisywane do pliku JSON o nazwie:
```
shopify-export-{shop-name}-{timestamp}.json
```

Struktura pliku:
```json
{
  "exportedAt": "2025-11-04T...",
  "shopName": "shop-name",
  "data": {
    "products": [...],
    "collections": [...],
    "metaobjects": [...],
    "metaobjectDefinitions": [...],
    "metafieldDefinitions": [...]
  }
}
```

## Wymagania

- Node.js 18+
- Dostęp do internetu
- Ważny token dostępu Shopify Admin API

## Uwagi

- Eksport może zająć kilka minut w zależności od ilości danych
- Upewnij się, że token ma odpowiednie uprawnienia do odczytu danych
- Dane wrażliwe (token) nigdy nie powinny być commitowane do repozytorium
