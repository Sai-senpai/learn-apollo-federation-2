const { gql } = require('apollo-server-express');

/**
 * Reviews Subgraph Schema
 * 
 * This schema demonstrates several Federation 2 directives:
 * 
 * @requires - Used on the reviewSummary field to indicate that it requires other fields
 *            (rating and content) to be resolved first. This ensures the gateway fetches
 *            the required fields before attempting to resolve reviewSummary.
 * 
 * @provides - Used to indicate that when resolving a Review, this subgraph can also
 *            provide additional User information (username). This optimizes queries by
 *            reducing the number of round trips to other subgraphs.
 * 
 * @external - Used to declare fields that are defined in other subgraphs but needed
 *            for computation in this subgraph.
 */
const typeDefs = gql`
  extend schema
    @link(url: "https://specs.apollo.dev/federation/v2.3"
          import: ["@key", "@requires", "@provides", "@external"])

  """
  User entity extension - we extend User to add a username field that we can provide
  """
  type User @key(fields: "id") {
    id: ID!
    
    """
    Username derived from the user's name - provided by Reviews subgraph
    This demonstrates @provides - when a Review is queried, we can provide
    this additional User information without requiring a separate call to Users subgraph
    """
    username: String!
  }

  """
  Product entity extension - we reference products but don't add new fields
  """
  type Product @key(fields: "id") {
    id: ID!
  }

  """
  Review entity demonstrating federation directives
  """
  type Review {
    """
    Unique identifier for the review
    """
    id: ID!
    
    """
    Rating given in the review (1-5 stars)
    """
    rating: Int!
    
    """
    Review content/text
    """
    content: String!
    
    """
    User who wrote the review
    @provides - When resolving this field, we provide additional User.username
                information, optimizing queries that need both review and username
    """
    author: User! @provides(fields: "username")
    
    """
    Product being reviewed
    """
    product: Product!
    
    """
    Computed review summary based on rating and content
    @requires - This field requires both 'rating' and 'content' fields to be resolved
                first before this field can be computed. The gateway ensures these
                dependencies are satisfied before calling the resolver.
    """
    reviewSummary: String! @requires(fields: "rating content")
  }

  type Query {
    """
    Fetch all reviews
    """
    reviews: [Review!]!
    
    """
    Fetch reviews for a specific product
    """
    reviewsForProduct(productId: ID!): [Review!]!
    
    """
    Fetch reviews by a specific user
    """
    reviewsByUser(userId: ID!): [Review!]!
  }
`;

module.exports = typeDefs;

