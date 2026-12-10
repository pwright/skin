## What it is

The client application connects to the MKL's local host and port. It needs no Skupper SDK — from the client's perspective it is making a plain TCP or HTTP connection.

> **Why this matters:** The MKL is transparent to clients. Existing applications work without modification; only the target address changes.

## Key facts

- Connects to the MKL endpoint's host and port.
- Unaware of routing keys, routing strategy, or which workload serves it.
- Supported protocols depend on what the MKL and Connectors are configured for.
