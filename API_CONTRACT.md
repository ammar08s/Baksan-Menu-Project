# Baksan Menu Backend API Contract

This document describes the backend routes currently registered by `backend/src/app.ts`. It is the frontend integration reference for the demo API. There is no `/api` or version prefix; append each path below to the configured backend origin.

## Conventions

- Requests and responses use JSON unless an endpoint says `multipart/form-data` or returns `204 No Content`.
- Product and category IDs are integers. Branch IDs are strings. A branch `publicId` is a separate stable string used by the public menu URL.
- Dates are JSON ISO-8601 strings. Nullable `deactivatedAt` and `archivedAt` values are `null` when the record is active.
- Prices are decimal strings, for example `"520.00"`. Keep them as strings in the client to avoid floating-point rounding.
- Error response bodies currently vary between `{ "error": "..." }` and `{ "message": "..." }`. Use the HTTP status as the primary result; do not depend on the message text.

## Session and CSRF

Authentication uses a server-side session cookie. Browser requests that use the session must send cookies, for example with `fetch(..., { credentials: "include" })`. The cookie is HttpOnly and cannot be read by frontend JavaScript.

`POST /auth/login` returns a `csrfToken`. `GET /auth/me` returns the current session token again, so the frontend can recover it after a page reload. Send the token in the `X-CSRF-Token` header for every state-changing route marked **CSRF required** below.

Central-admin routes require a signed-in central-admin account that has completed its required password change. Branch-owner routes require a signed-in branch owner who has completed the required password change and is assigned to an active branch.

## Health

### `GET /health`

Public liveness endpoint.

**200**

```json
{
  "status": "ok",
  "uptimeSeconds": 120,
  "timestamp": "2026-12-18T10:00:00.000Z"
}
```

## Authentication

### `POST /auth/login`

Public. Starts a session and returns the CSRF token.

**Request**

```json
{ "email": "owner@example.com", "password": "temporary-password" }
```

**200**

```json
{
  "user": {
    "id": "user-id",
    "email": "owner@example.com",
    "role": "BRANCH_OWNER",
    "branchId": "branch-id",
    "mustChangePassword": true
  },
  "csrfToken": "64-character-hex-token"
}
```

Roles are `CENTRAL_ADMIN` and `BRANCH_OWNER`. `branchId` is `null` for the central administrator.

**Errors:** `400` missing email/password; `401` invalid credentials; `500` session could not be started.

### `GET /auth/me`

Requires authentication.

**200**

```json
{
  "user": {
    "id": "user-id",
    "email": "owner@example.com",
    "role": "BRANCH_OWNER",
    "branchId": "branch-id",
    "mustChangePassword": true
  },
  "csrfToken": "64-character-hex-token"
}
```

**401**: session/user is not authenticated.

### `POST /auth/logout`

Requires authentication and **CSRF**. Destroys the session and clears the cookie.

**204**: no response body.

**Errors:** `401` unauthenticated; `403` CSRF validation failed; `500` session could not be destroyed.

### `POST /auth/change-password`

Requires authentication and **CSRF**.

**Request**

```json
{ "currentPassword": "old-password", "newPassword": "new-password-123" }
```

The new password must contain 8–256 characters. The current password is limited to 256 characters.

**200**

```json
{ "message": "Password changed.", "mustChangePassword": false }
```

**Errors:** `400` invalid length or incorrect current password; `401` user/session not found; `403` CSRF validation failed; `409` password changed concurrently.

## Branch administration

All routes in this section require central-admin authorization.

### `GET /admin/branches`

Returns active and deactivated branches, ordered by name.

**200**

```json
{
  "branches": [
    {
      "id": "branch-id",
      "name": "Baksan Kadıköy",
      "publicId": "baksan-kadikoy",
      "deactivatedAt": null,
      "users": [
        {
          "id": "user-id",
          "email": "owner@example.com",
          "role": "BRANCH_OWNER",
          "mustChangePassword": true
        }
      ]
    }
  ]
}
```

### `POST /admin/branches`

Requires **CSRF**. Creates an active branch. The server generates `publicId`; clients must not send it.

**Request**

```json
{ "name": "Baksan Kadıköy" }
```

