# Barcode Global (Next.js App Router + TypeScript + Tailwind + Supabase)

International LIFETIME UPC ordering website with:
- **$750 / $899 / $999** LIFETIME packages + fixed **$30** tax ($780 / $929 / $1,029)
- **Zero payment gateways** (offline / cash order request only)
- **Checkout Modal + Thank You Popup** showing all submitted registration details
- **Binary `.pdf` Receipt Generator**
- **Clean Client Portal** (no pre-populated dummy orders)
- **Server-side order validation & Supabase SQL schema** (`supabase/schema.sql`)

## Deploy to Vercel
1. Extract the zip and push to a Git repository.
2. Import into Vercel.
3. Optionally add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in Environment Variables, then run `supabase/schema.sql`.
