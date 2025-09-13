const { gql } = require('apollo-server-express');

/**
 * Products Subgraph Schema
 * 
 * This schema demonstrates several Federation 2 directives:
 * 
 * @key - Defines the primary key for the Product entity, enabling it to be referenced
 *        and extended by other subgraphs. The "id" field serves as the unique identifier.
 * 
 * @shareable - Marks the price field as shareable, meaning multiple subgraphs can
 *             define and resolve this field. This is useful when multiple services
 *             need to provide the same data (e.g., pricing from different sources).
 * 
 * @tag - Adds metadata tags to fields for documentation and tooling purposes.
 *       The "shipping" tag on weight helps identify shipping-related fields.
 */
const typeDefs = gql`
  extend schema
    @link(url: "https://specs.apollo.dev/federation/v2.3"
          import: ["@key", "@shareable", "@tag"])

  """
  Product entity with federation directives demonstration
  """
  type Product @key(fields: "id") {
    """
    Unique identifier for the product - serves as the primary key for federation
    """
    id: ID!
    
    """
    Product name - publicly accessible
    """
    name: String!
    
    """
    Product price in cents
    @shareable - This field is marked as shareable, allowing other subgraphs to also
                 define and resolve this field. Useful when multiple services might
                 provide pricing information (e.g., base price vs. discounted price).
    """
    price: Int! @shareable
    
    """
    Product weight in grams
    @tag - Tagged as "shipping" to identify fields related to shipping calculations
    Note: This field will be overridden by the Inventory subgraph using @override
    """
    weight: Float! @tag(name: "shipping")
  }

  type Query {
    """
    Fetch all products
    """
    products: [Product!]!
    
    """
    Fetch a specific product by ID
    """
    product(id: ID!): Product
  }
`;

module.exports = typeDefs;

