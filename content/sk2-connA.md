## What it is

Connector A is a Skupper resource in the workload site that declares Routing Key A and forwards matching connections to Workload A.

> **Why this matters:** Without Connector A, Routing Key A resolves to nothing — traffic selected by the strategy for Key A has nowhere to land.

## Key facts

- Declares `routingKey: A` and points at Workload A's host and port.
- Lives in the same site as Workload A.
- Can use a Kubernetes selector to track pod IP changes automatically.
