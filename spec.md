# Baksan Digital Menu — Product Specification

**Status:** Requirements approved for the demo scope  
**Product:** Baksan multi-branch QR digital menu  
**Document purpose:** Record agreed product behavior before technical design and implementation.

## 1. Product goal

Build a realistic demo of a maintainable digital menu system for Baksan, a pastry and dessert shop chain. The system should let customers browse the menu for a specific branch and let authorized administrators manage shared products and branch-specific menus.

The longer-term direction is to make the product suitable for offering to other restaurants and businesses. That is not a launch requirement for this demo.

## 2. Demo scope

The demo will:

- Use realistic sample data rather than real Baksan operational data.
- Include two sample branches, such as Branch A and Branch B.
- Demonstrate that branches use a shared product catalog while setting different products, prices, and availability.
- Demonstrate branch-level access isolation: a branch owner’s changes affect only their branch.
- Demonstrate that central catalog updates apply across branches.
- Show saved changes on customer menus immediately; there is no separate publish step.

## 3. Users and access

### Central administrator

- The demo starts with one central administrator account.
- The central administrator can create branches and individual branch-owner accounts.
- The central administrator can manage shared categories and product details.
- The central administrator can manage branch-specific product settings for every branch.
- The central administrator can deactivate branches while preserving their records.

### Branch owner

- Each branch owner has a separate login account linked only to their assigned branch.
- A branch owner can manage that branch’s menu settings only.
- A branch owner can choose which shared products appear in their branch menu and set each product’s price and availability.
- Branch owners do not edit shared product details or shared categories.

### Customer

- Customers browse a public menu without logging in.
- Customers cannot place orders or make payments through the demo.

Access restrictions must be enforced by the application’s backend, not only by hiding controls in the user interface.

## 4. Customer menu

- Each branch has its own QR code. One code is shared throughout that branch; codes are not assigned per table.
- Scanning a branch’s QR code opens that branch’s menu.
- Menus are mobile-first and responsive.
- The demo menu is in Turkish and displays prices in TRY.
- The menu does not need to display the branch name.
- Customers can browse categories and products.
- Product details include a name, description, photo, price, and availability status.
- A product the branch does not offer is hidden from that branch’s menu.
- A product the branch offers but has marked unavailable remains visible with an unavailable status.
- Menu changes appear as soon as they are saved.

English and Arabic may be considered in a later version. They are not part of the demo requirements.

## 5. Shared catalog and branch menus

- Categories and products belong to a shared central catalog.
- The central administrator manages category names and ordering, and product names, descriptions, and photos.
- Shared catalog edits apply across branches wherever the product or category is used.
- Each branch independently controls whether it offers each product, the product’s branch-specific price, and its availability.
- The same product may therefore have different prices or availability at different branches.
- Categories appear in the order selected by the central administrator.
- Products appear alphabetically within each category. The demo does not need manual product reordering.

## 6. Archiving and deletion

### Products

- Products are archived rather than permanently deleted.
- An archived product is hidden from active menus, while its product record and branch-specific price and availability settings are preserved.
- Restoring a product does not automatically add it back to any branch menu. A branch owner must choose to offer it again.
- For category deletion checks, an active product means a product that has not been archived centrally, regardless of whether any branch currently offers it.

### Categories

- Categories may be permanently deleted; they do not need an archive state.
- The central administrator cannot delete a category while any active or archived product references it.
- Products must be reassigned to another category before the category can be deleted.

### Branches

- Branches are deactivated rather than permanently deleted.
- Deactivation preserves branch records and configuration.

## 7. Out of scope for the demo

- Online ordering, table ordering, and payments.
- Table-specific QR codes.
- English or Arabic customer menus.
- Manual product reordering.
- Production rollout or actual Baksan data migration.

## 8. Initial technology direction

These are starting preferences to evaluate during system design, not irreversible commitments:

- Frontend: React and TypeScript
- Styling: Tailwind CSS
- UI components: shadcn/ui
- Backend: Node.js and Express
- Database: PostgreSQL
- ORM: Prisma
- Version control: Git and GitHub

## 9. Technical design questions

The requirements above define expected behavior. The following implementation choices remain for the technical design phase:

- Database entities, relationships, constraints, and deletion behavior.
- Image file storage and upload limits.
- Authentication and account setup details.
- How inactive-branch QR visits are presented to customers.
- Deployment and hosting approach.

These are intentionally not decided in this product requirements document.
