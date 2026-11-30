# Graph Report - wapifood  (2026-11-27)

## Corpus Check
- 264 files · ~158,646 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 3, .example 1, (none) 1)

## Summary
- 1474 nodes · 4360 edges · 87 communities (58 shown, 29 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 118 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Order close and tips
- Parity and agent docs
- Tip method and extras
- Public web orders
- Waiter login schema
- App dependencies
- Kiosk and public routes
- Password and config
- Digital menu cart
- Table order token
- Restaurant profile RPCs
- Staff and purchases
- Help chat motion
- Tables tips QR
- Onboarding pages
- Tour guide tests
- Kitchen board
- Recipes import
- Import and time clock
- Dashboard tickets
- POS discounts
- Supplies inventory
- Supabase deploy
- Modifiers schema
- Mercado Pago checkout
- Menu and password UI
- Plan gate SQL
- Menu manager
- Kitchen kiosk pages
- Subscription payments
- Restaurant config
- Baseline live schema
- Migration phases docs
- Root layout
- Login and theme
- Migration blocks docs
- Navigation modules
- Landing and pricing
- Plans and caps
- Reports panel
- SaaS schema tables
- Product lists
- Branch locations SQL
- Parity gap docs
- Team invites
- Role home dashboard
- POS and tablet
- Pixel card effect
- Deploy and email docs
- Stock move types
- Side nav cache
- Multi branch SQL
- Screen inventory docs
- Command palette
- Side nav interaction
- Copy restaurant menu
- Screens carousel
- Merge transfer tables
- Customers page
- Legacy SQL warning
- RLS auto enable
- JSConfig paths
- Next config
- Restaurant slug

## God Nodes (most connected - your core abstractions)
1. `createClient()` - 168 edges
2. `public.orders` - 102 edges
3. `AppShell()` - 72 edges
4. `public.restaurants` - 70 edges
5. `public.order_items` - 70 edges
6. `public.dining_tables` - 62 edges
7. `PosBoard()` - 60 edges
8. `react` - 59 edges
9. `public.products` - 52 edges
10. `restaurantId()` - 51 edges

## Surprising Connections (you probably didn't know these)
- `034 paridad enums es borrador sustituido` --conceptually_related_to--> `Paridad legado a NewWapifood`  [INFERRED]
  supabase/legacy/README.md → docs/PARIDAD-LEGADO.md
- `unlockOk()` --indirect_call--> `restaurantId()`  [INFERRED]
  src/components/InventoryPinGate.jsx → src/app/importar/page.js
- `payWithMP()` --indirect_call--> `restaurantId()`  [INFERRED]
  src/components/SubscriptionPanel.jsx → src/app/importar/page.js
- `Agente Wapifood: lote de planes, sucursales, propinas, corte, devoluciones y precios` --conceptually_related_to--> `Respuestas de Hugo: mesas por plan, propina, turno, inventario, reembolsos y sucursales`  [INFERRED]
  .github/agents/wapifood.agent.md → Cambios.txt
- `La propina debe ser transparente: hoy va a un bote y se reparte al final` --rationale_for--> `Propina transparente: 10/15/20 o libre; efectivo al cajón y tarjeta solo registrada; reparto al mesero`  [EXTRACTED]
  Cambios.txt → .github/agents/wapifood.agent.md

## Import Cycles
- None detected.

## Communities (87 total, 29 thin omitted)

### Community 0 - "Order close and tips"
Cohesion: 0.06
Nodes (60): one_open_order_per_table, public.close_order(), public.register_merma(), public.confirm_web_order(), public.ensure_channel_tables(), public.cancel_order(), public.ensure_order_public_code(), public.set_order_status() (+52 more)

### Community 1 - "Parity and agent docs"
Cohesion: 0.08
Nodes (65): Reglas de agente Next.js: esta versión no es la de costumbre, ApiWapifood: contrato de cambio_estatus, tables/status y pagos, Bloques L1 a L5: modelo de estados, cocina, POS y mesas, canales, cierre y stock, Respuestas de Hugo: mesas por plan, propina, turno, inventario, reembolsos y sucursales, RPC close_order: marca pagada, guarda método y propina, libera la mesa y evita cobrar dos veces, Comparativa de vistas y paridad WapifoodFront vs NewWapifood, Caja: abrir con fondo, corte X y corte Z; se cobra aunque la caja esté cerrada, Referencia visual Amrit Palace: parchment, saffron y tipografía editorial (+57 more)

### Community 2 - "Tip method and extras"
Cohesion: 0.07
Nodes (47): public.close_order(), public.set_order_item_status(), cash_movements_order_id_idx, cash_movements_restaurant_id_idx, cash_movements_session_id_idx, cash_sessions_one_open, cash_sessions_restaurant_id_idx, customers_restaurant_id_idx (+39 more)

### Community 3 - "Public web orders"
Cohesion: 0.08
Nodes (46): order_items_one_per_notes, public.place_public_order(), public.place_public_order(), public.place_public_order(), public.place_public_order(), public.place_public_order(), public.place_public_order(), trg_order_items_status (+38 more)

### Community 4 - "Waiter login schema"
Cohesion: 0.06
Nodes (34): public.waiter_login(), public.activate_plan(), public.subscriptions, subscriptions_restaurant_idx, public.activate_plan(), public.subscriptions, public.waiter_login(), waiter_tables_table_id_idx (+26 more)

### Community 5 - "App dependencies"
Cohesion: 0.05
Nodes (44): eslintConfig, dependencies, driver.js@^1.14.0, gsap@^3.15.0, @gsap/react@^2.1.2, next@16.4.6, qrcode@^1.5.4, react@19.3.0 (+36 more)

### Community 6 - "Kiosk and public routes"
Cohesion: 0.08
Nodes (32): GET(), dynamic, KioskPage(), dynamic, PublicMenuPage(), dynamic, MeseroRestaurantPage(), dynamic (+24 more)

### Community 7 - "Password and config"
Cohesion: 0.09
Nodes (42): ActualizarPasswordPage(), onSubmit(), ConfigPage(), dynamic, RecuperarPage(), onSubmit(), submit(), MesasManager() (+34 more)

### Community 8 - "Digital menu cart"
Cohesion: 0.15
Nodes (31): DigitalMenu(), addFromDetail(), addQuick(), openDetail(), ExtrasLines(), ExtrasPicker(), ModifierGroups(), OmitPicker() (+23 more)

### Community 9 - "Table order token"
Cohesion: 0.13
Nodes (35): dynamic, MesaTokenPage(), cartLine(), ClosedTable(), groupsOf(), needsCustomize(), Sheet(), StatusWord() (+27 more)

### Community 10 - "Restaurant profile RPCs"
Cohesion: 0.10
Nodes (23): public.ensure_restaurant_profile(), public.set_order_waiter(), action_log_restaurant_created_idx, public.action_log, public.record_refund_delta(), public.ask_table_bill(), public.call_waiter(), public.close_open_table_sessions() (+15 more)

### Community 11 - "Staff and purchases"
Cohesion: 0.10
Nodes (23): ChecadorPage(), dynamic, ComprasPage(), dynamic, dynamic, EquipoPage(), dynamic, InsumosPage() (+15 more)

### Community 12 - "Help chat motion"
Cohesion: 0.09
Nodes (27): motion@^14.8.0, motion, AIChatCard(), DEFAULT_PROMPTS, HelpChat(), assignRef(), FILL_EASE, getCoverDiameter() (+19 more)

### Community 13 - "Tables tips QR"
Cohesion: 0.13
Nodes (24): CHANNELS, printQr(), PropinasPanel(), closePayout(), load(), printShares(), todayISO(), BILLS (+16 more)

### Community 14 - "Onboarding pages"
Cohesion: 0.08
Nodes (13): next, dynamic, metadata, dynamic, EmpezarPage(), dynamic, metadata, ExitoInner() (+5 more)

### Community 15 - "Tour guide tests"
Cohesion: 0.16
Nodes (19): alreadySeen(), placeCard(), remember(), TourGuide(), onAsk(), run(), homeTour(), screenFlag() (+11 more)

### Community 16 - "Kitchen board"
Cohesion: 0.14
Nodes (23): KitchenBoard(), chime(), confirmWeb(), markAllPreparado(), markDelivered(), refresh(), rejectWeb(), setItemStatus() (+15 more)

### Community 17 - "Recipes import"
Cohesion: 0.17
Nodes (22): toBaseQty(), dynamic, RecetasPage(), RecetasManager(), addExtra(), addLine(), formatLineQty(), onPickIngredient() (+14 more)

### Community 18 - "Import and time clock"
Cohesion: 0.12
Nodes (27): ImportarPage(), onIngredients(), onProducts(), restaurantId(), parseCsv(), ChecadorPanel(), load(), punch() (+19 more)

### Community 19 - "Dashboard tickets"
Cohesion: 0.16
Nodes (21): DashboardInsights(), statusMetaLabel(), OrderComments(), TicketCard(), cancel(), pdfTicket(), printTicket(), productName() (+13 more)

### Community 20 - "POS discounts"
Cohesion: 0.16
Nodes (25): MesaTools(), run(), PosBoard(), addItem(), applyLineDiscount(), applyOrderDiscount(), cancelOrder(), changeQty() (+17 more)

### Community 21 - "Supplies inventory"
Cohesion: 0.12
Nodes (20): daysUntil(), empty, InsumosManager(), onSave(), openMove(), reloadMoves(), remove(), requireUnlock() (+12 more)

### Community 22 - "Supabase deploy"
Cohesion: 0.10
Nodes (23): if, runs-on, steps, SUPABASE_ACCESS_TOKEN, SUPABASE_DB_PASSWORD, SUPABASE_PROJECT_ID, jobs, deploy (+15 more)

### Community 23 - "Modifiers schema"
Cohesion: 0.18
Nodes (14): modifier_groups_restaurant_idx, modifier_options_group_idx, order_item_modifiers_line_idx, public.modifier_groups, public.modifier_options, public.order_item_modifiers, public.order_subtotal(), public.product_modifier_groups (+6 more)

### Community 24 - "Mercado Pago checkout"
Cohesion: 0.23
Nodes (17): POST(), activateFromPayment(), GET(), handle(), POST(), getMpToken(), getSiteUrl(), mpCurrency() (+9 more)

### Community 25 - "Menu and password UI"
Cohesion: 0.26
Nodes (5): react, emptyProduct, ROLES, STYLES, toast

### Community 26 - "Plan gate SQL"
Cohesion: 0.13
Nodes (15): public.create_my_restaurant(), public.has_active_plan(), public.can_operate(), public.create_my_restaurant(), public.can_operate(), public.create_my_restaurant(), public.memberships, memberships_user_id_idx (+7 more)

### Community 27 - "Menu manager"
Cohesion: 0.13
Nodes (19): CartaPage(), dynamic, CartaManager(), addCategory(), applyInventoryMode(), deleteCategory(), loadGallery(), moveCategory() (+11 more)

### Community 28 - "Kitchen kiosk pages"
Cohesion: 0.14
Nodes (14): CocinaPage(), dynamic, dynamic, KioskoIndexPage(), dynamic, MenuIndexPage(), dynamic, PantallasPage() (+6 more)

### Community 29 - "Subscription payments"
Cohesion: 0.20
Nodes (15): dynamic, PagosPage(), SubscriptionPanel(), payWithMP(), getActivePlan(), getCurrentPlan(), getMembership(), getMemberships() (+7 more)

### Community 30 - "Restaurant config"
Cohesion: 0.26
Nodes (13): addGalleryPhoto(), onImage(), ConfigPanel(), onLogo(), onSave(), Field(), formatMxPhoneDisplay(), isValidMxPhone() (+5 more)

### Community 31 - "Baseline live schema"
Cohesion: 0.14
Nodes (17): one_open_order_per_table, orders_open_idx, public.ensure_order_public_code(), public.has_role(), public.is_member(), public.menu_theme, public.order_items_default_status(), public.product_extras (+9 more)

### Community 32 - "Migration phases docs"
Cohesion: 0.20
Nodes (15): Bloque 5 Dashboard analítico, Comparativa WapifoodFront vs NewWapifood, Fases 0 a 9 de migración, Plan SaaS Mercado Pago, Vercel Production y Preview, Dictamen lógica de negocio WapifoodFront, Equivalencia New parcial y huecos, Mesa 1 es punto de venta (+7 more)

### Community 33 - "Root layout"
Cohesion: 0.19
Nodes (11): display, metadata, RootLayout(), sans, viewport, AppProviders(), registerConfirmHost(), resolveConfirm() (+3 more)

### Community 34 - "Login and theme"
Cohesion: 0.20
Nodes (13): LoginPage(), goHome(), onSubmit(), DISC, EASE, getTheme(), MASK, RAYS (+5 more)

### Community 35 - "Migration blocks docs"
Cohesion: 0.16
Nodes (15): Migración Wapifood por bloques, Bloque 1 Canales y mesas, Bloque 6 Delivery web completo, Bloque 2 Tablets y DESIGN, Bloque 3 Tickets beeper y cancelaciones, Diseño Comal, Caja cobro efectivo tarjeta transferencia, Primeros pasos sin campo de IVA (+7 more)

### Community 36 - "Navigation modules"
Cohesion: 0.17
Nodes (12): moduleById(), modulesInGroup(), MORE, NAV_GROUPS, NAV_SECTIONS, navModel(), PINS, REPORT_TITLE (+4 more)

### Community 37 - "Landing and pricing"
Cohesion: 0.25
Nodes (9): features, LandingPage(), steps, faqs, PreciosPage(), PricingSection(), ALIASES, moneyMX() (+1 more)

### Community 38 - "Plans and caps"
Cohesion: 0.31
Nodes (13): Planes legado y tope de meseros, Topes de mesas y meseros por plan, Planes Wapifood, Plan Brasa, Plan Brasas varios locales, Plan Comal, Plan Comales varios locales, Trigger enforce_plan_caps (+5 more)

### Community 39 - "Reports panel"
Cohesion: 0.26
Nodes (11): List(), ReportesPanel(), download(), load(), todayISO(), downloadBytes(), downloadTicketPdf(), latin1() (+3 more)

### Community 40 - "SaaS schema tables"
Cohesion: 0.22
Nodes (11): public.menu_theme, public.product_images, public.restaurant_profiles, public.subscriptions, public.waiter_tables, public.waiters, public.web_orders, public.restaurant_profiles (+3 more)

### Community 41 - "Product lists"
Cohesion: 0.33
Nodes (9): dynamic, ListasPage(), ListsManager(), addProduct(), createList(), removeItem(), removeList(), send() (+1 more)

### Community 42 - "Branch locations SQL"
Cohesion: 0.33
Nodes (9): public.attach_restaurant_org(), public.create_additional_restaurant(), public.grant_location_access(), public.is_member(), public.list_org_access(), public.organizations, public.restaurant_caps(), public.sales_report_locations() (+1 more)

### Community 43 - "Parity gap docs"
Cohesion: 0.24
Nodes (9): Bloque 4 Inventario tipos, Brechas de paridad Front vs New, Gap de descuentos POS, Inventario del legado Wapifood, Reglas de dinero del API legado, Micro inventario process-order, Paridad legado a NewWapifood, Paridad pendiente dirección dashboard correo redes (+1 more)

### Community 44 - "Team invites"
Cohesion: 0.20
Nodes (7): public.accept_team_invites(), public.invite_team_member(), public.list_team(), public.team_invites, team_invites_restaurant_id_idx, public.accept_team_invites(), public.user_tour_seen

### Community 45 - "Role home dashboard"
Cohesion: 0.31
Nodes (8): DashboardPage(), dynamic, COPY, RoleHome(), roleLabel(), tilesForRole(), hasAdvancedReports(), planTier()

### Community 46 - "POS and tablet"
Cohesion: 0.29
Nodes (6): dynamic, PosPage(), dynamic, TabletPage(), TabletMenu(), normalizeExtraRow()

### Community 47 - "Pixel card effect"
Cohesion: 0.33
Nodes (9): clamp(), easeOutBack(), PixelCard(), SHAPES, smoothstep(), toList(), toRgb, TRIGGERS (+1 more)

### Community 48 - "Deploy and email docs"
Cohesion: 0.31
Nodes (9): Deploy de NewWapifood, activate_plan hasta el db push, Secrets de GitHub Actions Supabase, Supabase link repair y db push, Correo Confirma tu correo, Enlace ConfirmationURL de alta, Plantillas de correo Supabase, Plantilla Confirm signup (+1 more)

### Community 50 - "Side nav cache"
Cohesion: 0.36
Nodes (8): EMPTY, openCache, readOpen(), readRail(), subscribe(), useNavPrefs(), writeOpen(), writeRail()

### Community 51 - "Multi branch SQL"
Cohesion: 0.28
Nodes (5): public.create_additional_restaurant(), public.create_my_restaurant(), public.create_my_restaurant(), public.categories, public.create_additional_restaurant()

### Community 52 - "Screen inventory docs"
Cohesion: 0.32
Nodes (8): Inventario de funcionalidades y migración, Panel del restaurante B1 a B14, Público y SaaS A1 a A7, Tablas Supabase D1 a D8, Entidades de pantalla a endpoint, Panel D modelo de datos Supabase, RPCs create_my_restaurant close_order place_public_order waiter_login activate_plan, Tablas core multi-tenant POS e inventario

### Community 53 - "Command palette"
Cohesion: 0.32
Nodes (6): CommandPalette(), go(), onInputKey(), fold(), HELP, MODULES

### Community 54 - "Side nav interaction"
Cohesion: 0.29
Nodes (3): SideNav(), current(), link()

### Community 56 - "Screens carousel"
Cohesion: 0.43
Nodes (6): dynamic, PantallasCarruselPage(), PantallasCarousel(), go(), next(), prev()

### Community 57 - "Merge transfer tables"
Cohesion: 0.33
Nodes (3): public.merge_orders(), public.move_order_items(), public.transfer_table()

### Community 58 - "Customers page"
Cohesion: 0.50
Nodes (4): ClientesPage(), dynamic, ClientesPanel(), save()

### Community 59 - "Legacy SQL warning"
Cohesion: 0.83
Nodes (3): SQL legado fuera de migrations, SQL legado corrido a mano, 034 paridad enums es borrador sustituido

## Knowledge Gaps
- **3 isolated node(s):** `Reglas de agente Next.js: esta versión no es la de costumbre`, `Bloque 1 Canales y mesas`, `Plantilla Reset password`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 249 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `createClient()` connect `Password and config` to `Kiosk and public routes`, `Digital menu cart`, `Table order token`, `Staff and purchases`, `Tables tips QR`, `Onboarding pages`, `Tour guide tests`, `Kitchen board`, `Recipes import`, `Import and time clock`, `Dashboard tickets`, `POS discounts`, `Supplies inventory`, `Menu and password UI`, `Menu manager`, `Restaurant config`, `Login and theme`, `Reports panel`, `Product lists`, `Customers page`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `Reglas de agente Next.js: esta versión no es la de costumbre`, `Bloque 1 Canales y mesas`, `Plantilla Reset password` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Order close and tips` be split into smaller, more focused modules?**
  _Cohesion score 0.05935938877461064 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Onboarding pages` to `App dependencies`, `Kiosk and public routes`, `Password and config`, `Digital menu cart`, `Table order token`, `Tour guide tests`, `Kitchen board`, `Dashboard tickets`, `Mercado Pago checkout`, `Menu and password UI`, `Kitchen kiosk pages`, `Subscription payments`, `Restaurant config`, `Root layout`, `Login and theme`, `Landing and pricing`, `Role home dashboard`, `Side nav cache`, `Command palette`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `Parity and agent docs` be split into smaller, more focused modules?**
  _Cohesion score 0.08157349896480331 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Menu and password UI` to `App dependencies`, `Kiosk and public routes`, `Password and config`, `Digital menu cart`, `Table order token`, `Help chat motion`, `Tables tips QR`, `Onboarding pages`, `Tour guide tests`, `Kitchen board`, `Recipes import`, `Dashboard tickets`, `Supplies inventory`, `Kitchen kiosk pages`, `Restaurant config`, `Root layout`, `Login and theme`, `Landing and pricing`, `Reports panel`, `Product lists`, `POS and tablet`, `Pixel card effect`, `Side nav cache`, `Command palette`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Tip method and extras` be split into smaller, more focused modules?**
  _Cohesion score 0.07019230769230769 - nodes in this community are weakly interconnected._