# Graph Report - .  (2026-08-27)

## Corpus Check
- 54 files · ~88,844 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1623 nodes · 3322 edges · 218 communities (137 shown, 81 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.8)
- Token cost: 97,904 input · 0 output

## Community Hubs (Navigation)
- Laravel Breeze Auth Controllers
- Dashboard Charts & Stat Cards
- npm package.json Config
- Shared Form Input Components
- shadcn Data Table Primitives
- Backsite List Pages & Row Actions
- Future Product/Supplier Rollover Models
- Sidebar Navigation Components
- Cashier Cart & Barcode Scan UI
- Close Session Payment Summary
- Money Template & Dialog UI
- Update Request Validation Classes
- README Project Overview
- Master Data Create/Edit Forms
- Role Controller & Permission Relations
- Core Domain Controllers & Config
- Monthly Report Excel Export
- Multi-Select Combobox Component
- Product Create/Update Flow
- Database Seeders
- Session/Profile Controllers & Auth Middleware
- Model Factories
- TypeScript Compiler Config
- Supplier Controller CRUD
- Toast Notification System
- In-Supplier Transaction Controller
- Supplier Model Relations & Factories
- shadcn/ui Components Config
- Selling Bar Chart & Chart UI
- Supplier Menu Import Controller
- Password Confirmation & Profile Tests
- App Logo & Toast UI Primitives
- Composer PHP Dependencies
- Navbar & Navigation Menu UI
- Selling Transaction Create Request
- Dashboard Statistics API Controller
- User Controller CRUD
- npm Frontend Dependencies
- composer.json Metadata
- Password Reset & Example Tests
- Close Session Drawer/History UI
- Out-Supplier Transaction Controller
- Barcode/Export Architecture (Docs)
- Guest Middleware & Activity Logging
- Service Providers & RBAC Docs
- Auth Feature Tests
- Print Receipt Pages & Button Group UI
- Composer Dev Dependencies
- Composer Install Scripts
- Laravel Pulse Dashboard Config
- Permission Controller CRUD
- SellingTransaction Model & Factory
- Sheet/Drawer UI Primitive
- ProductSellingTransactionJob (Queue)
- Email Verification Test & Route Boot
- Permission List Page
- Role List Page
- Session List Page
- User List Page
- Console Kernel Scheduler
- Handler
- Composer Config Settings
- Dropdown
- Csv Upload Request
- Event Service Provider
- Composer Autoload Mapping
- Composer Extra/Branch Metadata
- User Factory
- Calendar
- Selling
- Authentication Test
- Google Controller
- Trust Hosts
- Product Create Request
- Supplier Create Request
- Supplier Menu Import
- Auth Service Provider
- C L A U D E
- Example Test
- Product Card
- Index.D
- Kernel
- Encrypt Cookies
- Prevent Requests During Maintenance
- Trim Strings
- Trust Proxies
- Validate Signature
- Verify Csrf Token
- Out Supplier Product Transaction Seeder
- Product Category Seeder
- Product Selling Transaction Seeder
- Role User Seeder
- Selling Session Seeder
- User Seeder
- Creates Application
- Year Filter Button
- Pagination Controls
- Fix.D
- cmdk (npm dependency)
- Database Seeder
- date-fns (npm dependency)
- dayjs (npm dependency)
- dom-to-image-more (npm dependency)
- downloadjs (npm dependency)
- @fortawesome/fontawesome-svg-core (npm dependency)
- @fortawesome/free-brands-svg-icons (npm dependency)
- @fortawesome/free-regular-svg-icons (npm dependency)
- @fortawesome/free-solid-svg-icons (npm dependency)
- html2pdf.js (npm dependency)
- html-to-image (npm dependency)
- inputmask (npm dependency)
- jszip (npm dependency)
- lucide-react (npm dependency)
- @maskito/core (npm dependency)
- @maskito/react (npm dependency)
- prop-types (npm dependency)
- @radix-ui/react-accordion (npm dependency)
- @radix-ui/react-avatar (npm dependency)
- @radix-ui/react-checkbox (npm dependency)
- @radix-ui/react-collapsible (npm dependency)
- @radix-ui/react-dialog (npm dependency)
- @radix-ui/react-dropdown-menu (npm dependency)
- @radix-ui/react-navigation-menu (npm dependency)
- @radix-ui/react-popover (npm dependency)
- @radix-ui/react-scroll-area (npm dependency)
- @radix-ui/react-select (npm dependency)
- @radix-ui/react-separator (npm dependency)
- @radix-ui/react-slot (npm dependency)
- @radix-ui/react-tabs (npm dependency)
- @radix-ui/react-toast (npm dependency)
- @radix-ui/react-tooltip (npm dependency)
- react-day-picker (npm dependency)
- react-icons (npm dependency)
- @react-input/mask (npm dependency)
- react-select (npm dependency)
- react-to-print (npm dependency)
- recharts (npm dependency)
- tailwind-merge (npm dependency)
- tailwindcss-animate (npm dependency)
- @tanstack/react-table (npm dependency)
- typeface-roboto (npm dependency)
- vaul (npm dependency)
- Global.D
- php artisan migrate Command (npm dependency)
- robots.txt crawl policy (allow all) (npm dependency)

