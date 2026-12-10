## What it is

The workload is the target application — a pod, a service, or a container — that ultimately receives the forwarded connection. It requires no Skupper changes.

> **Why this matters:** Workloads stay unmodified. Skupper handles the network layer entirely, so teams can expose existing services without touching application code.

## Key facts

- Identified to Skupper via the Connector's `host`/`port` or a pod selector.
- Receives connections as plain TCP (or HTTP) from the Connector — no special protocol.
- Can be scaled or redeployed independently; the Connector re-resolves the target automatically.
