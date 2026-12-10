## What it is

A Listener is a Skupper resource that opens a local port on the router's host and accepts client connections. It declares a routing key that the router uses to find the matching Connector.

> **Why this matters:** The Listener is the ingress point. Without it, clients have no local address to connect to and traffic cannot enter the Skupper network.

## Key facts

- Configured with a `routingKey`, a `host`, and a `port`.
- Lives in the same site as the client application.
- Each Listener maps to exactly one routing key; multiple Listeners can share a key for load balancing.
