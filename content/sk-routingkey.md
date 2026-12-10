## What it is

A Routing Key is a plain string — typically a service name — that pairs a Listener with a Connector. The router uses it to stitch traffic flows across sites without any IP-level routing.

> **Why this matters:** The routing key is what makes multi-site service discovery work. It decouples the client's view (local address) from the workload's location (any site).

## Key facts

- Both the Listener and the Connector must declare the same routing key.
- The key is scoped to the application network, not to any single site.
- Multiple Connectors can share a key, and the router will load-balance across them.