**201**: `{ "branch": { "id", "name", "publicId", "deactivatedAt": null, "users": [] } }`

**Errors:** `400` invalid/blank name; `401` unauthenticated; `403` insufficient role or CSRF validation failed.

### `POST /admin/branches/:branchId/deactivate`

Requires **CSRF**. Deactivates a branch while preserving its record, owners, and menu settings. Repeating the request is safe.

**200**

```json
{ "message": "Branch deactivated." }
```

A repeated request returns `200` with `"Branch was already deactivated."`.

**Errors:** `400` missing branch ID; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` branch not found.

## Branch-owner accounts

### `POST /admin/branches/:branchId/owners`

Requires central-admin authorization and **CSRF**. Creates an owner for an active branch. The temporary password is returned once; the owner must change it at first sign-in.

**Request**

```json
{ "email": "owner@example.com" }
```

**201**

```json
{
  "user": {
    "id": "user-id",
    "email": "owner@example.com",
    "role": "BRANCH_OWNER",
    "branchId": "branch-id",
    "mustChangePassword": true
  },
  "temporaryPassword": "one-time-password"
}
```

**Errors:** `400` invalid email or unavailable branch; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `409` email already exists.

## Categories

All category routes require central-admin authorization.

### `GET /admin/catalog/categories`

**200**: `{ "categories": [{ "id": 1, "name": "Baklava", "sortOrder": 1 }] }`, ordered by `sortOrder` ascending.

### `POST /admin/catalog/categories`

Requires **CSRF**.

**Request**

```json
{ "name": "Baklava", "sortOrder": 1 }
```

`sortOrder` must be a 32-bit integer.

**201**: `{ "category": { "id", "name", "sortOrder" } }`

**Errors:** `400` invalid fields; `401` unauthenticated; `403` insufficient role or CSRF validation failed.

### `PATCH /admin/catalog/categories/:categoryId`

Requires **CSRF**. Send one or both fields.

**Request**

```json
{ "name": "Yeni kategori", "sortOrder": 4 }
```

**200**: `{ "category": { "id", "name", "sortOrder" } }`

**Errors:** `400` invalid ID/body/fields or no supported field; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` category not found.

### `DELETE /admin/catalog/categories/:categoryId`

Requires **CSRF**. A category cannot be deleted while any product (active or archived) refers to it.

**200**: `{ "message": "Deleted succefully." }` (current backend message; clients should use the status rather than display this text).

**Errors:** `400` invalid ID; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` category not found; `409` category is in use.

## Products

All product routes require central-admin authorization.

### `GET /admin/catalog/products`

Returns active and archived products, ordered by category sort order then product name.

**200**: `{ "products": [Product] }`

```json
{
  "id": 1,
  "categoryId": 1,
  "name": "Fıstıklı Baklava",
  "description": "...",
  "imageKey": "products/generated-id.webp",
  "imageUrl": "<public image URL>",
  "archivedAt": null,
  "category": { "id": 1, "name": "Baklava", "sortOrder": 1 }
}
```

### `POST /admin/catalog/products`

Requires **CSRF** and `multipart/form-data`. Use fields `categoryId`, `name`, `description`, and one file field named `image`. The image is required on creation. Allowed actual file types are JPEG, PNG, and WebP; maximum size is 5 MB.

**201**: `{ "product": Product }` (same fields as the product example above).

**Errors:** `400` invalid fields, missing image, or unsupported image type; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` category not found.

### `PATCH /admin/catalog/products/:productId`

Requires **CSRF**. Send JSON for metadata-only updates. To replace the image, send `multipart/form-data` with optional fields `categoryId`, `name`, `description`, and optional file field `image`. `imageKey` is server-managed and must not be sent by clients. At least one valid field or image is required.

**200**: `{ "product": Product }`.

**Errors:** `400` invalid fields, empty update, or unsupported image type; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` product/category not found.

### `POST /admin/catalog/products/:productId/archive`

Requires **CSRF**. Archives without deleting the product, image, or branch settings.

**200**: `{ "message": "Product archived." }`.

**Errors:** `400` invalid ID; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` product not found.

### `POST /admin/catalog/products/:productId/restore`

Requires **CSRF**. Restores the product and sets its `isListed` setting to `false` for every branch. Branch prices and availability are preserved.

