---
type: "query"
date: "2026-11-27T23:10:42.720717+00:00"
question: "por que createClient es el puente entre kiosko, cocina, POS, tickets e inventario, y el legado reparte eso en useCases"
contributor: "graphify"
outcome: "useful"
source_nodes: ["createClient()", "KitchenBoard()", "PosBoard()", "InsumosManager()", "TicketCard()"]
---

# Q: por que createClient es el puente entre kiosko, cocina, POS, tickets e inventario, y el legado reparte eso en useCases

## Answer

Expanded from original query via vocab: [create, client, supabase, cocina, kiosko, kitchen, insumos, ticket, tickets] on the new app and [usecases, axios, inventario, cocina, kiosko, puntodeventa, ticket, productos] on the legacy app. Browser createClient() in src/lib/supabase/client.js L4 (degree 168) only wraps createBrowserClient. KitchenBoard L31, PosBoard L63, TicketCard L98, InsumosManager L122 and DigitalMenu L179 all call it, so one node bridges those screens. Its community label Password and config is the cluster it landed in, not its job. Server createClient() in src/lib/supabase/server.js L5 (degree 25) serves KioskPage L24, the public mesa page, the public kitchen view and Mercado Pago checkout. Bypass: createAdminClient() in src/lib/supabase/admin.js uses @supabase/supabase-js directly and is only called from the Mercado Pago webhook and checkout. Legacy Comanadas has no shared client: 33 UI files import useCases one by one (mesero menu 14 files, VistaCocina 12, pntoventa 7, inventario 6, kiosko 6).


## Outcome

- Signal: useful

## Source Nodes

- createClient()
- KitchenBoard()
- PosBoard()
- InsumosManager()
- TicketCard()