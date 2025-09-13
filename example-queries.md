# Example GraphQL Queries

This file contains example queries to test all Federation 2 directives in the learning project.

## 🔑 @key Directive Examples

### Basic Entity Queries
```graphql
# Query users by their key field (id)
query GetUsers {
  users {
    id
    name
    # Note: email field is @inaccessible and won't be available
  }
}

# Query products by their key field (id)  
query GetProducts {
  products {
    id
    name
    price
    weight
  }
}
```

## 🚫 @inaccessible Directive Examples

```graphql
# This query will work - email is not accessible in supergraph
query AccessibleUserFields {
  users {
    id
    name
    # email  # ❌ This field won't be available in the schema
  }
}

# Try this in GraphQL Playground - you'll see email is not in the schema
```

## 🏷️ @tag Directive Examples

```graphql
# Fields tagged with @tag(name: "shipping") 
query ShippingRelatedFields {
  products {
    id
    name
    weight  # Tagged as "shipping"
  }
}

# Fields tagged with @tag(name: "personal-data") are @inaccessible
# so they won't appear in the supergraph schema
```

## 🤝 @shareable Directive Examples

```graphql
# Price field is @shareable - can be resolved by multiple subgraphs
query ShareablePrice {
  products {
    id
    name
    price  # This field is marked as @shareable
  }
}
```

## 📋 @requires Directive Examples

```graphql
# reviewSummary requires both 'rating' and 'content' fields
query ReviewSummaryRequires {
  reviews {
    id
    rating      # Required for reviewSummary
    content     # Required for reviewSummary  
    reviewSummary  # Computed field using @requires
  }
}

# isShippable requires both 'price' (external) and 'stock' fields
query ShippableProducts {
  products {
    id
    name
    price       # External field, required for isShippable
    stock       # Local field, required for isShippable
    isShippable # Computed field using @requires
  }
}

# estimatedShippingCost requires 'weight' field
query ShippingCosts {
  products {
    id
    name
    weight              # Required for estimatedShippingCost
    estimatedShippingCost  # Computed field using @requires
  }
}
```

## 🎁 @provides Directive Examples

```graphql
# When querying reviews, the author field provides username
query ReviewsWithProvidedUsername {
  reviews {
    id
    rating
    content
    author {
      username  # Provided by Reviews subgraph via @provides
    }
  }
}

# This is more efficient than separate queries because Reviews
# provides the username without needing to call Users subgraph
```

## 🌐 @external Directive Examples

```graphql
# Inventory subgraph uses external 'price' field from Products
query ExternalFieldUsage {
  products {
    id
    name
    price       # Defined in Products, used as @external in Inventory
    stock       # Defined in Inventory
    isShippable # Computed in Inventory using external price + local stock
  }
}
```

## 🔄 @override Directive Examples

```graphql
# Weight field is overridden by Inventory subgraph
query OverriddenWeight {
  products {
    id
    name
    weight  # Originally from Products, overridden by Inventory
            # Inventory provides shipping weight (includes packaging)
  }
}
```

## 🎯 Complex Federation Queries

### Complete Product Information
```graphql
query CompleteProductInfo {
  products {
    # Basic product info (Products subgraph)
    id
    name
    price
    
    # Inventory info (Inventory subgraph)
    stock
    warehouseLocation
    weight  # Overridden by Inventory
    
    # Computed fields demonstrating @requires
    isShippable           # Requires price + stock
    estimatedShippingCost # Requires weight
  }
}
```

### Reviews with All Federation Features
```graphql
query CompleteReviewInfo {
  reviews {
    # Basic review info
    id
    rating
    content
    
    # Computed field with @requires
    reviewSummary  # Requires rating + content
    
    # User info with @provides
    author {
      id
      username  # Provided by Reviews subgraph
    }
    
    # Product reference
    product {
      id
      name
      price
    }
  }
}
```

### Cross-Subgraph Query
```graphql
query CrossSubgraphQuery {
  # Users data
  users {
    id
    name
  }
  
  # Products with inventory
  products {
    id
    name
    price
    stock
    isShippable
    weight  # Overridden weight
  }
  
  # Reviews connecting users and products
  reviews {
    id
    rating
    reviewSummary
    author {
      username  # Provided field
    }
    product {
      name
    }
  }
  
  # Inventory-specific queries
  lowStockProducts {
    id
    name
    stock
    warehouseLocation
  }
}
```

## 🔍 Testing Federation Behavior

### Test @requires Dependencies
```graphql
# This query will ensure rating and content are fetched before reviewSummary
query TestRequires {
  reviews {
    reviewSummary  # Gateway will automatically fetch rating + content first
  }
}
```

### Test @provides Optimization  
```graphql
# This query benefits from @provides - username comes with review resolution
query TestProvides {
  reviews {
    author {
      username  # Efficiently provided by Reviews subgraph
    }
  }
}
```

### Test @override Behavior
```graphql
# Weight comes from Inventory (override) not Products (original)
query TestOverride {
  products {
    weight  # Resolved by Inventory subgraph
  }
}
```

## 🚨 Error Testing

### Try Accessing @inaccessible Fields
```graphql
# This will fail - email is not accessible
query TryInaccessibleField {
  users {
    id
    name
    email  # ❌ Field not available in supergraph
  }
}
```

### Missing @requires Dependencies
The gateway automatically handles @requires dependencies, but you can observe
the behavior by checking the network tab or server logs to see the order
of field resolution.

## 💡 Performance Testing

### Efficient vs Inefficient Queries

**Efficient** (uses @provides):
```graphql
query EfficientQuery {
  reviews {
    author {
      username  # Provided by Reviews, no extra round trip
    }
  }
}
```

**Less Efficient** (without @provides):
```graphql
query LessEfficientQuery {
  reviews {
    author {
      id
      name  # Would require separate call to Users subgraph
    }
  }
}
```

## 🎮 Interactive Testing

1. **Open GraphQL Playground**: http://localhost:4000/graphql
2. **Explore the Schema**: Use the "Docs" tab to see how directives affect the composed schema
3. **Run Queries**: Copy and paste these examples to see federation in action
4. **Check Logs**: Watch the console output to see how queries are planned and executed
5. **Experiment**: Modify queries to understand directive behavior

## 📊 Monitoring Query Execution

Watch the console logs when running queries to see:
- Which subgraphs are called
- How @requires dependencies are resolved
- When @provides optimizations are used
- How @override affects field resolution
- Query planning and execution flow

Happy testing! 🚀

