## What it is

A site is a logical network boundary — a Kubernetes namespace or a Docker network — where Skupper is deployed. Sites are the fundamental unit of the application network.

> **Why this matters:** Every other Skupper component lives inside a site. Without a site, there is no router to attach links, listeners, or connectors to.

## Key facts

- One router per site.
- Sites are identified by name within the network.
- A site can link to multiple other sites.
