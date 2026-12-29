# Supabase Integration Preparation

This directory is prepared for NEK's future Supabase backend:

- **PostgreSQL**: Schema migrations in `supabase/migrations/` for collections, products, enquiries, quotations, orders, and site content.
- **Supabase Auth**: Admin authentication and role verification.
- **Supabase Storage**: Buckets for public product photography and private customer reference images.
- **Edge Functions**: Server-side functions in `supabase/functions/` for secure enquiry and order workflows.
- **Row Level Security (RLS)**: Policies protecting customer enquiries and admin-only tables.

> Phase 01 intentionally leaves Supabase disconnected. Configure `.env.local` from `.env.example` when ready to connect a project.
