#!/usr/bin/env node

/**
 * Shopify Store Data Export Tool
 * Exports products, metaobjects, and metafield definitions from a Shopify store
 */

import { writeFileSync } from 'fs';

interface ShopifyConfig {
  shopName: string;
  accessToken: string;
  apiVersion: string;
}

interface ShopifyResponse<T> {
  data: T;
  errors?: Array<{ message: string }>;
}

class ShopifyExporter {
  private config: ShopifyConfig;
  private baseUrl: string;

  constructor(config: ShopifyConfig) {
    this.config = config;
    this.baseUrl = `https://${config.shopName}.myshopify.com/admin/api/${config.apiVersion}`;
  }

  private async graphqlRequest<T>(query: string, variables?: Record<string, any>): Promise<T> {
    const response = await fetch(`${this.baseUrl}/graphql.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": this.config.accessToken,
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
    }

    const result: ShopifyResponse<T> = await response.json();

    if (result.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(result.errors)}`);
    }

    return result.data;
  }

  private async restRequest<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "GET",
      headers: {
        "X-Shopify-Access-Token": this.config.accessToken,
      },
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  async fetchProducts(): Promise<any> {
    console.log("Fetching products...");

    const query = `
      query ($cursor: String) {
        products(first: 250, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              handle
              description
              descriptionHtml
              productType
              vendor
              tags
              status
              createdAt
              updatedAt
              publishedAt
              templateSuffix
              onlineStoreUrl
              onlineStorePreviewUrl
              totalInventory
              tracksInventory
              options {
                id
                name
                position
                values
              }
              variants(first: 100) {
                edges {
                  node {
                    id
                    title
                    sku
                    price
                    compareAtPrice
                    position
                    inventoryQuantity
                    inventoryPolicy
                    barcode
                    weight
                    weightUnit
                    requiresShipping
                    taxable
                    selectedOptions {
                      name
                      value
                    }
                  }
                }
              }
              images(first: 50) {
                edges {
                  node {
                    id
                    url
                    altText
                    width
                    height
                  }
                }
              }
              metafields(first: 100) {
                edges {
                  node {
                    id
                    namespace
                    key
                    value
                    type
                    description
                  }
                }
              }
              seo {
                title
                description
              }
            }
          }
        }
      }
    `;

    const products: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    while (hasNextPage) {
      const data: any = await this.graphqlRequest(query, { cursor });
      products.push(...data.products.edges.map((edge: any) => edge.node));
      hasNextPage = data.products.pageInfo.hasNextPage;
      cursor = data.products.pageInfo.endCursor;
      console.log(`Fetched ${products.length} products...`);
    }

    console.log(`Total products fetched: ${products.length}`);
    return products;
  }

  async fetchMetaobjects(): Promise<any> {
    console.log("Fetching metaobjects...");

    const query = `
      query ($cursor: String) {
        metaobjects(first: 250, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              handle
              type
              displayName
              updatedAt
              fields {
                key
                value
                type
                reference {
                  ... on Product {
                    id
                    title
                  }
                  ... on ProductVariant {
                    id
                    title
                  }
                  ... on Collection {
                    id
                    title
                  }
                  ... on MediaImage {
                    id
                    image {
                      url
                    }
                  }
                }
                references(first: 10) {
                  edges {
                    node {
                      ... on Product {
                        id
                        title
                      }
                      ... on ProductVariant {
                        id
                        title
                      }
                      ... on Collection {
                        id
                        title
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const metaobjects: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    while (hasNextPage) {
      const data: any = await this.graphqlRequest(query, { cursor });
      metaobjects.push(...data.metaobjects.edges.map((edge: any) => edge.node));
      hasNextPage = data.metaobjects.pageInfo.hasNextPage;
      cursor = data.metaobjects.pageInfo.endCursor;
      console.log(`Fetched ${metaobjects.length} metaobjects...`);
    }

    console.log(`Total metaobjects fetched: ${metaobjects.length}`);
    return metaobjects;
  }

  async fetchMetaobjectDefinitions(): Promise<any> {
    console.log("Fetching metaobject definitions...");

    const query = `
      query ($cursor: String) {
        metaobjectDefinitions(first: 250, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              name
              type
              displayNameKey
              description
              access {
                admin
                storefront
              }
              capabilities {
                publishable {
                  enabled
                }
                translatable {
                  enabled
                }
              }
              fieldDefinitions {
                key
                name
                description
                required
                type {
                  name
                  category
                }
                validations {
                  name
                  value
                }
              }
            }
          }
        }
      }
    `;

    const definitions: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    while (hasNextPage) {
      const data: any = await this.graphqlRequest(query, { cursor });
      definitions.push(...data.metaobjectDefinitions.edges.map((edge: any) => edge.node));
      hasNextPage = data.metaobjectDefinitions.pageInfo.hasNextPage;
      cursor = data.metaobjectDefinitions.pageInfo.endCursor;
      console.log(`Fetched ${definitions.length} metaobject definitions...`);
    }

    console.log(`Total metaobject definitions fetched: ${definitions.length}`);
    return definitions;
  }

  async fetchMetafieldDefinitions(): Promise<any> {
    console.log("Fetching metafield definitions...");

    const query = `
      query ($cursor: String) {
        metafieldDefinitions(first: 250, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              name
              namespace
              key
              description
              type {
                name
                category
              }
              ownerType
              validations {
                name
                value
              }
              access {
                admin
                storefront
              }
              pinnedPosition
            }
          }
        }
      }
    `;

    const definitions: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    while (hasNextPage) {
      const data: any = await this.graphqlRequest(query, { cursor });
      definitions.push(...data.metafieldDefinitions.edges.map((edge: any) => edge.node));
      hasNextPage = data.metafieldDefinitions.pageInfo.hasNextPage;
      cursor = data.metafieldDefinitions.pageInfo.endCursor;
      console.log(`Fetched ${definitions.length} metafield definitions...`);
    }

    console.log(`Total metafield definitions fetched: ${definitions.length}`);
    return definitions;
  }

  async fetchCollections(): Promise<any> {
    console.log("Fetching collections...");

    const query = `
      query ($cursor: String) {
        collections(first: 250, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              handle
              description
              descriptionHtml
              sortOrder
              templateSuffix
              updatedAt
              productsCount
              ruleSet {
                appliedDisjunctively
                rules {
                  column
                  condition
                  relation
                }
              }
              metafields(first: 100) {
                edges {
                  node {
                    id
                    namespace
                    key
                    value
                    type
                    description
                  }
                }
              }
              seo {
                title
                description
              }
            }
          }
        }
      }
    `;

    const collections: any[] = [];
    let hasNextPage = true;
    let cursor: string | null = null;

    while (hasNextPage) {
      const data: any = await this.graphqlRequest(query, { cursor });
      collections.push(...data.collections.edges.map((edge: any) => edge.node));
      hasNextPage = data.collections.pageInfo.hasNextPage;
      cursor = data.collections.pageInfo.endCursor;
      console.log(`Fetched ${collections.length} collections...`);
    }

    console.log(`Total collections fetched: ${collections.length}`);
    return collections;
  }

  async exportAll(): Promise<void> {
    console.log("Starting Shopify store data export...\n");

    const exportData: any = {
      exportedAt: new Date().toISOString(),
      shopName: this.config.shopName,
      data: {},
    };

    try {
      // Fetch all data
      exportData.data.products = await this.fetchProducts();
      exportData.data.collections = await this.fetchCollections();
      exportData.data.metaobjects = await this.fetchMetaobjects();
      exportData.data.metaobjectDefinitions = await this.fetchMetaobjectDefinitions();
      exportData.data.metafieldDefinitions = await this.fetchMetafieldDefinitions();

      // Save to file
      const filename = `shopify-export-${this.config.shopName}-${Date.now()}.json`;
      writeFileSync(filename, JSON.stringify(exportData, null, 2));

      console.log(`\n✅ Export completed successfully!`);
      console.log(`📁 Saved to: ${filename}`);
      console.log(`\nSummary:`);
      console.log(`  - Products: ${exportData.data.products.length}`);
      console.log(`  - Collections: ${exportData.data.collections.length}`);
      console.log(`  - Metaobjects: ${exportData.data.metaobjects.length}`);
      console.log(`  - Metaobject Definitions: ${exportData.data.metaobjectDefinitions.length}`);
      console.log(`  - Metafield Definitions: ${exportData.data.metafieldDefinitions.length}`);

    } catch (error) {
      console.error("\n❌ Export failed:", error);
      throw error;
    }
  }
}

// Main execution
async function main() {
  // Read configuration from environment variables or command line arguments
  const shopName = process.env.SHOPIFY_SHOP_NAME || process.argv[2];
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN || process.argv[3];
  const apiVersion = process.env.SHOPIFY_API_VERSION || process.argv[4] || "2024-10";

  if (!shopName || !accessToken) {
    console.error("Error: Missing required configuration");
    console.error("\nUsage:");
    console.error("  Environment variables:");
    console.error("    SHOPIFY_SHOP_NAME=your-shop-name \\");
    console.error("    SHOPIFY_ACCESS_TOKEN=your-access-token \\");
    console.error("    SHOPIFY_API_VERSION=2024-10 \\");
    console.error("    npx tsx shopify-export.ts");
    console.error("\n  Or command line arguments:");
    console.error("    npx tsx shopify-export.ts <shop-name> <access-token> [api-version]");
    console.error("\nExample:");
    console.error("    npx tsx shopify-export.ts my-shop shpss_xxxxx 2024-10");
    process.exit(1);
  }

  const config: ShopifyConfig = {
    shopName,
    accessToken,
    apiVersion,
  };

  const exporter = new ShopifyExporter(config);
  await exporter.exportAll();
}

main().catch(console.error);
