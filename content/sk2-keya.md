## What it is

Routing Key A is a plain string identifier shared between the MKL (which listens for it) and Connector A (which declares it). The router uses it to stitch the two endpoints together.

> **Why this matters:** The routing key is the contract between the listener side and the connector side. Changing either without updating the other breaks the path.

## Key facts

- Declared in both the MKL config and Connector A's config.
- Scoped to the application network, not to any single site.
- When the routing strategy selects Key A, the connection is forwarded to Connector A.