## God Nodes (most connected - your core abstractions)
1. `cn()` - 159 edges
2. `Button` - 58 edges
3. `User` - 51 edges
4. `Controller` - 36 edges
5. `Product` - 36 edges
6. `Toast` - 34 edges
7. `Authenticated()` - 24 edges
8. `README.md Project Overview` - 22 edges
9. `Card` - 21 edges
10. `CardContent` - 21 edges

## Surprising Connections (you probably didn't know these)
- `RBAC Feature (README)` --semantically_similar_to--> `Custom Role/Permission Authorization`  [INFERRED] [semantically similar]
  README.md → CLAUDE.md
- `README.md Project Overview` --references--> `CLAUDE.md Architecture Guide`  [EXTRACTED]
  README.md → CLAUDE.md
- `Permission/Role/User Management Pages` --conceptually_related_to--> `Backsite Admin Area`  [EXTRACTED]
  README.md → CLAUDE.md
- `Barcode Printing` --conceptually_related_to--> `milon/barcode Package`  [INFERRED]
  README.md → CLAUDE.md
- `Import Menu dari Excel` --conceptually_related_to--> `maatwebsite/excel Package`  [INFERRED]
  README.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Backsite Master Data Management** — claude_backsite, readme_product_master_data, readme_supplier_master_data, readme_selling_session_management, readme_permission_role_user_pages [EXTRACTED 0.90]
- **Frontsite Cashier Transaction Flow** — claude_frontsite, readme_start_session, readme_selling_flow, readme_stok_masuk, readme_stok_keluar [EXTRACTED 0.95]
- **Custom RBAC System Components** — app_models_role, app_models_permission, app_models_permissionrole, app_models_roleuser, app_models_user, app_providers_appserviceprovider, resources_js_hooks_use_permission [EXTRACTED 0.95]

## Communities (218 total, 81 thin omitted)

### Community 0 - "Laravel Breeze Auth Controllers"
Cohesion: 0.05
Nodes (25): AuthenticatedSessionController, ConfirmablePasswordController, EmailVerificationNotificationController, EmailVerificationPromptController, LoginController, NewPasswordController, PasswordController, PasswordResetLinkController (+17 more)

### Community 1 - "Dashboard Charts & Stat Cards"
Cohesion: 0.12
Nodes (35): AverageTransactionValueCard(), formatRupiah(), METHOD_COLORS, MethodRow, PaymentMethodBreakdownCard(), BreakdownRow, formatRupiah(), TodaySalesByUserSessionCard() (+27 more)

### Community 2 - "npm package.json Config"
Cohesion: 0.04
Nodes (45): autoprefixer, axios, @headlessui/react, @inertiajs/react, laravel-vite-plugin, devDependencies, autoprefixer, axios (+37 more)

