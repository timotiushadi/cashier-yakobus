# Graph Report - .  (2026-08-24)

## Corpus Check
- 24 files · ~82,075 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1558 nodes · 3100 edges · 228 communities (132 shown, 96 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Shared Frontend UI Components
- Cashier/POS UI Components
- Database Seeders
- npm devDependencies (Build Tools)
- Data Table Page Components
- Dashboard Stat Cards
- Role & Permission API
- Breeze Auth Controllers
- Sidebar Navigation Components
- Staging & Junction Models
- Model Factories
- Misc Backsite Controllers
- Form Input Components
- Drawer & Avatar UI
- Multi-Select Component
- Auth Page Components
- Toast & Edit Dialogs
- Monthly Report Export
- Product Controller
- Selling Transaction Controllers
- Supplier Controller & Barcode Printing
- TypeScript Config
- Permission Controller & Auth Middleware
- shadcn/ui Config
- Core Controllers & Models
- Project Architecture Overview
- Composer Runtime Dependencies
- Selling Session Controller
- Navbar Components
- In-Supplier Transaction Controller
- Statistics API
- User Controller
- UI/Export Package Dependencies
- Composer Package Metadata
- Auth Feature Tests
- User Model & Profile Tests
- Product List Page
- Composer Dev Dependencies
- Composer Lifecycle Scripts
- Laravel Pulse Config
- Barcode/Export Libraries
- Password & Registration Tests
- Chart Component
- Sheet UI Primitive
- Profile Controller
- Auth Middleware Gates
- Selling Transaction Job
- App Service Providers
- Danger/Delete UI Components
- Login Request Validation
- Console Kernel
- Out-Supplier Create Request
- User Update Request
- CSV Upload Request
- RBAC System Design
- Composer Config Settings
- Dropdown Component
- Password Reset Tests
- Role Update Request
- In-Supplier Create Request
- Product Create Request
- Selling Transaction Create Request
- Product Update Request
- Supplier Create Request
- Supplier Product Update Request
- Supplier Update Request
- Event Service Provider
- Composer Autoload Config
- Composer Extra Config
- Barcode Selling Page
- Email Verification Tests
- Password Confirmation Tests
- Exception Handler
- Google OAuth Controller
- TrustHosts Middleware
- Auth Service Provider
- Route Service Provider
- Example Unit Test
- Shared TS Type Definitions
- HTTP Kernel
- EncryptCookies Middleware
- Maintenance Mode Middleware
- TrimStrings Middleware
- TrustProxies Middleware
- ValidateSignature Middleware
- CSRF Middleware
- Year Rollover Staging Models
- Product/Supplier Core Models
- Selling Transaction Models
- Users Table Migration
- Password Reset Tokens Migration
- Failed Jobs Migration
- Personal Access Tokens Migration
- Pulse Tables Migration
- Permission Table Migration
- Role Table Migration
- Permission Role Table Migration
- dayjs Dependency
- downloadjs Dependency
- FontAwesome Brands Icons Dependency
- FontAwesome Regular Icons Dependency
- FontAwesome Solid Icons Dependency
- html2pdf.js Dependency
- html-to-image Dependency
- inputmask Dependency
- jszip Dependency
- lucide-react Dependency
- Maskito Core Dependency
- Maskito React Dependency
- prop-types Dependency
- Radix Accordion Dependency
- Radix Avatar Dependency
- Radix Checkbox Dependency
- Radix Collapsible Dependency
- Radix Dialog Dependency
- Radix Dropdown Menu Dependency
- Radix Navigation Menu Dependency
- Radix Popover Dependency
- Radix Scroll Area Dependency
- Radix Select Dependency
- Radix Separator Dependency
- Radix Slot Dependency
- Radix Tabs Dependency
- Radix Toast Dependency
- Radix Tooltip Dependency
- react-day-picker Dependency
- react-icons Dependency
- React Input Mask Dependency
- react-select Dependency
- react-to-print Dependency
- recharts Dependency
- tailwind-merge Dependency
- tailwindcss-animate Dependency
- TanStack React Table Dependency
- typeface-roboto Dependency
- NavLink Component
- Responsive NavLink Component
- Pagination Component
- Multi Barcode Print View
- All Barcode Print View
- Supplier Multi Barcode Print View
- Welcome Page
- Global Type Declarations
- Laravel App Config
- PermissionRole Junction Model
- RoleUser Junction Model
- SellingExpenses Model
- SellingPayment Model
- Ziggy Route Helper
- Laravel App Config
- Auth Config
- Mail Config
- Queue Config
- Sanctum Config
- Sentry Config
- Services Config
- Session Config
- Robots Crawl Policy

## God Nodes (most connected - your core abstractions)
1. `cn()` - 159 edges
2. `Button` - 57 edges
3. `User` - 51 edges
4. `Product` - 42 edges
5. `Controller` - 40 edges
6. `Toast` - 26 edges
7. `Authenticated()` - 23 edges
8. `Supplier` - 22 edges
9. `SellingTransaction` - 21 edges
10. `Role` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Laravel Framework` --semantically_similar_to--> `Laravel 10 (PHP 8.1)`  [INFERRED] [semantically similar]
  README.md → CLAUDE.md
- `Cashier / POS System` --references--> `typescript`  [EXTRACTED]
  CLAUDE.md → package.json
- `ProductController` --references--> `dom-to-image-more`  [EXTRACTED]
  CLAUDE.md → package.json
- `ProductController` --references--> `file-saver`  [EXTRACTED]
  CLAUDE.md → package.json
- `ProductController` --references--> `html2canvas`  [EXTRACTED]
  CLAUDE.md → package.json

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Custom RBAC authorization pattern (Role/Permission/PermissionRole/RoleUser + AuthGates + HandleInertiaRequests)** — claude_md_role_model, claude_md_permission_model, claude_md_permissionrole_model, claude_md_roleuser_model, claude_md_authgates_middleware, claude_md_handleinertiarequests [EXTRACTED 0.90]
- **Barcode/export flow (controllers + backend and frontend export libraries)** — claude_md_productcontroller, claude_md_suppliercontroller, claude_md_milon_barcode, claude_md_jszip [EXTRACTED 0.90]
- **Core application tech stack** — claude_md_laravel, claude_md_inertia_js, claude_md_react [EXTRACTED 0.90]

## Communities (228 total, 96 thin omitted)

### Community 0 - "Shared Frontend UI Components"
Cohesion: 0.09
Nodes (45): DataTableProps, GrandTotalModal(), DataTableProps, ActivateNewPeriodAlert(), BarcodeSellingDialog(), DataTableProps, CloseSessionCard(), SummaryCard() (+37 more)

### Community 1 - "Cashier/POS UI Components"
Cohesion: 0.06
Nodes (24): AuthenticatedSessionController, ConfirmablePasswordController, EmailVerificationNotificationController, EmailVerificationPromptController, LoginController, NewPasswordController, PasswordController, PasswordResetLinkController (+16 more)

### Community 2 - "Database Seeders"
Cohesion: 0.10
Nodes (37): AsideContent(), TotalProductsCard(), TotalSupplierCard(), TotalTransactionsCard(), APIMonthItem, APIResponse, lastSixMonthsFullNames(), MONTH_FMT (+29 more)

### Community 3 - "npm devDependencies (Build Tools)"
Cohesion: 0.06
Nodes (17): DatabaseSeeder, FutureProductSeeder, InSupplierProductTransactionSeeder, OutSupplierProductTransactionSeeder, PermissionRoleSeeder, PermissionSeeder, ProductCategorySeeder, ProductSeeder (+9 more)

### Community 4 - "Data Table Page Components"
Cohesion: 0.13
Nodes (11): FutureProduct, FutureSupplier, OutSupplierProductTransaction, PermissionRole, ProductCategory, ProductSellingTransaction, RoleUser, SellingExpenses (+3 more)

### Community 5 - "Dashboard Stat Cards"
Cohesion: 0.09
Nodes (30): AppSidebar(), TooltipSidebar(), Sidebar, SidebarContent, SidebarContext, SidebarFooter, SidebarGroup, SidebarGroupAction (+22 more)

### Community 6 - "Role & Permission API"
Cohesion: 0.08
Nodes (5): RoleController, Permission, Role, Illuminate\Database\Eloquent\Relations\BelongsToMany, Illuminate\Database\Eloquent\Relations\HasMany

### Community 7 - "Breeze Auth Controllers"
Cohesion: 0.12
Nodes (4): ProductController, ProductCreateRequest, Product, BarcodeGenerator

### Community 8 - "Sidebar Navigation Components"
Cohesion: 0.11
Nodes (10): PermissionController, Authenticate, AuthGates, HandleInertiaRequests, RedirectIfAuthenticated, Closure, Illuminate\Auth\Middleware\Authenticate, Illuminate\Http\Request (+2 more)

### Community 9 - "Staging & Junction Models"
Cohesion: 0.23
Nodes (6): InputLabel(), SelectContent, SelectItem, SelectLabel, SelectTrigger, Authenticated()

### Community 10 - "Model Factories"
Cohesion: 0.11
Nodes (5): ProductSellingTransactionController, SellingTransactionController, StatisticController, SellingPayment, SellingTransaction

### Community 11 - "Misc Backsite Controllers"
Cohesion: 0.11
Nodes (22): CommandEmpty, GroupOption, isOptionsExist(), MultipleSelector, MultipleSelectorProps, MultipleSelectorRef, Option, removePickedOption() (+14 more)

### Community 12 - "Form Input Components"
Cohesion: 0.11
Nodes (13): columns, Permission, DataTable(), PermissionPage(), columns, DataTable(), SupplierPage(), DropdownMenuContent (+5 more)

### Community 13 - "Drawer & Avatar UI"
Cohesion: 0.15
Nodes (20): DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay, DialogTitle, DropdownMenuCheckboxItem, DropdownMenuLabel (+12 more)

### Community 14 - "Multi-Select Component"
Cohesion: 0.23
Nodes (4): Checkbox(), InputError(), PrimaryButton(), Guest()

### Community 15 - "Auth Page Components"
Cohesion: 0.14
Nodes (10): BarcodeCard(), HistoryCard(), YearFilterButtonsProps, columns, Session, DataTable(), SessionPage(), Button (+2 more)

### Community 16 - "Toast & Edit Dialogs"
Cohesion: 0.09
Nodes (6): OutSupplierProductTransactionController, SupplierMenuImportController, SupplierMenuImportRequest, SupplierMenuImport, Controller, Maatwebsite\Excel\Concerns\WithHeadingRow

### Community 17 - "Monthly Report Export"
Cohesion: 0.13
Nodes (15): ButtonWithAlert(), BarcodeCard(), BarcodeScanner(), CartSection(), CloseSession(), HeaderBar(), HistoryDrawer(), useSellingLogic() (+7 more)

### Community 18 - "Product Controller"
Cohesion: 0.16
Nodes (9): WeeklyReportSheet, SupplierMenuTemplateExport, Maatwebsite\Excel\Concerns\FromCollection, Maatwebsite\Excel\Concerns\ShouldAutoSize, Maatwebsite\Excel\Concerns\WithColumnWidths, Maatwebsite\Excel\Concerns\WithEvents, Maatwebsite\Excel\Concerns\WithHeadings, Maatwebsite\Excel\Concerns\WithMapping (+1 more)

### Community 19 - "Selling Transaction Controllers"
Cohesion: 0.13
Nodes (8): InSupplierProductTransactionFactory, ProductCategoryFactory, ProductSellingTransactionFactory, SellingExpensesFactory, SellingPaymentFactory, SellingSessionFactory, SupplierFactory, Illuminate\Database\Eloquent\Factories\Factory

### Community 20 - "Supplier Controller & Barcode Printing"
Cohesion: 0.15
Nodes (15): EditPermission(), EditTitle(), Action, ActionType, actionTypes, addToRemoveQueue(), dispatch(), genId() (+7 more)

### Community 21 - "TypeScript Config"
Cohesion: 0.13
Nodes (5): Supplier, OutSupplierProductTransactionFactory, ProductFactory, FutureSupplierSeeder, SupplierSeeder

### Community 22 - "Permission Controller & Auth Middleware"
Cohesion: 0.11
Nodes (18): resources/js/**/*.d.ts, resources/js/**/*.ts, resources/js/**/*.tsx, ./vendor/tightenco/ziggy, compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames (+10 more)

### Community 23 - "shadcn/ui Config"
Cohesion: 0.18
Nodes (14): formatRupiah(), SessionAccordion(), formatRupiah(), SessionHistoryCard(), AccordionContent, AccordionItem, AccordionTrigger, Drawer() (+6 more)

### Community 25 - "Project Architecture Overview"
Cohesion: 0.12
Nodes (17): class-variance-authority, date-fns, @fortawesome/free-brands-svg-icons, @fortawesome/free-regular-svg-icons, @fortawesome/react-fontawesome, html-to-image, jszip, dependencies (+9 more)

### Community 26 - "Composer Runtime Dependencies"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 27 - "Selling Session Controller"
Cohesion: 0.19
Nodes (6): GoogleController, User, Illuminate\Foundation\Auth\User, Illuminate\Notifications\Notifiable, Laravel\Sanctum\HasApiTokens, ProfileTest

### Community 28 - "Navbar Components"
Cohesion: 0.17
Nodes (7): ApplicationLogo(), ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Separator, Toaster()

### Community 29 - "In-Supplier Transaction Controller"
Cohesion: 0.21
Nodes (7): ProductSellingTransactionJob, Illuminate\Bus\Queueable, Illuminate\Contracts\Queue\ShouldQueue, Illuminate\Database\Eloquent\Relations\HasOne, Illuminate\Foundation\Bus\Dispatchable, Illuminate\Queue\InteractsWithQueue, Illuminate\Queue\SerializesModels

### Community 31 - "User Controller"
Cohesion: 0.13
Nodes (15): autoprefixer, devDependencies, autoprefixer, react, react-dom, @tailwindcss/forms, @types/downloadjs, @types/react (+7 more)

### Community 32 - "UI/Export Package Dependencies"
Cohesion: 0.13
Nodes (15): require, guzzlehttp/guzzle, inertiajs/inertia-laravel, laravel/framework, laravel/pulse, laravel/sanctum, laravel/socialite, laravel/tinker (+7 more)

### Community 33 - "Composer Package Metadata"
Cohesion: 0.21
Nodes (3): SellingSessionController, SellingSession, SellingTransactionFactory

### Community 34 - "Auth Feature Tests"
Cohesion: 0.22
Nodes (10): NavbarProps, ListItem, ListItemProps, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger (+2 more)

### Community 36 - "Product List Page"
Cohesion: 0.15
Nodes (12): autoload-dev, psr-4, description, keywords, license, minimum-stability, name, prefer-stable (+4 more)

### Community 37 - "Composer Dev Dependencies"
Cohesion: 0.23
Nodes (3): Illuminate\Foundation\Testing\RefreshDatabase, EmailVerificationTest, RegistrationTest

### Community 38 - "Composer Lifecycle Scripts"
Cohesion: 0.20
Nodes (12): jszip, maatwebsite/excel, milon/barcode, phpoffice/phpspreadsheet, ProductController, SupplierController, dom-to-image-more, file-saver (+4 more)

### Community 39 - "Laravel Pulse Config"
Cohesion: 0.23
Nodes (6): DangerButton(), Modal(), SecondaryButton(), DeleteUserForm(), UpdatePasswordForm(), UpdateProfileInformation()

### Community 40 - "Barcode/Export Libraries"
Cohesion: 0.20
Nodes (11): resources/js/app.tsx, Backsite (admin/back-office area), Cashier / POS System, Frontsite (cashier-facing flows), Inertia.js, Laravel 10 (PHP 8.1), React 18, Route naming mirrors Inertia page path (+3 more)

### Community 41 - "Password & Registration Tests"
Cohesion: 0.22
Nodes (5): CreatesApplication, Illuminate\Foundation\Testing\TestCase, PasswordUpdateTest, ExampleTest, TestCase

### Community 42 - "Chart Component"
Cohesion: 0.29
Nodes (9): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+1 more)

### Community 43 - "Sheet UI Primitive"
Cohesion: 0.20
Nodes (10): require-dev, barryvdh/laravel-debugbar, fakerphp/faker, laravel/breeze, laravel/pint, laravel/sail, mockery/mockery, nunomaduro/collision (+2 more)

### Community 44 - "Profile Controller"
Cohesion: 0.20
Nodes (10): scripts, post-autoload-dump, post-create-project-cmd, post-root-package-install, post-update-cmd, Illuminate\\Foundation\\ComposerScripts::postAutoloadDump, @php artisan key:generate --ansi, @php artisan package:discover --ansi (+2 more)

### Community 45 - "Auth Middleware Gates"
Cohesion: 0.20
Nodes (9): pulse.cache, pulse.exceptions, pulse.queues, pulse.servers, pulse.slow-jobs, pulse.slow-outgoing-requests, pulse.slow-queries, pulse.slow-requests (+1 more)

### Community 46 - "Selling Transaction Job"
Cohesion: 0.27
Nodes (4): columns, ProductSellingTransaction, DataTable(), ProductSellingTransactionPage()

### Community 47 - "App Service Providers"
Cohesion: 0.31
Nodes (4): columns, InSupplierProduct, DataTable(), InSupplierProductPage()

### Community 48 - "Danger/Delete UI Components"
Cohesion: 0.33
Nodes (5): columns(), Product, DataTable(), ProductPage(), ProductPageProps

### Community 49 - "Login Request Validation"
Cohesion: 0.25
Nodes (8): SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle, sheetVariants

### Community 50 - "Console Kernel"
Cohesion: 0.32
Nodes (3): AppServiceProvider, BroadcastServiceProvider, Illuminate\Support\ServiceProvider

### Community 51 - "Out-Supplier Create Request"
Cohesion: 0.32
Nodes (4): AsideHeader(), Calendar(), CalendarDayButton(), PopoverContent

### Community 52 - "User Update Request"
Cohesion: 0.36
Nodes (4): columns, Role, DataTable(), RolePage()

### Community 54 - "RBAC System Design"
Cohesion: 0.40
Nodes (3): Kernel, Illuminate\Console\Scheduling\Schedule, Illuminate\Foundation\Console\Kernel

### Community 57 - "Password Reset Tests"
Cohesion: 0.40
Nodes (6): App\Http\Middleware\AuthGates, Custom role/permission authorization (not Spatie), HandleInertiaRequests, App\Models\Permission, App\Models\Role, App\Models\User

### Community 58 - "Role Update Request"
Cohesion: 0.33
Nodes (6): pestphp/pest-plugin, config, allow-plugins, optimize-autoloader, preferred-install, sort-packages

### Community 72 - "Exception Handler"
Cohesion: 0.40
Nodes (5): autoload, psr-4, App\\, Database\\Factories\\, Database\\Seeders\\

### Community 73 - "Google OAuth Controller"
Cohesion: 0.40
Nodes (5): dev-master, extra, branch-alias, laravel, dont-discover

### Community 75 - "Auth Service Provider"
Cohesion: 0.40
Nodes (4): private, scripts, build, dev

### Community 76 - "Route Service Provider"
Cohesion: 0.40
Nodes (5): Laracasts, Laravel Bootcamp, Laravel Documentation, Laravel Framework, MIT License

### Community 77 - "Example Unit Test"
Cohesion: 0.40
Nodes (3): Barcodes, Product, SellingProps

### Community 86 - "Year Rollover Staging Models"
Cohesion: 0.50
Nodes (3): PageProps, Role, User

### Community 94 - "Permission Table Migration"
Cohesion: 1.00
Nodes (3): App\Models\FutureProduct, App\Models\FutureSupplier, Year-based rollover via Future* staged records

### Community 95 - "Role Table Migration"
Cohesion: 0.67
Nodes (3): App\Models\Product, App\Models\ProductCategory, App\Models\Supplier

### Community 96 - "Permission Role Table Migration"
Cohesion: 0.67
Nodes (3): App\Models\ProductSellingTransaction, App\Models\SellingSession, App\Models\SellingTransaction

## Ambiguous Edges - Review These
- `App\Models\FutureProduct` → `Year-based rollover via Future* staged records`  [AMBIGUOUS]
  CLAUDE.md · relation: rationale_for
- `App\Models\FutureSupplier` → `Year-based rollover via Future* staged records`  [AMBIGUOUS]
  CLAUDE.md · relation: rationale_for

## Knowledge Gaps
- **232 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+227 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **96 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `App\Models\FutureProduct` and `Year-based rollover via Future* staged records`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._
- **What is the exact relationship between `App\Models\FutureSupplier` and `Year-based rollover via Future* staged records`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._
- **Why does `Supplier` connect `Statistics API` to `Form Input Components`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **Why does `Product` connect `Breeze Auth Controllers` to `npm devDependencies (Build Tools)`, `Data Table Page Components`, `Role & Permission API`, `Model Factories`, `Toast & Edit Dialogs`, `Product Controller`, `TypeScript Config`, `Core Controllers & Models`, `Statistics API`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Why does `cn()` connect `Drawer & Avatar UI` to `Shared Frontend UI Components`, `Database Seeders`, `Auth Feature Tests`, `Dashboard Stat Cards`, `Staging & Junction Models`, `Chart Component`, `Misc Backsite Controllers`, `Form Input Components`, `Auth Page Components`, `Login Request Validation`, `Out-Supplier Create Request`, `shadcn/ui Config`, `Navbar Components`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _232 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Shared Frontend UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.08922621251388374 - nodes in this community are weakly interconnected._