# Graph Report - .  (2026-08-27)

## Corpus Check
- 380 files · ~88,744 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1610 nodes · 3360 edges · 206 communities (128 shown, 78 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 120
- Community 121
- Community 123
- Community 124
- Community 125
- Community 126
- Community 127
- Community 128
- Community 129
- Community 130
- Community 131
- Community 132
- Community 133
- Community 134
- Community 135
- Community 136
- Community 137
- Community 138
- Community 139
- Community 140
- Community 141
- Community 142
- Community 143
- Community 144
- Community 145
- Community 146
- Community 147
- Community 148
- Community 149
- Community 150
- Community 151
- Community 152
- Community 153
- Community 154
- Community 155
- Community 156
- Community 157
- Community 158
- Community 159
- Community 160
- Community 161
- Community 162
- Community 163
- Community 164
- Community 165
- Community 173
- Community 175
- Community 195

## God Nodes (most connected - your core abstractions)
1. `cn()` - 159 edges
2. `Button` - 58 edges
3. `User` - 51 edges
4. `Supplier` - 45 edges
5. `Controller` - 44 edges
6. `Product` - 41 edges
7. `Toast` - 34 edges
8. `Authenticated()` - 26 edges
9. `InputLabel()` - 23 edges
10. `README.md Project Overview` - 22 edges

## Surprising Connections (you probably didn't know these)
- `RBAC Feature (README)` --semantically_similar_to--> `Custom Role/Permission Authorization`  [INFERRED] [semantically similar]
  README.md → CLAUDE.md
- `Barcode PNG/ZIP Export` --conceptually_related_to--> `jszip Library`  [INFERRED]
  README.md → CLAUDE.md
- `Permission/Role/User Management Pages` --conceptually_related_to--> `Backsite Admin Area`  [EXTRACTED]
  README.md → CLAUDE.md
- `Alur Jual (/selling)` --conceptually_related_to--> `Frontsite Cashier Flows`  [EXTRACTED]
  README.md → CLAUDE.md
- `Barcode Printing` --conceptually_related_to--> `milon/barcode Package`  [INFERRED]
  README.md → CLAUDE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Custom RBAC System Components** — app_models_role, app_models_permission, app_models_permissionrole, app_models_roleuser, app_models_user, app_providers_appserviceprovider, resources_js_hooks_use_permission [EXTRACTED 0.95]
- **Backsite Master Data Management** — claude_backsite, readme_product_master_data, readme_supplier_master_data, readme_selling_session_management, readme_permission_role_user_pages [EXTRACTED 0.90]
- **Frontsite Cashier Transaction Flow** — claude_frontsite, readme_start_session, readme_selling_flow, readme_stok_masuk, readme_stok_keluar [EXTRACTED 0.95]

## Communities (206 total, 78 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (36): ApplicationLogo(), Checkbox(), DangerButton(), InputError(), InputLabel(), BarcodeCard(), Modal(), PrimaryButton() (+28 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (66): AsideContent(), AverageTransactionValueCard(), formatRupiah(), METHOD_COLORS, MethodRow, PaymentMethodBreakdownCard(), BreakdownRow, formatRupiah() (+58 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (33): ButtonWithAlert(), ActivateNewPeriodAlert(), BarcodeSellingDialog(), ResetWithAlert(), BarcodeCard(), BarcodeScanner(), CartSection(), CloseSession() (+25 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (18): DatabaseSeeder, FutureProductSeeder, FutureSupplierSeeder, InSupplierProductTransactionSeeder, OutSupplierProductTransactionSeeder, PermissionSeeder, ProductCategorySeeder, ProductSeeder (+10 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (45): autoprefixer, axios, @headlessui/react, @inertiajs/react, laravel-vite-plugin, devDependencies, autoprefixer, axios (+37 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (37): Backsite Admin Area, Barcode/Export Flow, dom-to-image-more Library, file-saver Library, Frontsite Cashier Flows, html2canvas Library, maatwebsite/excel Package, CLAUDE.md Architecture Guide (+29 more)

### Community 6 - "Community 6"
Cohesion: 0.18
Nodes (23): shadcn Data Table Pattern, DataTableProps, GrandTotalModal(), DataTableProps, DataTableProps, YearFilterButtons(), YearFilterButtonsProps, DataTableProps (+15 more)

### Community 7 - "Community 7"
Cohesion: 0.09
Nodes (30): AppSidebar(), TooltipSidebar(), Sidebar, SidebarContent, SidebarContext, SidebarFooter, SidebarGroup, SidebarGroupAction (+22 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (21): columns, InSupplierProduct, DataTable(), InSupplierProductPage(), columns, Permission, DataTable(), PermissionPage() (+13 more)

### Community 9 - "Community 9"
Cohesion: 0.15
Nodes (10): FutureProduct, FutureSupplier, OutSupplierProductTransaction, PermissionRole, RoleUser, SellingExpenses, Illuminate\Database\Eloquent\Factories\HasFactory, Illuminate\Database\Eloquent\Model (+2 more)

### Community 10 - "Community 10"
Cohesion: 0.08
Nodes (7): InSupplierProductTransactionCreateRequest, ProductSellingTransactionCreateRequest, RoleUpdateRequest, SupplierMenuImportCommitRequest, SupplierMenuImportRequest, SupplierProductUpdateRequest, Illuminate\Foundation\Http\FormRequest

### Community 11 - "Community 11"
Cohesion: 0.09
Nodes (11): InSupplierProductTransactionFactory, OutSupplierProductTransactionFactory, ProductCategoryFactory, ProductFactory, ProductSellingTransactionFactory, SellingExpensesFactory, SellingPaymentFactory, SellingSessionFactory (+3 more)

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (5): Permission, Role, PermissionRoleSeeder, Illuminate\Database\Eloquent\Relations\BelongsToMany, Illuminate\Database\Eloquent\Relations\HasMany

### Community 13 - "Community 13"
Cohesion: 0.12
Nodes (21): Avatar, AvatarFallback, AvatarImage, DialogContent, DialogDescription, DialogFooter(), DialogHeader(), DialogOverlay (+13 more)

### Community 14 - "Community 14"
Cohesion: 0.13
Nodes (11): MonthlyReportExport, WeeklyReportSheet, SupplierMenuTemplateExport, Maatwebsite\Excel\Concerns\FromCollection, Maatwebsite\Excel\Concerns\ShouldAutoSize, Maatwebsite\Excel\Concerns\WithColumnWidths, Maatwebsite\Excel\Concerns\WithEvents, Maatwebsite\Excel\Concerns\WithHeadings (+3 more)

### Community 15 - "Community 15"
Cohesion: 0.11
Nodes (22): CommandEmpty, GroupOption, isOptionsExist(), MultipleSelector, MultipleSelectorProps, MultipleSelectorRef, Option, removePickedOption() (+14 more)

### Community 16 - "Community 16"
Cohesion: 0.13
Nodes (4): SupplierController, SupplierMenuImportController, ProductCategory, Supplier

### Community 17 - "Community 17"
Cohesion: 0.15
Nodes (7): AuthenticatedSessionController, ConfirmablePasswordController, EmailVerificationPromptController, PasswordResetLinkController, RegisteredUserController, Illuminate\Http\RedirectResponse, Inertia\Response

### Community 18 - "Community 18"
Cohesion: 0.10
Nodes (12): EmailVerificationNotificationController, LoginController, Controller, PermissionRoleController, ProductCategoryController, ProductSellingTransactionPageController, RoleUserController, SellingExpensesController (+4 more)

### Community 19 - "Community 19"
Cohesion: 0.17
Nodes (3): ProductController, Product, BarcodeGenerator

### Community 20 - "Community 20"
Cohesion: 0.15
Nodes (3): StatisticController, ProductSellingTransaction, SellingPayment

### Community 21 - "Community 21"
Cohesion: 0.11
Nodes (18): resources/js/**/*.d.ts, resources/js/**/*.ts, resources/js/**/*.tsx, ./vendor/tightenco/ziggy, compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames (+10 more)

### Community 22 - "Community 22"
Cohesion: 0.16
Nodes (7): NewPasswordController, PasswordController, Authenticate, HandleInertiaRequests, Illuminate\Auth\Middleware\Authenticate, Illuminate\Http\Request, Inertia\Middleware

### Community 23 - "Community 23"
Cohesion: 0.16
Nodes (5): SellingTransactionController, SellingTransaction, SellingTransactionFactory, Illuminate\Database\Eloquent\Relations\HasOne, Alur Jual (/selling)

### Community 24 - "Community 24"
Cohesion: 0.12
Nodes (16): aliases, components, hooks, lib, ui, utils, rsc, $schema (+8 more)

### Community 25 - "Community 25"
Cohesion: 0.20
Nodes (10): columns(), Product, DataTable(), ProductPage(), ProductPageProps, columns, Supplier, DataTable() (+2 more)

### Community 26 - "Community 26"
Cohesion: 0.17
Nodes (3): ProductSellingTransactionController, SellingSessionController, SellingSession

### Community 27 - "Community 27"
Cohesion: 0.19
Nodes (6): User, Illuminate\Foundation\Auth\User, Illuminate\Notifications\Notifiable, Laravel\Sanctum\HasApiTokens, PasswordConfirmationTest, ProfileTest

### Community 28 - "Community 28"
Cohesion: 0.13
Nodes (15): require, guzzlehttp/guzzle, inertiajs/inertia-laravel, laravel/framework, laravel/pulse, laravel/sanctum, laravel/socialite, laravel/tinker (+7 more)

### Community 29 - "Community 29"
Cohesion: 0.20
Nodes (11): NavbarProps, ListItem, ListItemProps, NavigationMenu, NavigationMenuContent, NavigationMenuIndicator, NavigationMenuList, NavigationMenuTrigger (+3 more)

### Community 30 - "Community 30"
Cohesion: 0.21
Nodes (6): LogControllerActivity, RedirectIfAuthenticated, ControllerActionCatalog, Closure, static, Symfony\Component\HttpFoundation\Response

### Community 32 - "Community 32"
Cohesion: 0.24
Nodes (4): SupplierMenuImport, Maatwebsite\Excel\Concerns\WithHeadingRow, pending_activation Field, Staged Pricing / Aktifkan Periode Baru

### Community 34 - "Community 34"
Cohesion: 0.18
Nodes (8): AuthGates Middleware (Removed Dead Code), AppServiceProvider, BroadcastServiceProvider, Custom Role/Permission Authorization, Illuminate\Support\ServiceProvider, Google OAuth via laravel/socialite, Login via Laravel Breeze, RBAC Feature (README)

### Community 35 - "Community 35"
Cohesion: 0.21
Nodes (3): Illuminate\Foundation\Testing\RefreshDatabase, AuthenticationTest, RegistrationTest

### Community 36 - "Community 36"
Cohesion: 0.15
Nodes (13): clsx, file-saver, @fortawesome/react-fontawesome, html2canvas, html-to-image, dependencies, clsx, file-saver (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.15
Nodes (12): autoload-dev, psr-4, description, keywords, license, minimum-stability, name, prefer-stable (+4 more)

### Community 38 - "Community 38"
Cohesion: 0.22
Nodes (6): HistoryCard(), ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Separator

### Community 41 - "Community 41"
Cohesion: 0.25
Nodes (5): CsvUploadRequest, Controller Resource Method Pattern, jszip Library, milon/barcode Package, Barcode Printing

### Community 42 - "Community 42"
Cohesion: 0.22
Nodes (5): CreatesApplication, Illuminate\Foundation\Testing\TestCase, PasswordUpdateTest, ExampleTest, TestCase

### Community 43 - "Community 43"
Cohesion: 0.29
Nodes (9): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle, toastVariants (+1 more)

### Community 44 - "Community 44"
Cohesion: 0.20
Nodes (10): require-dev, barryvdh/laravel-debugbar, fakerphp/faker, laravel/breeze, laravel/pint, laravel/sail, mockery/mockery, nunomaduro/collision (+2 more)

### Community 45 - "Community 45"
Cohesion: 0.20
Nodes (10): scripts, post-autoload-dump, post-create-project-cmd, post-root-package-install, post-update-cmd, Illuminate\\Foundation\\ComposerScripts::postAutoloadDump, @php artisan key:generate --ansi, @php artisan package:discover --ansi (+2 more)

### Community 46 - "Community 46"
Cohesion: 0.20
Nodes (9): pulse.cache, pulse.exceptions, pulse.queues, pulse.servers, pulse.slow-jobs, pulse.slow-outgoing-requests, pulse.slow-queries, pulse.slow-requests (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.27
Nodes (4): columns, ProductSellingTransaction, DataTable(), ProductSellingTransactionPage()

### Community 48 - "Community 48"
Cohesion: 0.36
Nodes (7): Drawer(), DrawerContent, DrawerDescription, DrawerFooter(), DrawerHeader(), DrawerOverlay, DrawerTitle

### Community 49 - "Community 49"
Cohesion: 0.25
Nodes (8): SheetContent, SheetContentProps, SheetDescription, SheetFooter(), SheetHeader(), SheetOverlay, SheetTitle, sheetVariants

### Community 53 - "Community 53"
Cohesion: 0.36
Nodes (4): columns, Role, DataTable(), RolePage()

### Community 54 - "Community 54"
Cohesion: 0.36
Nodes (4): columns, User, DataTable(), UserPage()

### Community 56 - "Community 56"
Cohesion: 0.40
Nodes (3): Kernel, Illuminate\Console\Scheduling\Schedule, Illuminate\Foundation\Console\Kernel

### Community 57 - "Community 57"
Cohesion: 0.40
Nodes (3): Handler, Illuminate\Foundation\Exceptions\Handler, Throwable

### Community 60 - "Community 60"
Cohesion: 0.33
Nodes (6): pestphp/pest-plugin, config, allow-plugins, optimize-autoloader, preferred-install, sort-packages

### Community 67 - "Community 67"
Cohesion: 0.40
Nodes (5): autoload, psr-4, App\\, Database\\Factories\\, Database\\Seeders\\

### Community 68 - "Community 68"
Cohesion: 0.40
Nodes (5): dev-master, extra, branch-alias, laravel, dont-discover

### Community 69 - "Community 69"
Cohesion: 0.60
Nodes (3): AsideHeader(), Calendar(), CalendarDayButton()

### Community 70 - "Community 70"
Cohesion: 0.40
Nodes (3): Barcodes, Product, SellingProps

### Community 77 - "Community 77"
Cohesion: 0.50
Nodes (3): PageProps, Role, User

## Knowledge Gaps
- **235 isolated node(s):** `$schema`, `style`, `rsc`, `tsx`, `config` (+230 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **78 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `Community 27` to `Community 33`, `Community 34`, `Community 3`, `Community 35`, `Community 72`, `Community 9`, `Community 42`, `Community 12`, `Community 78`, `Community 17`, `Community 51`, `Community 22`, `Community 59`, `Community 62`, `Community 31`?**
  _High betweenness centrality (0.102) - this node is a cross-community bridge._
- **Why does `cn()` connect `Community 13` to `Community 0`, `Community 1`, `Community 2`, `Community 69`, `Community 38`, `Community 6`, `Community 8`, `Community 7`, `Community 43`, `Community 15`, `Community 48`, `Community 49`, `Community 29`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `Alur Jual (/selling)` connect `Community 23` to `Community 2`, `Community 5`, `Community 31`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `rsc` to the rest of the system?**
  _235 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.060483159936519135 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06664964249233912 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09216255442670537 - nodes in this community are weakly interconnected._