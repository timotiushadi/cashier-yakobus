# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Laravel 10 + Inertia.js + React (TypeScript) point-of-sale / cashier system. It manages products, suppliers, selling sessions, sales transactions, stock in/out from suppliers, barcode printing, and role/permission-based access control. UI text and domain terms (e.g. "Rupiah" formatting, `id-ID` locale) indicate this is built for Indonesian retail use.

## Commands

**Frontend (Node/npm):**
- `npm run dev` — start Vite dev server (hot reload)
- `npm run build` — type-check with `tsc` then build production assets via Vite

**Backend (PHP/Composer):**
- `php artisan serve` — run the Laravel dev server
- `php artisan migrate` — run database migrations
- `php artisan test` or `vendor/bin/phpunit` — run the full test suite
- `vendor/bin/phpunit --filter TestName` — run a single test
- `vendor/bin/pint` — run Laravel Pint (PHP code style fixer)

There is no configured JS linter/test runner beyond the TypeScript compiler check in `npm run build`.

## Architecture

**Stack:** Laravel 10 (PHP 8.1) backend, Inertia.js bridging to a React 18 + TypeScript SPA-like frontend (no separate REST/JSON API for page rendering — Inertia controllers return `Inertia::render(...)` with props). A parallel `/api/*` route group (`routes/api.php`) exists purely for AJAX data-fetching used by frontend components (autocomplete lists, live stats, barcode lookups), not for full page loads.

**Page resolution:** `resources/js/app.tsx` resolves Inertia page components from `resources/js/Pages/**/*.tsx` by dotted name (e.g. `Inertia::render('Backsite/MasterData/Product/Index')` → `resources/js/Pages/Backsite/MasterData/Product/Index.tsx`).

**Two site areas, mirrored in both routes and `Pages/`:**
- **Backsite** (`/backsite/*`) — admin/back-office: master data (Product, Supplier, Session), operational transactions/reports, and management-access (Permission/Role/User) CRUD.
- **Frontsite** (`/start`, `/selling`, `/in`, `/out`) — the actual cashier-facing flows: starting a selling session, ringing up a sale, and recording supplier stock in/out.

**Route naming convention:** routes are grouped and dot-named to mirror the Inertia page path, e.g. `backsite.product.index`, `backsite.transaction.selling.product.index`, `frontsite.selling.product.store`. When adding a page, follow this same prefix/name nesting so `route('name.here')` on the frontend matches the `Pages/` folder location.

**Controllers** (`app/Http/Controllers`) largely follow a consistent shape per resource: `index` (Inertia page), `create`/`store`, `edit`/`update`, `delete`, plus `api*`-prefixed methods returning JSON for the `/api/*` routes, and often `print*`/`export*` methods for barcode/report generation (`milon/barcode`, `maatwebsite/excel`, `phpoffice/phpspreadsheet`).

**Authorization:** Custom role/permission system (not Spatie). `App\Models\Role`, `Permission`, `PermissionRole`, `RoleUser` — a role has many permissions, a user has many roles. `App\Providers\AppServiceProvider::boot()` defines a Laravel `Gate::define()` closure per `Permission.title` on every request (fresh from the DB, no caching — a cached variant existed as `AuthGates` middleware but was dead code and has been removed), checking whether the current user's roles intersect the roles granted that permission. Sensitive routes are gated with `can:<permission>` middleware in `routes/web.php`. `HandleInertiaRequests` shares `auth.user`, `auth.can` (flat array of permission titles the user holds), and `auth.token` as Inertia props on every page — the frontend `usePermission()` hook (`resources/js/hooks/use-permission.ts`) wraps `auth.can` for gating UI (buttons, menu items via `resources/js/Data/Json/Menu.json`, which is permission-driven, not keyed by role name).

**Core domain models** (`app/Models`): `Product` (belongs to `Supplier` and `ProductCategory`), `Supplier`, `SellingSession` (groups `SellingTransaction`s), `SellingTransaction` / `ProductSellingTransaction` (a sale and its line items), `SellingPayment`, `SellingExpenses`, `InSupplierProductTransaction` / `OutSupplierProductTransaction` (stock movement to/from suppliers), and `FutureProduct` / `FutureSupplier` (staged/pending records, likely for year-based rollover — see the `year` field on `Product`/`Supplier`).

**Frontend structure** (`resources/js`):
- `Pages/` — Inertia page components, one per route, organized by Backsite/Frontsite as above.
- `Components/` — feature-scoped components named after the domain area they serve (`ProductSelling/`, `Supplier/`, `SellingTransaction/`, `OutSupplierProductTransaction/`, etc.), each often containing its own `hooks/` (e.g. `ProductSelling/hooks/useSellingLogic.ts` holds the full cart/checkout state machine for the cashier screen).
- `Components/ui/` — shadcn/ui primitives (Radix UI + Tailwind); configured via `components.json` with `@/components`, `@/lib`, `@/hooks` aliases. Add new shadcn components through the same convention rather than hand-rolling primitives.
- `Data/Json/` — static JSON reference data (payment methods, menu config) imported directly by components rather than fetched.
- Path alias `@/*` → `resources/js/*` (see `tsconfig.json` and `vite.config.js`); `ziggy-js` is aliased to the vendored Ziggy package for named-route helpers (`route('name')`) on the frontend.

**Data tables:** list views generally use `@tanstack/react-table`-based `data-table.tsx` + `columns.tsx` pairs per feature (see `Components/Product/data-table.tsx`, `Components/Supplier/data-table.tsx`), following the shadcn data-table pattern.

**Barcode/export flows:** several controllers (`ProductController`, `SupplierController`) generate and print/export barcodes (`milon/barcode`) and zipped/PNG exports (`jszip`, `html2canvas`, `dom-to-image-more`, `file-saver` on the frontend) — these are print-formatted Blade or canvas-rendered views, distinct from the normal Inertia page flow.
