# NEK – Technology Stack V1

A simple overview of the technologies planned for the NEK website.

## Technology

| Area | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | Build the website and admin panel |
| Styling | Tailwind CSS | Responsive design |
| Animation | Motion | Smooth, lightweight interactions |
| Backend | Supabase | Backend services |
| Database | PostgreSQL | Store products and orders |
| Admin login | Supabase Auth | Secure admin access |
| Image storage | Supabase Storage | Store product and reference images |
| Server functions | Supabase Edge Functions | Handle secure order operations |
| Security | Row Level Security (RLS) | Protect customer and admin data |
| Hosting | Vercel | Publish the website |
| Ordering | WhatsApp | Send order details to the business |

## How it works

1. Customers browse products without logging in.
2. Customers submit an order form and optional reference image.
3. Supabase saves the order and image securely.
4. The website opens WhatsApp with a prefilled order summary.
5. The customer presses **Send**.
6. Admin logs in to view and manage orders.

## Why Supabase?

Supabase already provides a database, admin authentication, image storage and server-side functions.

**A separate Node.js/Express backend and Render hosting are not needed for the first version.**

## Important security note

Keep secret keys out of frontend code. Use secure database rules and private image storage to protect customer orders and reference images.

## Final stack

**React + Vite · Tailwind CSS · Motion · Supabase · Vercel · WhatsApp**

*This is the proposed Version 1 stack. We can adjust it if the project requirements change.*
