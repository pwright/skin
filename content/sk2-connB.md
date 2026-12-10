## What it is

Connector B is the counterpart to Connector A for the second routing key. It declares Routing Key B and forwards matching connections to Workload B.

> **Why this matters:** Connector B is what makes the second path real. The routing strategy can select Key B, but without Connector B the connection would fail.

## Key facts

- Declares `routingKey: B` and points at Workload B's host and port.
- Can live in the same site as Connector A or in a completely separate site.
- Independent lifecycle from Connector A — it can be deployed, scaled, or removed without affecting Key A traffic.
