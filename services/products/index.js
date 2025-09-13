const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { buildSubgraphSchema } = require('@apollo/subgraph');

const typeDefs = require('./schema');
const resolvers = require('./resolvers');

async function startServer() {
  const app = express();
  
  // Build the federated subgraph schema
  const schema = buildSubgraphSchema({
    typeDefs,
    resolvers,
  });

  const server = new ApolloServer({
    schema,
    // Enable introspection and playground for development
    introspection: true,
    playground: true,
  });

  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });

  const PORT = process.env.PORT || 4002;
  
  app.listen(PORT, () => {
    console.log(`🚀 Products subgraph ready at http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`📊 Demonstrates: @key, @shareable, @tag directives`);
  });
}

startServer().catch(error => {
  console.error('Error starting Products subgraph:', error);
  process.exit(1);
});

