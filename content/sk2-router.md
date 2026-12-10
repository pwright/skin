## What it is

The Skupper router is the core data-plane process running in each site. It speaks AMQP 1.0 and handles all traffic forwarding, including connections that arrive via a MultiKeyListener.

> **Why this matters:** The router is what makes Skupper transparent — the MKL registers its endpoint here, and the router stitches it to whichever Connector the routing strategy selects.

## Key facts

- One router per site.
- Communicates with peer routers over mTLS Inter-Site Links.
- Hosts MKL endpoints and delivers traffic to Connectors.