**200**: `{ "message": "Product restored. Branches must opt in again." }`.

**Errors:** `400` invalid ID; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` product not found; `409` product is not archived.

## Branch menu settings

### Central administrator

Central-admin routes accept a target `branchId` in the URL. They require central-admin authorization; writes also require **CSRF**.

#### `GET /admin/branches/:branchId/menu/products`

**200**: `{ "products": [BranchMenuProduct] }`. Returns every active catalog product, including products not yet listed at that branch.

```json
{
  "id": 1,
  "categoryId": 1,
  "name": "Fıstıklı Baklava",
  "description": "...",
  "imageKey": "products/generated-id.webp",
  "imageUrl": "<public image URL>",
  "category": { "id": 1, "name": "Baklava", "sortOrder": 1 },
  "branchSettings": {
    "price": "520.00",
    "isListed": true,
    "isAvailable": true
  }
}
```

`branchSettings` is `null` if the branch has not configured that product.

**Errors:** `400` missing branch ID; `401` unauthenticated; `403` insufficient role; `404` branch missing or deactivated.

#### `PUT /admin/branches/:branchId/menu/products/:productId`

Requires **CSRF**. Creates or replaces all three settings for an active product at an active branch.

**Request**

```json
{ "price": "520.00", "isListed": true, "isAvailable": true }
```

`price` must be a decimal string with up to 8 integer digits and 2 fractional digits. `isListed` and `isAvailable` must be booleans.

**200**: `{ "settings": { "price": "520.00", "isListed": true, "isAvailable": true } }`.

**Errors:** `400` invalid product ID/body/price; `401` unauthenticated; `403` insufficient role or CSRF validation failed; `404` branch missing/deactivated or product missing/archived.

### Branch owner

The backend derives the branch from the authenticated owner account. Do not send a `branchId` for owner menu requests.

#### `GET /owner/menu`

**200**: `{ "products": [BranchMenuProduct], "branch": { "id": "branch-id", "name": "Baksan Kadıköy", "publicId": "baksan-kadikoy" } | null }`. Includes active catalog products with `branchSettings` (or `null` when not configured) and the owner's branch summary.

**Errors:** `401` unauthenticated; `403` wrong role, password change required, or branch unavailable.

#### `PUT /owner/menu/products/:productId`

Requires **CSRF**. Creates or replaces the owner’s branch settings.

**Request**

```json
{ "price": "520.00", "isListed": true, "isAvailable": true }
```

**200**: `{ "result": { "price": "520.00", "isListed": true, "isAvailable": true } }`.

**Errors:** `400` invalid ID/body/price; `401` unauthenticated; `403` CSRF validation failed or branch-owner authorization failed; `404` product unavailable/archived.

Menu state meanings:

- `isListed: false`: hide the product from the customer menu.
- `isListed: true, isAvailable: false`: show the product as unavailable.
- `isListed: true, isAvailable: true`: show the product as available.

## Public customer menu

### `GET /menu/:publicId`

Public route; no login required. `publicId` is the branch’s stable public identifier, not its internal branch ID.

**200**

```json
{
  "products": [
    {
      "id": 1,
      "name": "Fıstıklı Baklava",
      "description": "...",
      "imageKey": "products/generated-id.webp",
      "imageUrl": "<public image URL>",
      "category": { "id": 1, "name": "Baklava", "sortOrder": 1 },
      "price": "520.00",
      "isAvailable": true
    }
  ]
}
```

Only listed products from active branches are returned; archived products are omitted. Unavailable listed products remain in the response with `isAvailable: false`.

**Errors:** `400` missing public ID; `404` menu unavailable (unknown/deactivated branch).

## Frontend integration notes

- Product responses include both `imageKey` (the provider-neutral object key stored in the database) and `imageUrl` (the Supabase public object URL). The `product-images` bucket must allow public reads for `imageUrl` to load. Keep the service key server-side; clients should render `imageUrl` and never construct URLs from `imageKey`.
- `/auth/me` returns the current session CSRF token so the frontend can restore it after a page reload.
- The API does not currently define one shared error schema. Use status codes and treat error/message text as display copy only.
- This contract reflects the current implementation. If a route or payload changes, update this document in the same change.