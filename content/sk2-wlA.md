## What it is

Workload A is the target application for connections routed via Key A. It receives traffic from Connector A as plain TCP — no Skupper code required.

> **Why this matters:** Workload A stays unmodified. The entire MKL, strategy, and routing-key layer is invisible to it.

## Key facts

- Identified to Skupper via Connector A's `host`/`port` or a pod selector.
- Only receives traffic when the routing strategy selects Key A.
- Can be scaled or redeployed independently; Connector A re-resolves automatically.
