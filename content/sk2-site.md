## What it is

A site is a logical network boundary — a Kubernetes namespace or Docker network — where Skupper is deployed.

> **Why this matters:** Every Skupper component lives inside a site. Without a site there is no router to host a MKL, connectors, or links.

## Key facts

- One router per site.
- Sites link to peers via Inter-Site Links.
- Site names are unique within the application network.
