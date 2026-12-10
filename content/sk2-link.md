## What it is

An Inter-Site Link is a mutual-TLS tunnel between two Skupper routers. It carries all routing-key traffic between sites, including MKL connections destined for remote Connectors.

> **Why this matters:** Without a link, the MKL's routing strategy can only select Connectors in the same site. Links extend the reach to workloads running anywhere.

## Key facts

- Established with a one-time claim token.
- One link carries traffic for all routing keys shared between the two sites.
- Links are directional for setup but bidirectional for traffic.