### Community 3 - "Shared Form Input Components"
Cohesion: 0.13
Nodes (11): Checkbox(), DangerButton(), InputError(), InputLabel(), Modal(), PrimaryButton(), SecondaryButton(), Guest() (+3 more)

### Community 4 - "shadcn Data Table Primitives"
Cohesion: 0.17
Nodes (25): shadcn Data Table Pattern, DataTableProps, GrandTotalModal(), DataTableProps, DataTableProps, DataTableProps, DataTableProps, DataTableProps (+17 more)

### Community 5 - "Backsite List Pages & Row Actions"
Cohesion: 0.13
Nodes (20): columns, InSupplierProduct, DataTable(), columns(), Product, DataTable(), ProductPage(), ProductPageProps (+12 more)

### Community 6 - "Future Product/Supplier Rollover Models"
Cohesion: 0.12
Nodes (13): FutureProduct, FutureSupplier, OutSupplierProductTransaction, PermissionRole, ProductCategory, ProductSellingTransaction, RoleUser, SellingExpenses (+5 more)

### Community 7 - "Sidebar Navigation Components"
Cohesion: 0.09
Nodes (30): AppSidebar(), Sidebar, SidebarContent, SidebarContext, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent (+22 more)

### Community 8 - "Cashier Cart & Barcode Scan UI"
Cohesion: 0.10
Nodes (21): BarcodeCard(), ButtonWithAlert(), HistoryCard(), BarcodeCard(), BarcodeScanner(), CartSection(), formatRupiah(), SessionAccordion() (+13 more)

### Community 9 - "Close Session Payment Summary"
Cohesion: 0.19
Nodes (14): CloseSessionCard(), SummaryCard(), PaymentSummary, TotalEachPaymentCard(), AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription (+6 more)

### Community 10 - "Money Template & Dialog UI"
Cohesion: 0.10
Nodes (26): Avatar, AvatarFallback, AvatarImage, DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+18 more)

### Community 11 - "Update Request Validation Classes"
Cohesion: 0.08
Nodes (7): ProductUpdateRequest, ProfileUpdateRequest, RoleUpdateRequest, SupplierProductUpdateRequest, SupplierUpdateRequest, UserUpdateRequest, Illuminate\Foundation\Http\FormRequest

### Community 12 - "README Project Overview"
Cohesion: 0.08
Nodes (28): Backsite Admin Area, Frontsite Cashier Flows, maatwebsite/excel Package, npm run dev Command, php artisan serve Command, phpoffice/phpspreadsheet Package, Laravel + Inertia + React Stack, @/* Path Alias (+20 more)

### Community 13 - "Master Data Create/Edit Forms"
Cohesion: 0.14
Nodes (9): InSupplierProductPage(), SupplierInfo(), ProductSellingTransactionPage(), SupplierPage(), SelectContent, SelectItem, SelectLabel, SelectTrigger (+1 more)

### Community 14 - "Role Controller & Permission Relations"
Cohesion: 0.08
Nodes (5): RoleController, Permission, Role, Illuminate\Database\Eloquent\Relations\BelongsToMany, Illuminate\Database\Eloquent\Relations\HasMany

### Community 15 - "Core Domain Controllers & Config"
Cohesion: 0.13
Nodes (5): SellingTransaction, SellingTransactionController, Route Naming Convention, pending_activation Field, Staged Pricing / Aktifkan Periode Baru

### Community 16 - "Monthly Report Excel Export"
Cohesion: 0.12
Nodes (11): MonthlyReportExport, WeeklyReportSheet, SupplierMenuTemplateExport, Maatwebsite\Excel\Concerns\FromCollection, Maatwebsite\Excel\Concerns\ShouldAutoSize, Maatwebsite\Excel\Concerns\WithColumnWidths, Maatwebsite\Excel\Concerns\WithEvents, Maatwebsite\Excel\Concerns\WithHeadings (+3 more)

### Community 17 - "Multi-Select Combobox Component"
Cohesion: 0.11
Nodes (22): CommandEmpty, GroupOption, isOptionsExist(), MultipleSelector, MultipleSelectorProps, MultipleSelectorRef, Option, removePickedOption() (+14 more)

### Community 18 - "Product Create/Update Flow"
Cohesion: 0.14
Nodes (4): ProductController, Product, BarcodeGenerator, FutureProductSeeder

### Community 19 - "Database Seeders"
Cohesion: 0.11
Nodes (9): InSupplierProductTransactionSeeder, PermissionRoleSeeder, PermissionSeeder, ProductSeeder, RoleSeeder, SellingExpensesSeeder, SellingPaymentSeeder, SellingTransactionSeeder (+1 more)

### Community 20 - "Session/Profile Controllers & Auth Middleware"
Cohesion: 0.14
Nodes (7): SellingSessionController, Authenticate, HandleInertiaRequests, SellingSession, Illuminate\Auth\Middleware\Authenticate, Illuminate\Http\Request, Inertia\Middleware

### Community 21 - "Model Factories"
Cohesion: 0.12
Nodes (8): InSupplierProductTransactionFactory, ProductCategoryFactory, ProductSellingTransactionFactory, SellingExpensesFactory, SellingPaymentFactory, SellingSessionFactory, SupplierFactory, Illuminate\Database\Eloquent\Factories\Factory

### Community 22 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): resources/js/**/*.d.ts, resources/js/**/*.ts, resources/js/**/*.tsx, ./vendor/tightenco/ziggy, compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames (+10 more)

