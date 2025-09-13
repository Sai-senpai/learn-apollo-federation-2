/**
 * Inventory Subgraph Resolvers
 * 
 * This file contains resolvers for the Inventory subgraph, including:
 * - Query resolvers for inventory management
 * - Field resolvers demonstrating @external, @requires, and @override functionality
 * - Reference resolvers for federated entities
 */

// Mock inventory data
const inventory = [
  {
    id: '1', // Wireless Headphones
    stock: 25,
    warehouseLocation: 'Warehouse A - Electronics',
    // Override weight: original weight + packaging
    shippingWeight: 285.5, // 250.5g (original) + 35g (packaging)
  },
  {
    id: '2', // Smartphone Case  
    stock: 8, // Low stock
    warehouseLocation: 'Warehouse B - Accessories',
    // Override weight: original weight + packaging
    shippingWeight: 55.2, // 45.2g (original) + 10g (packaging)
  },
  {
    id: '3', // USB-C Cable
    stock: 0, // Out of stock
    warehouseLocation: 'Warehouse C - Cables',
    // Override weight: original weight + packaging
    shippingWeight: 95.0, // 85.0g (original) + 10g (packaging)
  },
];

const resolvers = {
  Query: {
    /**
     * Get inventory status for all products
     */
    inventory: () => {
      console.log('[Inventory] Fetching all inventory data');
      return inventory.map(item => ({ id: item.id }));
    },
    
    /**
     * Get inventory for a specific product
     */
    productInventory: (_, { id }) => {
      console.log(`[Inventory] Fetching inventory for product: ${id}`);
      const item = inventory.find(item => item.id === id);
      return item ? { id: item.id } : null;
    },
    
    /**
     * Get products that are low in stock (less than 10 units)
     */
    lowStockProducts: () => {
      console.log('[Inventory] Fetching low stock products');
      return inventory
        .filter(item => item.stock < 10 && item.stock > 0)
        .map(item => ({ id: item.id }));
    },
  },

  Product: {
    /**
     * Reference resolver for Product entity
     * This is called when other subgraphs reference a Product or when
     * the gateway needs to resolve Product fields from this subgraph
     */
    __resolveReference: (reference) => {
      console.log(`[Inventory] Resolving Product reference for ID: ${reference.id}`);
      const item = inventory.find(item => item.id === reference.id);
      if (!item) return null;
      
      return {
        id: reference.id,
        // Include any external fields that were passed in the reference
        ...(reference.price && { price: reference.price }),
      };
    },

    /**
     * Stock field resolver
     */
    stock: (product) => {
      console.log(`[Inventory] Resolving stock for product ${product.id}`);
      const item = inventory.find(item => item.id === product.id);
      return item ? item.stock : 0;
    },

    /**
     * Warehouse location field resolver
     */
    warehouseLocation: (product) => {
      console.log(`[Inventory] Resolving warehouse location for product ${product.id}`);
      const item = inventory.find(item => item.id === product.id);
      return item ? item.warehouseLocation : 'Unknown';
    },

    /**
     * Weight field resolver - demonstrates @override
     * 
     * This field overrides the weight field from the Products subgraph.
     * We provide a more accurate shipping weight that includes packaging.
     */
    weight: (product) => {
      console.log(`[Inventory] Resolving weight for product ${product.id} (overriding Products subgraph)`);
      const item = inventory.find(item => item.id === product.id);
      return item ? item.shippingWeight : 0;
    },

    /**
     * isShippable field resolver - demonstrates @requires
     * 
     * This field requires both 'price' (external from Products) and 'stock' (local)
     * to determine if a product can be shipped. Business rules:
     * - Products under $10 (1000 cents) cannot be shipped (minimum order)
     * - Products with 0 stock cannot be shipped
     */
    isShippable: (product) => {
      console.log(`[Inventory] Computing isShippable for product ${product.id} (requires price: ${product.price}, stock: ${product.stock || 'resolving...'})`);
      
      const item = inventory.find(item => item.id === product.id);
      const stock = item ? item.stock : 0;
      
      // Business logic: minimum price $10 and must be in stock
      const meetsMinimumPrice = product.price >= 1000; // $10.00 in cents
      const inStock = stock > 0;
      
      const shippable = meetsMinimumPrice && inStock;
      console.log(`[Inventory] Product ${product.id} shippable: ${shippable} (price >= $10: ${meetsMinimumPrice}, in stock: ${inStock})`);
      
      return shippable;
    },

    /**
     * estimatedShippingCost field resolver - demonstrates @requires
     * 
     * This field requires the 'weight' field to calculate shipping cost.
     * Shipping cost calculation: base rate + weight-based rate
     */
    estimatedShippingCost: (product) => {
      console.log(`[Inventory] Computing shipping cost for product ${product.id} (requires weight: ${product.weight || 'resolving...'})`);
      
      const item = inventory.find(item => item.id === product.id);
      if (!item) return 0;
      
      // Shipping cost calculation (in cents):
      // Base rate: $5.00 (500 cents)
      // Weight rate: $0.01 per gram (1 cent per gram)
      const baseRate = 500; // $5.00
      const weightRate = Math.ceil(item.shippingWeight); // 1 cent per gram, rounded up
      const totalCost = baseRate + weightRate;
      
      console.log(`[Inventory] Shipping cost for product ${product.id}: $${totalCost / 100} (base: $5.00 + weight: $${weightRate / 100})`);
      
      return totalCost;
    },
  },
};

module.exports = resolvers;

