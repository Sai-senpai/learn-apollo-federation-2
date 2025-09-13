const { gql } = require('apollo-server-express');

/**
 * Inventory Subgraph Schema
 * 
 * This schema demonstrates several Federation 2 directives:
 * 
 * @external - Used to declare fields that are defined in other subgraphs but needed
 *            for computation in this subgraph. We declare 'price' as external since
 *            it's defined in the Products subgraph but we need it for calculations.
 * 
 * @requires - Used on computed fields that depend on external fields. The isShippable
 *            field requires both 'price' (external) and 'stock' (local) to determine
 *            if a product can be shipped.
 * 
 * @override - Used to override a field that's defined in another subgraph. We override
 *            the 'weight' field from the Products subgraph to provide more accurate
 *            shipping weight that includes packaging.
 */
const typeDefs = gql`
  extend schema
    @link(url: "https://specs.apollo.dev/federation/v2.3"
          import: ["@key", "@external", "@requires", "@override"])

  """
  Product entity extension - we extend Product with inventory-related fields
  """
  type Product @key(fields: "id") {
    """
    Product ID - defined as key for federation
    """
    id: ID!
    
    """
    Product price - external field from Products subgraph
    @external - This field is defined in the Products subgraph but we need it
                for calculations in this subgraph (like determining shipping eligibility)
    """
    price: Int! @external
    
    """
    Current stock quantity - managed by Inventory subgraph
    """
    stock: Int!
    
    """
    Warehouse location where the product is stored
    """
    warehouseLocation: String!
    
    """
    Shipping weight including packaging - overrides Products subgraph
    @override - This field overrides the weight field from the Products subgraph.
                We provide a more accurate weight that includes packaging materials.
    """
    weight: Float! @override(from: "products")
    
    """
    Computed field indicating if product can be shipped
    @requires - This field requires both 'price' (external) and 'stock' (local)
                to determine shipping eligibility. Products under $10 or out of stock
                cannot be shipped due to business rules.
    """
    isShippable: Boolean! @requires(fields: "price stock")
    
    """
    Estimated shipping cost based on weight and location
    @requires - Requires 'weight' field to calculate shipping cost
    """
    estimatedShippingCost: Int! @requires(fields: "weight")
  }

  type Query {
    """
    Get inventory status for all products
    """
    inventory: [Product!]!
    
    """
    Get inventory for a specific product
    """
    productInventory(id: ID!): Product
    
    """
    Get products that are low in stock (less than 10 units)
    """
    lowStockProducts: [Product!]!
  }
`;

module.exports = typeDefs;