### Community 23 - "Supplier Controller CRUD"
Cohesion: 0.17
Nodes (3): SupplierController, Product, Supplier

### Community 24 - "Toast Notification System"
Cohesion: 0.14
Nodes (13): EditTitle(), Action, ActionType, actionTypes, addToRemoveQueue(), dispatch(), genId(), listeners (+5 more)

### Community 25 - "In-Supplier Transaction Controller"
Cohesion: 0.17
Nodes (3): InSupplierProductTransactionController, InSupplierProductTransactionCreateRequest, InSupplierProductTransaction

### Community 26 - "Supplier Model Relations & Factories"
Cohesion: 0.15
Nodes (5): Supplier, OutSupplierProductTransactionFactory, ProductFactory, FutureSupplierSeeder, SupplierSeeder

### Community 27 - "shadcn/ui Components Config"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 28 - "Selling Bar Chart & Chart UI"
Cohesion: 0.18
Nodes (14): APIMonthItem, APIResponse, lastSixMonthsFullNames(), MONTH_FMT, SellingBarChart(), ChartConfig, ChartContainer, ChartContext (+6 more)

### Community 29 - "Supplier Menu Import Controller"
Cohesion: 0.12
Nodes (4): SupplierMenuImportController, SupplierMenuImportCommitRequest, SupplierMenuImportRequest, Controller

### Community 30 - "Password Confirmation & Profile Tests"
Cohesion: 0.19
Nodes (6): User, Illuminate\Foundation\Auth\User, Illuminate\Notifications\Notifiable, Laravel\Sanctum\HasApiTokens, PasswordConfirmationTest, ProfileTest

### Community 31 - "App Logo & Toast UI Primitives"
Cohesion: 0.19
Nodes (11): ApplicationLogo(), Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle (+3 more)

### Community 32 - "Composer PHP Dependencies"
Cohesion: 0.13
Nodes (15): require, guzzlehttp/guzzle, inertiajs/inertia-laravel, laravel/framework, laravel/pulse, laravel/sanctum, laravel/socialite, laravel/tinker (+7 more)

### Community 33 - "Navbar & Navigation Menu UI"
Cohesion: 0.22
Nodes (10): NavbarProps, ListItem, ListItemProps, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger (+2 more)

### Community 34 - "Selling Transaction Create Request"
Cohesion: 0.18
Nodes (4): SellingTransaction, ProductSellingTransactionController, ProductSellingTransactionCreateRequest, SellingSession

