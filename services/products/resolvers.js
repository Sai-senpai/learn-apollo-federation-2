/**
 * Products Subgraph Resolvers
 * 
 * This file contains resolvers for the Products subgraph, including:
 * - Query resolvers for fetching products
 * - Reference resolver for federation (enables other subgraphs to reference products)
 * - Field resolvers demonstrating @shareable functionality
 */

// Mock product data
const products = [
  { 
    id: '1', 
    name: 'Wireless Headphones', 
    price: 9999, // Price in cents ($99.99)
    weight: 250.5 // Weight in grams
  },
  { 
    id: '2', 
    name: 'Smartphone Case', 
    price: 2499, // Price in cents ($24.99)
    weight: 45.2 // Weight in grams
  },
  { 
    id: '3', 
    name: 'USB-C Cable', 
    price: 1299, // Price in cents ($12.99)
    weight: 85.0 // Weight in grams
  },
];

const resolvers = {
  Query: {
    /**
     * Fetch all products
     */
    products: () => {
      console.log('[Products] Fetching all products');
      return products;
    },
    
    /**
     * Fetch a specific product by ID
     */
    product: (_, { id }) => {
      console.log(`[Products] Fetching product with ID: ${id}`);
      return products.find(product => product.id === id);
    },
  },

  Product: {
    /**
     * Reference resolver for federation
     * 
     * This resolver is called when other subgraphs need to resolve a Product entity
     * by its key (id). This is essential for federation to work - it allows other
     * subgraphs to reference products and have them resolved back to this subgraph.
     */
    __resolveReference: (reference) => {
      console.log(`[Products] Resolving product reference for ID: ${reference.id}`);
      return products.find(product => product.id === reference.id);
    },

    /**
     * Price field resolver - demonstrates @shareable
     * 
     * Since price is marked as @shareable, other subgraphs could also define
     * and resolve this field. The gateway will use the resolver from the
     * subgraph that's queried first, or you can use @override to explicitly
     * choose which subgraph should resolve the field.
     */
    price: (product) => {
      console.log(`[Products] Resolving price for product ${product.id}: $${product.price / 100}`);
      return product.price;
    },

    /**
     * Weight field resolver - will be overridden by Inventory subgraph
     * 
     * This field is tagged with @tag(name: "shipping") and will be overridden
     * by the Inventory subgraph using the @override directive.
     */
    weight: (product) => {
      console.log(`[Products] Resolving weight for product ${product.id}: ${product.weight}g (will be overridden by Inventory)`);
      return product.weight;
    },
  },
};

module.exports = resolvers;

