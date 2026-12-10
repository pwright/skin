## What it is

The Skupper router is the core data-plane process running in each site. It speaks AMQP 1.0 and handles all traffic forwarding between services across the network.

> **Why this matters:** The router is what makes Skupper transparent — services talk to local addresses, and the router silently moves bytes to wherever the target actually lives.

## Key facts

- One router per site, managed by the Skupper controller.
- Communicates with peer routers over Inter-Site Links (mTLS).
- Hosts Listener endpoints and delivers traffic to Connectors.
