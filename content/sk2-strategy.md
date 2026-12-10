## What it is

The routing strategy is a policy embedded in the MKL that decides, per incoming connection, which routing key to use. Supported modes are **priority** (try key A first, fall back to B) and **weighted** (distribute traffic by percentage).

> **Why this matters:** The strategy is what gives the MKL its intelligence — it turns a static listener into an active traffic-shaping component without touching the client or the workload.

## Key facts

- **Priority mode:** routes all traffic to the first available key; fails over to the next.
- **Weighted mode:** splits traffic proportionally across keys (e.g. 80 / 20).
- The decision is per-connection, not per-request.
