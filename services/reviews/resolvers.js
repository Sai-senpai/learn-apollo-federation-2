/**
 * Reviews Subgraph Resolvers
 * 
 * This file contains resolvers for the Reviews subgraph, including:
 * - Query resolvers for fetching reviews
 * - Field resolvers demonstrating @requires and @provides functionality
 * - Reference resolvers for federated entities
 */

// Mock review data
const reviews = [
  {
    id: '1',
    rating: 5,
    content: 'Excellent sound quality and comfortable to wear for long periods.',
    authorId: '1', // Alice
    productId: '1', // Wireless Headphones
  },
  {
    id: '2',
    rating: 4,
    content: 'Good protection for my phone, fits perfectly.',
    authorId: '2', // Bob
    productId: '2', // Smartphone Case
  },
  {
    id: '3',
    rating: 3,
    content: 'Cable works fine but feels a bit flimsy.',
    authorId: '3', // Charlie
    productId: '3', // USB-C Cable
  },
  {
    id: '4',
    rating: 5,
    content: 'Amazing headphones! Crystal clear audio and great battery life.',
    authorId: '2', // Bob
    productId: '1', // Wireless Headphones
  },
];

// Mock user data for username generation (in a real app, this might come from a database)
const userNames = {
  '1': 'Alice Johnson',
  '2': 'Bob Smith',
  '3': 'Charlie Brown',
};

const resolvers = {
  Query: {
    /**
     * Fetch all reviews
     */
    reviews: () => {
      console.log('[Reviews] Fetching all reviews');
      return reviews;
    },
    
    /**
     * Fetch reviews for a specific product
     */
    reviewsForProduct: (_, { productId }) => {
      console.log(`[Reviews] Fetching reviews for product: ${productId}`);
      return reviews.filter(review => review.productId === productId);
    },
    
    /**
     * Fetch reviews by a specific user
     */
    reviewsByUser: (_, { userId }) => {
      console.log(`[Reviews] Fetching reviews by user: ${userId}`);
      return reviews.filter(review => review.authorId === userId);
    },
  },

  Review: {
    /**
     * Resolve the author (User) for a review
     * This demonstrates @provides - we return a User reference that includes username
     */
    author: (review) => {
      console.log(`[Reviews] Resolving author for review ${review.id} - providing username`);
      return { 
        __typename: 'User', 
        id: review.authorId,
        // We provide the username here, demonstrating @provides
        username: userNames[review.authorId]?.split(' ')[0].toLowerCase() || 'unknown'
      };
    },

    /**
     * Resolve the product for a review
     */
    product: (review) => {
      console.log(`[Reviews] Resolving product reference for review ${review.id}`);
      return { __typename: 'Product', id: review.productId };
    },

    /**
     * Resolve review summary - demonstrates @requires
     * 
     * This field requires both 'rating' and 'content' to be resolved first.
     * The gateway ensures these fields are available before calling this resolver.
     */
    reviewSummary: (review) => {
      console.log(`[Reviews] Computing reviewSummary for review ${review.id} (requires rating: ${review.rating}, content length: ${review.content.length})`);
      
      // This computation depends on both rating and content fields
      const stars = '⭐'.repeat(review.rating);
      const contentPreview = review.content.length > 50 
        ? review.content.substring(0, 50) + '...' 
        : review.content;
      
      return `${stars} "${contentPreview}"`;
    },
  },

  User: {
    /**
     * Reference resolver for User entity
     * This is called when other subgraphs reference a User
     */
    __resolveReference: (reference) => {
      console.log(`[Reviews] Resolving User reference for ID: ${reference.id}`);
      return {
        id: reference.id,
        username: userNames[reference.id]?.split(' ')[0].toLowerCase() || 'unknown'
      };
    },

    /**
     * Username field resolver - demonstrates @provides
     * This field is provided when resolving Review.author
     */
    username: (user) => {
      console.log(`[Reviews] Resolving username for user ${user.id}`);
      return userNames[user.id]?.split(' ')[0].toLowerCase() || 'unknown';
    },
  },

  Product: {
    /**
     * Reference resolver for Product entity
     * This is called when other subgraphs reference a Product
     */
    __resolveReference: (reference) => {
      console.log(`[Reviews] Resolving Product reference for ID: ${reference.id}`);
      return { id: reference.id };
    },
  },
};

module.exports = resolvers;

