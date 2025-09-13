const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { ApolloGateway, IntrospectAndCompose } = require('@apollo/gateway');

/**
 * Apollo Federation 2 Gateway
 * 
 * This gateway composes all four subgraphs into a single supergraph:
 * 
 * 1. Users Subgraph (port 4001) - Demonstrates @key, @inaccessible, @tag
 * 2. Products Subgraph (port 4002) - Demonstrates @key, @shareable, @tag  
 * 3. Reviews Subgraph (port 4003) - Demonstrates @requires, @provides
 * 4. Inventory Subgraph (port 4004) - Demonstrates @external, @requires, @override
 * 
 * The gateway automatically handles:
 * - Schema composition and validation
 * - Query planning across subgraphs
 * - Field resolution coordination
 * - Federation directive processing
 */

async function startGateway() {
  // Configure the gateway with all subgraph endpoints
  const gateway = new ApolloGateway({
    supergraphSdl: new IntrospectAndCompose({
      subgraphs: [
        {
          name: 'users',
          url: 'http://localhost:4001/graphql',
        },
        {
          name: 'products', 
          url: 'http://localhost:4002/graphql',
        },
        {
          name: 'reviews',
          url: 'http://localhost:4003/graphql',
        },
        {
          name: 'inventory',
          url: 'http://localhost:4004/graphql',
        },
      ],
    }),
    // Enable debug mode to see query planning
    debug: true,
  });

  const app = express();

  const server = new ApolloServer({
    gateway,
    // Disable subscriptions for this example
    subscriptions: false,
    // Enable introspection and playground for development
    introspection: true,
    playground: true,
    // Add context for debugging
    context: ({ req }) => ({
      // Add any context you need here
      headers: req.headers,
    }),
    // Add formatting for better error messages
    formatError: (error) => {
      console.error('Gateway Error:', error);
      return error;
    },
    // Add plugins for logging query plans
    plugins: [
      {
        requestDidStart() {
          return {
            didResolveOperation({ request, operationName }) {
              console.log(`\n🔍 Executing operation: ${operationName || 'Anonymous'}`);
              console.log(`📝 Query: ${request.query}`);
            },
            willSendResponse({ response }) {
              if (response.errors) {
                console.log('❌ Response contained errors:', response.errors);
              } else {
                console.log('✅ Query executed successfully');
              }
            },
          };
        },
      },
    ],
  });

  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  const PORT = process.env.PORT || 4000;

  app.listen(PORT, () => {
    console.log(`\n🚀 Apollo Federation Gateway ready!`);
    console.log(`📍 GraphQL endpoint: http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`🎮 GraphQL Playground: http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`\n📊 Composed subgraphs:`);
    console.log(`   • Users (4001) - @key, @inaccessible, @tag`);
    console.log(`   • Products (4002) - @key, @shareable, @tag`);
    console.log(`   • Reviews (4003) - @requires, @provides`);
    console.log(`   • Inventory (4004) - @external, @requires, @override`);
    console.log(`\n💡 Try these example queries:`);
    console.log(`\n   1. Basic product query:`);
    console.log(`   query { products { id name price } }`);
    console.log(`\n   2. Product with inventory (@external, @requires):`);
    console.log(`   query { products { id name price stock isShippable } }`);
    console.log(`\n   3. Reviews with user info (@provides):`);
    console.log(`   query { reviews { id rating author { username } } }`);
    console.log(`\n   4. Review summary (@requires):`);
    console.log(`   query { reviews { id reviewSummary } }`);
    console.log(`\n   5. Override demonstration (weight from inventory):`);
    console.log(`   query { products { id name weight } }`);
    console.log(`\n   Note: The email field is @inaccessible and won't appear in the schema!`);
  });
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gateway...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gateway...');
  process.exit(0);
});

startGateway().catch(error => {
  console.error('❌ Error starting gateway:', error);
  process.exit(1);
});

