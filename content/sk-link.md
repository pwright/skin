## What it is

An Inter-Site Link is a mutual-TLS tunnel between two Skupper routers. It is established using a one-time claim token and persists for the lifetime of the network connection.

> **Why this matters:** Links are the only way traffic crosses site boundaries. Without a link, two sites are completely isolated from each other regardless of routing configuration.

## Key facts

- Created by generating a token on one side and redeeming it on the other.
- Uses mTLS for both authentication and encryption.
- A single link carries all routing-key traffic between the two sites.
