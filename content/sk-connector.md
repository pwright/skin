## What it is

A Connector is a Skupper resource that binds a routing key to a local workload. When the router receives traffic for that key it forwards the connection to the workload's host and port.

> **Why this matters:** The Connector is the egress point. Without it, traffic arriving at the router has nowhere to go — the routing key resolves to nothing.

## Key facts

- Configured with a `routingKey`, a `host`, and a `port` pointing at the workload.
- Lives in the same site as the target workload.
- Can use a Kubernetes selector to track pod IP changes automatically.
