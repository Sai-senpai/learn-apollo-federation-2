# Apollo Federation 2 Learning Project

A comprehensive learning project demonstrating all important Apollo Federation 2 directives through a mini e-commerce system with 4 subgraphs and a gateway.

## 🎯 Learning Objectives

This project demonstrates every major Federation 2 directive with detailed comments explaining their purpose and usage:

- **@key** - Define entity keys for federation
- **@requires** - Specify field dependencies  
- **@provides** - Optimize queries by providing additional data
- **@shareable** - Allow multiple subgraphs to resolve the same field
- **@override** - Override field resolution from another subgraph
- **@external** - Reference fields from other subgraphs
- **@tag** - Add metadata for documentation and tooling
- **@inaccessible** - Hide fields from the supergraph schema

## 🏗️ Architecture

### Subgraphs

1. **Users Subgraph** (Port 4001)
   - Manages user data
   - **Demonstrates**: `@key`, `@inaccessible`, `@tag`
   - **Entity**: User with id, name, email (email is inaccessible)

2. **Products Subgraph** (Port 4002)  
   - Manages product catalog
   - **Demonstrates**: `@key`, `@shareable`, `@tag`
   - **Entity**: Product with id, name, price (shareable), weight (tagged)

3. **Reviews Subgraph** (Port 4003)
   - Manages product reviews
   - **Demonstrates**: `@requires`, `@provides`
   - **Entity**: Review with computed fields requiring dependencies

4. **Inventory Subgraph** (Port 4004)
   - Manages stock and shipping
   - **Demonstrates**: `@external`, `@requires`, `@override`
   - **Extends**: Product with stock, shipping info, and weight override

### Gateway (Port 4000)
- Composes all subgraphs into a unified supergraph
- Handles query planning and execution across services
- Provides GraphQL Playground for testing

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start all services:**
   ```bash
   # Option 1: Start all services concurrently (recommended)
   npm run dev
   
   # Option 2: Start services individually in separate terminals
   npm run start:users     # Terminal 1
   npm run start:products  # Terminal 2  
   npm run start:reviews   # Terminal 3
   npm run start:inventory # Terminal 4
   npm run start:gateway   # Terminal 5
   ```

3. **Access the Gateway:**
   - GraphQL Playground: http://localhost:4000/graphql
   - The playground provides schema exploration and query testing

## 📝 Example Queries

### 1. Basic Product Query
```graphql
query BasicProducts {
  products {
    id
    name
    price
  }
}
```

### 2. Product with Inventory (@external, @requires)
```graphql
query ProductsWithInventory {
  products {
    id
    name
    price
    stock
    isShippable  # Requires price (external) and stock
    estimatedShippingCost  # Requires weight
  }
}
```

### 3. Reviews with User Info (@provides)
```graphql
query ReviewsWithUsers {
  reviews {
    id
    rating
    content
    author {
      username  # Provided by Reviews subgraph
    }
  }
}
```

### 4. Review Summary (@requires)
```graphql
query ReviewSummaries {
  reviews {
    id
    reviewSummary  # Requires rating and content fields
  }
}
```

### 5. Weight Override Demonstration
```graphql
query ProductWeights {
  products {
    id
    name
    weight  # Resolved by Inventory subgraph (overrides Products)
  }
}
```

### 6. Complex Federated Query
```graphql
query ComplexQuery {
  products {
    id
    name
    price
    weight  # From Inventory (@override)
    stock
    isShippable  # Computed field (@requires price, stock)
    warehouseLocation
  }
  reviews {
    id
    rating
    reviewSummary  # @requires rating, content
    author {
      username  # @provides from Reviews
    }
    product {
      name
    }
  }
}
```

## 🔍 Federation Directives Explained

### @key
```graphql
type User @key(fields: "id") {
  id: ID!
  name: String!
}
```
Defines the primary key for an entity, enabling other subgraphs to reference and extend it.

### @inaccessible  
```graphql
type User @key(fields: "id") {
  email: String! @inaccessible
}
```
Hides fields from the composed supergraph schema. The email field won't appear in the gateway's schema.

### @tag
```graphql
type Product {
  weight: Float! @tag(name: "shipping")
}
```
Adds metadata tags for documentation and tooling. Useful for categorizing fields.

### @shareable
```graphql
type Product {
  price: Int! @shareable
}
```
Allows multiple subgraphs to define and resolve the same field. Useful for data that multiple services can provide.

### @requires
```graphql
type Product {
  isShippable: Boolean! @requires(fields: "price stock")
}
```
Specifies that a field requires other fields to be resolved first. The gateway ensures dependencies are satisfied.

### @provides
```graphql
type Review {
  author: User! @provides(fields: "username")
}
```
Indicates that resolving this field also provides additional data, optimizing query execution.

### @external
```graphql
type Product @key(fields: "id") {
  price: Int! @external
}
```
Declares fields defined in other subgraphs but needed for local computation.

### @override
```graphql
type Product {
  weight: Float! @override(from: "products")
}
```
Overrides field resolution from another subgraph. The Inventory service provides more accurate weight data.

## 🛠️ Development

### Project Structure
```
learn-federation-2/
├── package.json              # Root package with scripts
├── gateway/                  # Apollo Gateway
│   ├── package.json
│   └── index.js
└── services/
    ├── users/               # Users subgraph
    │   ├── package.json
    │   ├── schema.js
    │   ├── resolvers.js
    │   └── index.js
    ├── products/            # Products subgraph  
    ├── reviews/             # Reviews subgraph
    └── inventory/           # Inventory subgraph
```

### Individual Service URLs
- Users: http://localhost:4001/graphql
- Products: http://localhost:4002/graphql  
- Reviews: http://localhost:4003/graphql
- Inventory: http://localhost:4004/graphql
- Gateway: http://localhost:4000/graphql

### Debugging
Each service includes detailed console logging to show:
- When fields are resolved
- Which directives are being processed
- Cross-subgraph reference resolution
- Query planning and execution

## 📚 Learning Notes

### Key Concepts Demonstrated

1. **Entity Federation**: How entities are shared and extended across subgraphs
2. **Query Planning**: How the gateway plans queries across multiple services  
3. **Field Resolution**: How fields are resolved from different subgraphs
4. **Dependency Management**: How @requires ensures proper field resolution order
5. **Performance Optimization**: How @provides reduces round trips
6. **Schema Composition**: How directives affect the final supergraph schema

### Best Practices Shown

- Comprehensive commenting explaining each directive's purpose
- Realistic business logic demonstrating practical use cases
- Proper error handling and logging
- Clear separation of concerns between subgraphs
- Efficient query patterns using federation features

## 🎓 Next Steps

After exploring this project, consider:

1. **Experiment** with different query patterns
2. **Modify** the business logic to see how directives behave
3. **Add** new fields and entities to practice federation concepts
4. **Explore** Apollo Studio for production monitoring and management
5. **Learn** about advanced topics like subscriptions and custom directives

## 📖 Resources

- [Apollo Federation Documentation](https://www.apollographql.com/docs/federation/)
- [Federation 2 Specification](https://specs.apollo.dev/federation/v2.3/)
- [Apollo Gateway Documentation](https://www.apollographql.com/docs/apollo-server/federation/gateway/)

---

Happy learning! 🚀 This project provides a solid foundation for understanding Apollo Federation 2 and building distributed GraphQL architectures.