### Community 37 - "npm Frontend Dependencies"
Cohesion: 0.15
Nodes (13): class-variance-authority, clsx, file-saver, @fortawesome/react-fontawesome, html2canvas, dependencies, class-variance-authority, clsx (+5 more)

### Community 38 - "composer.json Metadata"
Cohesion: 0.15
Nodes (12): autoload-dev, psr-4, description, keywords, license, minimum-stability, name, prefer-stable (+4 more)

### Community 39 - "Password Reset & Example Tests"
Cohesion: 0.18
Nodes (5): CreatesApplication, Illuminate\Foundation\Testing\TestCase, PasswordResetTest, ExampleTest, TestCase

### Community 40 - "Close Session Drawer/History UI"
Cohesion: 0.23
Nodes (10): CloseSession(), HeaderBar(), HistoryDrawer(), Drawer(), DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader() (+2 more)

### Community 42 - "Barcode/Export Architecture (Docs)"
Cohesion: 0.27
Nodes (10): Barcode/Export Flow, Controller Resource Method Pattern, dom-to-image-more Library, file-saver Library, html2canvas Library, jszip Library, CLAUDE.md Architecture Guide, milon/barcode Package (+2 more)

### Community 43 - "Guest Middleware & Activity Logging"
Cohesion: 0.26
Nodes (5): LogControllerActivity, RedirectIfAuthenticated, ControllerActionCatalog, Closure, Symfony\Component\HttpFoundation\Response

### Community 44 - "Service Providers & RBAC Docs"
Cohesion: 0.20
Nodes (7): AppServiceProvider, BroadcastServiceProvider, Custom Role/Permission Authorization, Illuminate\Support\ServiceProvider, Google OAuth via laravel/socialite, Login via Laravel Breeze, RBAC Feature (README)

### Community 45 - "Auth Feature Tests"
Cohesion: 0.23
Nodes (3): Illuminate\Foundation\Testing\RefreshDatabase, PasswordUpdateTest, RegistrationTest

### Community 46 - "Print Receipt Pages & Button Group UI"
Cohesion: 0.24
Nodes (5): ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Separator

### Community 47 - "Composer Dev Dependencies"
Cohesion: 0.20
Nodes (10): require-dev, barryvdh/laravel-debugbar, fakerphp/faker, laravel/breeze, laravel/pint, laravel/sail, mockery/mockery, nunomaduro/collision (+2 more)

### Community 48 - "Composer Install Scripts"
Cohesion: 0.20
Nodes (10): scripts, post-autoload-dump, post-create-project-cmd, post-root-package-install, post-update-cmd, Illuminate\\Foundation\\ComposerScripts::postAutoloadDump, @php artisan key:generate --ansi, @php artisan package:discover --ansi (+2 more)

### Community 49 - "Laravel Pulse Dashboard Config"
Cohesion: 0.20
Nodes (9): pulse.cache, pulse.exceptions, pulse.queues, pulse.servers, pulse.slow-jobs, pulse.slow-outgoing-requests, pulse.slow-queries, pulse.slow-requests (+1 more)

### Community 51 - "SellingTransaction Model & Factory"
Cohesion: 0.22
Nodes (3): SellingTransaction, SellingTransactionFactory, Illuminate\Database\Eloquent\Relations\HasOne

### Community 52 - "Sheet/Drawer UI Primitive"
Cohesion: 0.25
Nodes (8): SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle, sheetVariants

### Community 53 - "ProductSellingTransactionJob (Queue)"
Cohesion: 0.43
Nodes (6): ProductSellingTransactionJob, Illuminate\Bus\Queueable, Illuminate\Contracts\Queue\ShouldQueue, Illuminate\Foundation\Bus\Dispatchable, Illuminate\Queue\InteractsWithQueue, Illuminate\Queue\SerializesModels

### Community 54 - "Email Verification Test & Route Boot"
Cohesion: 0.25
Nodes (3): RouteServiceProvider, Illuminate\Foundation\Support\Providers\RouteServiceProvider, EmailVerificationTest

