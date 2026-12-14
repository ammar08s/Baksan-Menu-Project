# Baksan Digital Menu — Technical Design

**Status:** Core technical design approved; implementation details may be refined during development  
**Scope:** Demo for two branches; implementation details may be refined as the project is built.

## 1. Application shape

Use a modular monolith:

- One React + TypeScript single-page frontend scaffolded with Vite.
- One Node.js + Express REST API.
- One PostgreSQL database accessed through Prisma.
- Organize backend code by product area (authentication, branches, catalog, and menus).
- Keep branch authorization in the API. Frontend visibility rules are for usability and do not replace server checks.

This keeps deployment and local development straightforward while leaving clear boundaries between features.

## 1.1 API boundaries

Use REST resource groups that reflect the three access contexts:

- **Authentication:** log in, log out, and read the current session.
- **Public menu:** read a menu using the branch's public identifier; no login required.
- **Central administration:** manage branches, branch-owner accounts, shared categories, shared product details, and all branch settings.
- **Branch-owner menu management:** read and update settings for the branch assigned to the signed-in owner. The API derives this branch from the authenticated account and validates it for every request.

Exact route names and request/response shapes will be designed with each endpoint implementation.

## 2. Data model

```mermaid
erDiagram
    BRANCH ||--o{ USER : "has owner accounts"
    BRANCH ||--o{ BRANCH_PRODUCT : "menu settings"
    PRODUCT ||--o{ BRANCH_PRODUCT : "branch settings"
    CATEGORY ||--o{ PRODUCT : "contains"

    BRANCH {
        string id PK
        string name
        string publicId UK
        datetime deactivatedAt
    }
    USER {
        string id PK
        string email UK
        string passwordHash
        enum role
        string branchId FK
        boolean mustChangePassword
    }
    CATEGORY {
        string id PK
        string name
        int sortOrder
    }
    PRODUCT {
        string id PK
        string categoryId FK
        string name
        string description
        string imageKey
        datetime archivedAt
    }
    BRANCH_PRODUCT {
        string branchId PK, FK
        string productId PK, FK
        decimal price
        boolean isListed
        boolean isAvailable
    }
```

### Relationship rules

- A category contains many products; each product belongs to one category.
- Branches and products have a many-to-many relationship through `BranchProduct`.
- `BranchProduct` has a unique composite key `(branchId, productId)`, so a branch has one settings record per shared product.
- A branch can have multiple owner accounts. The demo seeds one owner per branch.
- A central administrator has the `CENTRAL_ADMIN` role and no branch assignment. A branch owner has the `BRANCH_OWNER` role and exactly one `branchId`.
- The branch owner account is created centrally with a temporary password shown once; the owner must choose a new password at first sign-in. Store a `mustChangePassword` state on the account until the change is complete.
- Store password hashes with Argon2id; never store a readable or reversible password.

### Menu state

`BranchProduct.isListed` and `BranchProduct.isAvailable` represent different decisions:

- `isListed = false`: the branch does not offer the product; hide it from that menu.
- `isListed = true, isAvailable = false`: show it with an unavailable status.
- `isListed = true, isAvailable = true`: show it normally.

An archived product is hidden from all menus. On restoration, keep it unlisted in every branch until each owner opts it in again, while preserving its branch-specific price and availability settings.

A branch-product settings record is created when a branch first configures a shared product. A product is never listed until the branch has saved its own price. Keep the branch-specific price required on each `BranchProduct` record.

### Deletion and deactivation

- Store product archival as a nullable `archivedAt` timestamp; do not permanently delete products.
- Categories may be permanently deleted only when no active or archived product references them. Enforce this in application logic and with a restrictive database foreign key.
- Store branch deactivation as a nullable `deactivatedAt` timestamp; preserve the branch and its menu configuration.

## 3. Identifiers, ordering, and money

- Give each branch a stable, unique `publicId` used in its public menu URL. Generate the branch QR code from that URL; do not store a QR image as a database record.
- Keep the public identifier independent of the branch display name so a rename does not invalidate an existing QR code.
- Store category order in `Category.sortOrder`. Sort products alphabetically within each category.
- Store branch prices as PostgreSQL `DECIMAL(10,2)` and use Prisma's decimal type. Avoid JavaScript floating-point values for money calculations.

## 4. Authentication and authorization

- Use server-side sessions in PostgreSQL for the browser dashboard.
- Exchange the session ID in an `HttpOnly`, `Secure`, `SameSite` cookie; add CSRF protection to state-changing dashboard requests.
- Keep the session identifier in the browser cookie and session data in the server-side store; do not put authentication tokens in browser local storage.
- Hash passwords with Argon2id. Store only the encoded hash, never a plaintext or reversible password.
- Resolve the authenticated user's current role and branch assignment on the server. Do not trust a `branchId` supplied by the browser as proof of access.
- Check permission on every protected API request. The central administrator may manage all branches; a branch owner may manage only their assigned, active branch.
- Deny access by default when the user, role, branch, or requested resource does not match an explicit rule.

## 5. Product images

- Each product has one main photo.
- Store image files in object storage and store the provider-neutral object key on `Product`.
- Allow JPEG, PNG, and WebP files up to 5 MB.
- Validate file size and actual file content on the server; do not rely only on the filename or browser-declared MIME type.
- The object-storage provider and upload flow remain to be selected during implementation planning.

## 6. Implementation sequence

1. Review this design and confirm the writable application workspace.
2. Initialize the frontend with Vite and TypeScript and add the Express backend as a separate feature-organized workspace.
3. Define Prisma models and create the first database migration.
4. Seed the central admin, two demo branches, one owner per branch, shared categories, and sample products with different branch settings.
5. Implement session login and role/branch authorization.
6. Implement public-menu, catalog, branch, and branch-menu REST endpoints.
7. Build the public branch menu, then the central and branch-owner dashboard flows.
8. Add object-storage uploads for the single product photo.

Work through each step as a lesson: explain the goal and trade-offs, then have the learner implement the focused part before reviewing it.

## 7. Deferred implementation choices

- Routing and data-fetching libraries.
- Object-storage provider and upload protocol.
- Session expiration and account activation/reset flow.
- Hosting and deployment topology.
- Customer behavior when a deactivated branch QR code is scanned.

These choices do not change the approved product requirements and should be resolved when the corresponding implementation step begins.
