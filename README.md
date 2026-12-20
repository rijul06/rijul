# rijul

## Mahakaal Realtors 3D

[Open the live website](https://mahakaal-realtors.convivialounce16.chatgpt.site/) · [Browse the project](./mahakaal-realtors/) · [Broker inbox](https://mahakaal-realtors.convivialounce16.chatgpt.site/inbox)

The website serves Ashoka Nursery, Sector 9, Karnal. Scroll to move around the villa or use the camera controls to switch views. The property cards are examples. Visitors can request a callback or submit a property for broker review.

| Project area | Source |
| --- | --- |
| Homepage, filters and enquiries | [Page](./mahakaal-realtors/app/page.tsx) |
| Scroll animation and camera controls | [Backdrop](./mahakaal-realtors/app/Backdrop.tsx) |
| 3D villa and pool | [Three.js scene](./mahakaal-realtors/app/villa.js) |
| 3D fallback | [CSS perspective renderer](./mahakaal-realtors/app/architecture.js) |
| Styles and textures | [CSS](./mahakaal-realtors/app/globals.css) · [Assets](./mahakaal-realtors/public/) |
| Broker tools | [Inbox](./mahakaal-realtors/app/inbox/) · [API](./mahakaal-realtors/app/api/) |
| Database | [Schema](./mahakaal-realtors/db/schema.ts) · [Migrations](./mahakaal-realtors/drizzle/) |

See [setup and hosting instructions](./mahakaal-realtors/README.md) to run the project. The inbox requires the owner's sign-in. The repository contains no customer data or production credentials.
