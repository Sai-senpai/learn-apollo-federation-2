/**
 * Users Subgraph Resolvers
 * 
 * This file contains resolvers for the Users subgraph, including:
 * - Query resolvers for fetching users
 * - Reference resolver for federation (enables other subgraphs to reference users)
 */

// Mock user data
const users = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com' },
];

const resolvers = {
  Query: {
    /**
     * Fetch all users
     */
    users: () => users,
    
    /**
     * Fetch a specific user by ID
     */
    user: (_, { id }) => users.find(user => user.id === id),
  },

  User: {
    /**
     * Reference resolver for federation
     * 
     * This resolver is called when other subgraphs need to resolve a User entity
     * by its key (id). This is essential for federation to work - it allows other
     * subgraphs to reference users and have them resolved back to this subgraph.
     * 
     * The __resolveReference function receives an object with the key fields
     * and should return the complete User object.
     */
    __resolveReference: (reference) => {
      console.log(`[Users] Resolving user reference for ID: ${reference.id}`);
      return users.find(user => user.id === reference.id);
    },
  },
};

module.exports = resolvers;

