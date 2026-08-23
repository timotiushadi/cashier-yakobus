# Graph Report - .  (2026-08-23)

## Corpus Check
- 359 files · ~78,465 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1519 nodes · 3005 edges · 212 communities (124 shown, 88 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.8)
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
- Test Application Bootstrap
- Radix Dialog Type Fix
- class-variance-authority Dependency
- Data Table Pattern (Design Rationale)
- Supplier Stock Movement Models
- cmdk Dependency
- date-fns Dependency
- dayjs Dependency
- dom-to-image-more Dependency
- downloadjs Dependency
- FontAwesome Core Dependency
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
- Global Type Declarations
- PermissionRole Junction Model
- RoleUser Junction Model
- SellingExpenses Model
- SellingPayment Model
- Ziggy Route Helper
- Robots.txt Crawl Policy

## God Nodes (most connected - your core abstractions)
1. `cn()` - 159 edges
2. `Button` - 55 edges
3. `User` - 51 edges
4. `Controller` - 43 edges
5. `Product` - 38 edges
6. `Supplier` - 37 edges
7. `Toast` - 25 edges
8. `Authenticated()` - 24 edges
9. `InputLabel()` - 23 edges
10. `Role` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Laravel Framework` --semantically_similar_to--> `Laravel 10 (PHP 8.1)`  [INFERRED] [semantically similar]
  README.md → CLAUDE.md
- `CommandEmpty` --calls--> `cn()`  [EXTRACTED]
  resources/js/Components/Atom/MultipleSelect.tsx → resources/js/lib/utils.ts
- `AlertDialogOverlay` --calls--> `cn()`  [EXTRACTED]
  resources/js/Components/ui/alert-dialog.tsx → resources/js/lib/utils.ts
- `ButtonGroupText()` --calls--> `cn()`  [EXTRACTED]
  resources/js/Components/ui/button-group.tsx → resources/js/lib/utils.ts
- `ButtonGroupSeparator()` --calls--> `cn()`  [EXTRACTED]
  resources/js/Components/ui/button-group.tsx → resources/js/lib/utils.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Custom RBAC authorization pattern (Role/Permission/PermissionRole/RoleUser + AuthGates + HandleInertiaRequests)** — claude_md_role_model, claude_md_permission_model, claude_md_permissionrole_model, claude_md_roleuser_model, claude_md_authgates_middleware, claude_md_handleinertiarequests [EXTRACTED 0.90]
- **Barcode/export flow (controllers + backend and frontend export libraries)** — claude_md_productcontroller, claude_md_suppliercontroller, claude_md_milon_barcode, claude_md_jszip, claude_md_html2canvas [EXTRACTED 0.90]
- **Core application tech stack** — claude_md_laravel, claude_md_inertia_js, claude_md_react, claude_md_typescript [EXTRACTED 0.90]

## Communities (212 total, 88 thin omitted)

### Community 0 - "Shared Frontend UI Components"
Cohesion: 0.06
Nodes (65): AsideHeader(), DataTableProps, GrandTotalModal(), DataTableProps, BarcodeSellingDialog(), DataTableProps, ResetWithAlert(), YearFilterButtons() (+57 more)

### Community 1 - "Cashier/POS UI Components"
Cohesion: 0.05
Nodes (37): ApplicationLogo(), BarcodeCard(), ButtonWithAlert(), HistoryCard(), BarcodeCard(), BarcodeScanner(), CartSection(), CloseSession() (+29 more)

### Community 2 - "Database Seeders"
Cohesion: 0.05
Nodes (18): DatabaseSeeder, FutureProductSeeder, FutureSupplierSeeder, InSupplierProductTransactionSeeder, OutSupplierProductTransactionSeeder, PermissionSeeder, ProductCategorySeeder, ProductSeeder (+10 more)

### Community 3 - "npm devDependencies (Build Tools)"
Cohesion: 0.04
Nodes (45): autoprefixer, axios, @headlessui/react, @inertiajs/react, laravel-vite-plugin, devDependencies, autoprefixer, axios (+37 more)

### Community 4 - "Data Table Page Components"
Cohesion: 0.07
Nodes (25): columns, InSupplierProduct, DataTable(), InSupplierProductPage(), columns, Permission, DataTable(), PermissionPage() (+17 more)

### Community 5 - "Dashboard Stat Cards"
Cohesion: 0.14
Nodes (27): AsideContent(), TotalProductsCard(), TotalSupplierCard(), TotalTransactionsCard(), APIMonthItem, APIResponse, lastSixMonthsFullNames(), MONTH_FMT (+19 more)

### Community 6 - "Role & Permission API"
Cohesion: 0.07
Nodes (6): RoleController, Permission, Role, PermissionRoleSeeder, Illuminate\Database\Eloquent\Relations\BelongsToMany, Illuminate\Database\Eloquent\Relations\HasMany

### Community 7 - "Breeze Auth Controllers"
Cohesion: 0.14
Nodes (11): AuthenticatedSessionController, ConfirmablePasswordController, EmailVerificationNotificationController, EmailVerificationPromptController, NewPasswordController, PasswordController, PasswordResetLinkController, RegisteredUserController (+3 more)

### Community 8 - "Sidebar Navigation Components"
Cohesion: 0.09
Nodes (30): AppSidebar(), TooltipSidebar(), Sidebar, SidebarContent, SidebarContext, SidebarFooter, SidebarGroup, SidebarGroupAction (+22 more)

### Community 9 - "Staging & Junction Models"
Cohesion: 0.14
Nodes (10): FutureProduct, FutureSupplier, OutSupplierProductTransaction, PermissionRole, ProductCategory, RoleUser, SellingExpenses, Illuminate\Database\Eloquent\Factories\HasFactory (+2 more)

### Community 10 - "Model Factories"
Cohesion: 0.09
Nodes (11): InSupplierProductTransactionFactory, ProductCategoryFactory, ProductFactory, ProductSellingTransactionFactory, SellingExpensesFactory, SellingPaymentFactory, SellingSessionFactory, SupplierFactory (+3 more)

### Community 11 - "Misc Backsite Controllers"
Cohesion: 0.08
Nodes (14): LoginController, VerifyEmailController, Controller, OutSupplierProductTransactionController, PermissionRoleController, ProductCategoryController, ProductSellingTransactionPageController, RoleUserController (+6 more)

### Community 12 - "Form Input Components"
Cohesion: 0.24
Nodes (7): InputError(), InputLabel(), SelectContent, SelectItem, SelectLabel, SelectTrigger, Authenticated()

### Community 13 - "Drawer & Avatar UI"
Cohesion: 0.13
Nodes (22): Avatar, AvatarFallback, AvatarImage, Drawer(), DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader() (+14 more)

### Community 14 - "Multi-Select Component"
Cohesion: 0.11
Nodes (22): CommandEmpty, GroupOption, isOptionsExist(), MultipleSelector, MultipleSelectorProps, MultipleSelectorRef, Option, removePickedOption() (+14 more)

### Community 15 - "Auth Page Components"
Cohesion: 0.18
Nodes (5): Checkbox(), PrimaryButton(), Guest(), UpdatePasswordForm(), UpdateProfileInformation()

### Community 16 - "Toast & Edit Dialogs"
Cohesion: 0.14
Nodes (15): EditPermission(), EditTitle(), Action, ActionType, actionTypes, addToRemoveQueue(), dispatch(), genId() (+7 more)

### Community 17 - "Monthly Report Export"
Cohesion: 0.13
Nodes (10): MonthlyReportExport, WeeklyReportSheet, Maatwebsite\Excel\Concerns\FromCollection, Maatwebsite\Excel\Concerns\ShouldAutoSize, Maatwebsite\Excel\Concerns\WithColumnWidths, Maatwebsite\Excel\Concerns\WithEvents, Maatwebsite\Excel\Concerns\WithHeadings, Maatwebsite\Excel\Concerns\WithMapping (+2 more)

### Community 19 - "Selling Transaction Controllers"
Cohesion: 0.13
Nodes (4): ProductSellingTransactionController, SellingTransactionController, SellingTransaction, Illuminate\Database\Eloquent\Relations\HasOne

### Community 20 - "Supplier Controller & Barcode Printing"
Cohesion: 0.16
Nodes (3): SupplierController, Supplier, OutSupplierProductTransactionFactory

### Community 21 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): resources/js/**/*.d.ts, resources/js/**/*.ts, resources/js/**/*.tsx, ./vendor/tightenco/ziggy, compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames (+10 more)

### Community 22 - "Permission Controller & Auth Middleware"
Cohesion: 0.11
Nodes (5): PermissionController, Authenticate, HandleInertiaRequests, Illuminate\Auth\Middleware\Authenticate, Inertia\Middleware

### Community 23 - "shadcn/ui Config"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 25 - "Project Architecture Overview"
Cohesion: 0.14
Nodes (15): resources/js/app.tsx, Backsite (admin/back-office area), Cashier / POS System, Frontsite (cashier-facing flows), Inertia.js, Laravel 10 (PHP 8.1), React 18, Route naming mirrors Inertia page path (+7 more)

### Community 26 - "Composer Runtime Dependencies"
Cohesion: 0.13
Nodes (15): require, guzzlehttp/guzzle, inertiajs/inertia-laravel, laravel/framework, laravel/pulse, laravel/sanctum, laravel/socialite, laravel/tinker (+7 more)

### Community 27 - "Selling Session Controller"
Cohesion: 0.21
Nodes (3): SellingSessionController, SellingSession, SellingTransactionFactory

### Community 28 - "Navbar Components"
Cohesion: 0.22
Nodes (10): NavbarProps, ListItem, ListItemProps, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger (+2 more)

### Community 30 - "Statistics API"
Cohesion: 0.18
Nodes (3): StatisticController, ProductSellingTransaction, SellingPayment

### Community 32 - "UI/Export Package Dependencies"
Cohesion: 0.15
Nodes (13): clsx, file-saver, @fortawesome/react-fontawesome, html2canvas, dependencies, clsx, file-saver, @fortawesome/react-fontawesome (+5 more)

### Community 33 - "Composer Package Metadata"
Cohesion: 0.15
Nodes (12): autoload-dev, psr-4, description, keywords, license, minimum-stability, name, prefer-stable (+4 more)

### Community 34 - "Auth Feature Tests"
Cohesion: 0.18
Nodes (5): CreatesApplication, Illuminate\Foundation\Testing\TestCase, AuthenticationTest, ExampleTest, TestCase

### Community 35 - "User Model & Profile Tests"
Cohesion: 0.27
Nodes (5): User, Illuminate\Foundation\Auth\User, Illuminate\Notifications\Notifiable, Laravel\Sanctum\HasApiTokens, ProfileTest

### Community 36 - "Product List Page"
Cohesion: 0.27
Nodes (6): columns(), Product, DataTable(), ProductPage(), ProductPageProps, Checkbox

### Community 37 - "Composer Dev Dependencies"
Cohesion: 0.20
Nodes (10): require-dev, barryvdh/laravel-debugbar, fakerphp/faker, laravel/breeze, laravel/pint, laravel/sail, mockery/mockery, nunomaduro/collision (+2 more)

### Community 38 - "Composer Lifecycle Scripts"
Cohesion: 0.20
Nodes (10): scripts, post-autoload-dump, post-create-project-cmd, post-root-package-install, post-update-cmd, Illuminate\\Foundation\\ComposerScripts::postAutoloadDump, @php artisan key:generate --ansi, @php artisan package:discover --ansi (+2 more)

### Community 39 - "Laravel Pulse Config"
Cohesion: 0.20
Nodes (9): pulse.cache, pulse.exceptions, pulse.queues, pulse.servers, pulse.slow-jobs, pulse.slow-outgoing-requests, pulse.slow-queries, pulse.slow-requests (+1 more)

### Community 40 - "Barcode/Export Libraries"
Cohesion: 0.28
Nodes (9): dom-to-image-more, file-saver, html2canvas, jszip, maatwebsite/excel, milon/barcode, phpoffice/phpspreadsheet, ProductController (+1 more)

### Community 41 - "Password & Registration Tests"
Cohesion: 0.28
Nodes (3): Illuminate\Foundation\Testing\RefreshDatabase, PasswordUpdateTest, RegistrationTest

### Community 42 - "Chart Component"
Cohesion: 0.33
Nodes (7): ChartContext, ChartContextProps, ChartLegendContent, ChartTooltipContent, getPayloadConfigFromPayload(), THEMES, useChart()

### Community 43 - "Sheet UI Primitive"
Cohesion: 0.25
Nodes (8): SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle, sheetVariants

### Community 45 - "Auth Middleware Gates"
Cohesion: 0.43
Nodes (4): AuthGates, RedirectIfAuthenticated, Closure, Symfony\Component\HttpFoundation\Response

### Community 46 - "Selling Transaction Job"
Cohesion: 0.43
Nodes (6): ProductSellingTransactionJob, Illuminate\Bus\Queueable, Illuminate\Contracts\Queue\ShouldQueue, Illuminate\Foundation\Bus\Dispatchable, Illuminate\Queue\InteractsWithQueue, Illuminate\Queue\SerializesModels

### Community 47 - "App Service Providers"
Cohesion: 0.32
Nodes (3): AppServiceProvider, BroadcastServiceProvider, Illuminate\Support\ServiceProvider

### Community 48 - "Danger/Delete UI Components"
Cohesion: 0.36
Nodes (4): DangerButton(), Modal(), SecondaryButton(), DeleteUserForm()

### Community 50 - "Console Kernel"
Cohesion: 0.40
Nodes (3): Kernel, Illuminate\Console\Scheduling\Schedule, Illuminate\Foundation\Console\Kernel

### Community 54 - "RBAC System Design"
Cohesion: 0.40
Nodes (6): App\Http\Middleware\AuthGates, Custom role/permission authorization (not Spatie), HandleInertiaRequests, App\Models\Permission, App\Models\Role, App\Models\User

### Community 55 - "Composer Config Settings"
Cohesion: 0.33
Nodes (6): pestphp/pest-plugin, config, allow-plugins, optimize-autoloader, preferred-install, sort-packages

### Community 67 - "Composer Autoload Config"
Cohesion: 0.40
Nodes (5): autoload, psr-4, App\\, Database\\Factories\\, Database\\Seeders\\

### Community 68 - "Composer Extra Config"
Cohesion: 0.40
Nodes (5): dev-master, extra, branch-alias, laravel, dont-discover

### Community 69 - "Barcode Selling Page"
Cohesion: 0.40
Nodes (3): Barcodes, Product, SellingProps

### Community 78 - "Shared TS Type Definitions"
Cohesion: 0.50
Nodes (3): PageProps, Role, User

### Community 86 - "Year Rollover Staging Models"
Cohesion: 1.00
Nodes (3): App\Models\FutureProduct, App\Models\FutureSupplier, Year-based rollover via Future* staged records

### Community 87 - "Product/Supplier Core Models"
Cohesion: 0.67
Nodes (3): App\Models\Product, App\Models\ProductCategory, App\Models\Supplier

### Community 88 - "Selling Transaction Models"
Cohesion: 0.67
Nodes (3): App\Models\ProductSellingTransaction, App\Models\SellingSession, App\Models\SellingTransaction

## Ambiguous Edges - Review These
- `App\Models\FutureProduct` → `Year-based rollover via Future* staged records`  [AMBIGUOUS]
  CLAUDE.md · relation: rationale_for
- `App\Models\FutureSupplier` → `Year-based rollover via Future* staged records`  [AMBIGUOUS]
  CLAUDE.md · relation: rationale_for

## Knowledge Gaps
- **234 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+229 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **88 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `App\Models\FutureProduct` and `Year-based rollover via Future* staged records`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._
- **What is the exact relationship between `App\Models\FutureSupplier` and `Year-based rollover via Future* staged records`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._
- **Why does `User` connect `User Model & Profile Tests` to `Database Seeders`, `Auth Feature Tests`, `Role & Permission API`, `Breeze Auth Controllers`, `Email Verification Tests`, `Google OAuth Controller`, `Staging & Junction Models`, `Password Confirmation Tests`, `Profile Controller`, `Password & Registration Tests`, `App Service Providers`, `User Update Request`, `Permission Controller & Auth Middleware`, `Core Controllers & Models`, `Password Reset Tests`, `User Controller`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `cn()` connect `Drawer & Avatar UI` to `Shared Frontend UI Components`, `Cashier/POS UI Components`, `Product List Page`, `Dashboard Stat Cards`, `Data Table Page Components`, `Sidebar Navigation Components`, `Chart Component`, `Sheet UI Primitive`, `Form Input Components`, `Multi-Select Component`, `Navbar Components`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Why does `Controller` connect `Misc Backsite Controllers` to `Role & Permission API`, `Breeze Auth Controllers`, `Google OAuth Controller`, `Profile Controller`, `Product Controller`, `Selling Transaction Controllers`, `Supplier Controller & Barcode Printing`, `Permission Controller & Auth Middleware`, `Selling Session Controller`, `In-Supplier Transaction Controller`, `Statistics API`, `User Controller`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _234 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Shared Frontend UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.056467181467181465 - nodes in this community are weakly interconnected._