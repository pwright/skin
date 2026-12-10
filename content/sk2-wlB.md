## What it is

Workload B is the target application for connections routed via Key B. It mirrors Workload A's role but serves a different routing path.

> **Why this matters:** Having Workload B in a separate site (or even a separate cloud) is what makes the MKL pattern useful for failover and geographic routing.

## Key facts

- Identified to Skupper via Connector B's `host`/`port` or a pod selector.
- Only receives traffic when the routing strategy selects Key B.
- Completely independent of Workload A — different site, different team, different deployment cadence.
