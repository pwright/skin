## What it is

Routing Key B is the second string identifier registered with the MKL. It pairs with Connector B in the same way Key A pairs with Connector A.

> **Why this matters:** Having a second key lets the MKL route to a completely independent workload or site — enabling failover, canary, or geo-routing patterns from a single client endpoint.

## Key facts

- Declared in both the MKL config and Connector B's config.
- Selected when the routing strategy chooses Key B (e.g. lower priority or weighted share).
- Independent of Key A — Connector B and Workload B can be in a different site entirely.
