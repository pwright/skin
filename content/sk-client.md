## What it is

The client application is any process that opens a connection to an exposed service. It needs no Skupper SDK or awareness — it connects to a local address as normal.

> **Why this matters:** Skupper's value is transparency. Existing clients work without modification; only the Listener address changes, not the application code.

## Key facts

- Connects to the Listener's local host and port.
- Unaware that the target workload may be in a different site, cluster, or cloud.
- Supported protocols depend on what the Listener and Connector are configured for (TCP, HTTP, etc.).