### Community 55 - "Permission List Page"
Cohesion: 0.33
Nodes (4): columns, Permission, DataTable(), PermissionPage()

### Community 56 - "Role List Page"
Cohesion: 0.33
Nodes (4): columns, Role, DataTable(), RolePage()

### Community 57 - "Session List Page"
Cohesion: 0.29
Nodes (3): columns, Session, DataTable()

### Community 58 - "User List Page"
Cohesion: 0.33
Nodes (4): columns, User, DataTable(), UserPage()

### Community 59 - "Console Kernel Scheduler"
Cohesion: 0.40
Nodes (3): Kernel, Illuminate\Console\Scheduling\Schedule, Illuminate\Foundation\Console\Kernel

### Community 60 - "Handler"
Cohesion: 0.40
Nodes (3): Handler, Illuminate\Foundation\Exceptions\Handler, Throwable

### Community 61 - "Composer Config Settings"
Cohesion: 0.33
Nodes (6): pestphp/pest-plugin, config, allow-plugins, optimize-autoloader, preferred-install, sort-packages

### Community 65 - "Composer Autoload Mapping"
Cohesion: 0.40
Nodes (5): autoload, psr-4, App\\, Database\\Factories\\, Database\\Seeders\\

### Community 66 - "Composer Extra/Branch Metadata"
Cohesion: 0.40
Nodes (5): dev-master, extra, branch-alias, laravel, dont-discover

### Community 69 - "Selling"
Cohesion: 0.40
Nodes (3): Barcodes, Product, SellingProps

### Community 77 - "C L A U D E"
Cohesion: 0.83
Nodes (4): npm run build Command, php artisan test Command, vendor/bin/pint Command, Test & Code Style Commands

### Community 79 - "Product Card"
Cohesion: 0.83
Nodes (3): formatRupiah(), getCategoryBgColor(), ProductCard()

### Community 80 - "Index.D"
Cohesion: 0.50
Nodes (3): PageProps, Role, User

## Knowledge Gaps
- **235 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+230 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **81 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `Password Confirmation & Profile Tests` to `Laravel Breeze Auth Controllers`, `User Controller CRUD`, `Future Product/Supplier Rollover Models`, `Google Controller`, `Authentication Test`, `Password Reset & Example Tests`, `Update Request Validation Classes`, `Service Providers & RBAC Docs`, `Auth Feature Tests`, `Role Controller & Permission Relations`, `Core Domain Controllers & Config`, `Session/Profile Controllers & Auth Middleware`, `Email Verification Test & Route Boot`, `Role User Seeder`, `User Seeder`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Why does `cn()` connect `Money Template & Dialog UI` to `Navbar & Navigation Menu UI`, `Dashboard Charts & Stat Cards`, `shadcn Data Table Primitives`, `Backsite List Pages & Row Actions`, `Calendar`, `Sidebar Navigation Components`, `Cashier Cart & Barcode Scan UI`, `Close Session Payment Summary`, `Close Session Drawer/History UI`, `Master Data Create/Edit Forms`, `Print Receipt Pages & Button Group UI`, `Multi-Select Combobox Component`, `Sheet/Drawer UI Primitive`, `Selling Bar Chart & Chart UI`, `App Logo & Toast UI Primitives`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `Alur Jual (/selling)` connect `README Project Overview` to `Cashier Cart & Barcode Scan UI`, `Future Product/Supplier Rollover Models`, `Core Domain Controllers & Config`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _235 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Laravel Breeze Auth Controllers` be split into smaller, more focused modules?**
  _Cohesion score 0.053994732221246705 - nodes in this community are weakly interconnected._
- **Should `Dashboard Charts & Stat Cards` be split into smaller, more focused modules?**
  _Cohesion score 0.11986531986531987 - nodes in this community are weakly interconnected._
- **Should `npm package.json Config` be split into smaller, more focused modules?**
  _Cohesion score 0.043478260869565216 - nodes in this community are weakly interconnected._