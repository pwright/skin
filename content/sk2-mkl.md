## What it is

A MultiKeyListener (MKL) exposes a single local endpoint and can serve multiple routing keys. It applies a routing strategy to decide which key — and therefore which Connector — handles each incoming connection.

> **Why this matters:** Without an MKL you would need one Listener per routing key, each on a separate port. The MKL collapses this into one endpoint with policy-driven selection.

## Key facts

- One listening endpoint, multiple routing keys (e.g. A, B, ...).
- Uses a routing strategy (priority or weighted) to select a key per connection.
- Forwards each connection to the Connector that declares the selected key.
