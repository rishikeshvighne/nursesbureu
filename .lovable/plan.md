

# Remaining Development Plan

Based on the uploaded requirement documents compared against the existing codebase, here are the gaps and the plan to address them. The PHP/MySQL backend specs cannot be implemented in Lovable (frontend-only), so all features will use mock data with the existing architecture.

## What's Already Built (25 pages)
All 25 pages across 4 portals are functional with basic features. No stubs remain.

## What's Missing (per the documents)

### Priority 1: Enhanced Admin Help Desk
The current Help Desk is read-only. The docs require:
- **Ticket assignment** to admin users (dropdown to assign)
- **Status change actions** (New → In Progress → On Hold → Resolved → Closed)
- **SLA tracking** with color-coded time indicators (red if Urgent ticket exceeds 1 hour)
- **Communication thread** with reply input for two-way messaging
- **"My Assigned Tickets"** filter
- **Contextual sidebar** in detail view showing submitter details, linked agency/booking

### Priority 2: Admin Care Request Management Page
A new `/admin/requests` page to:
- View all B2C care requests with status filters (Pending, Matched, Confirmed, Completed, Cancelled)
- Display Gemini AI tags extracted from qualitative needs
- Manual matching tool: assign an approved B2B agency to an unmatched request
- Conflict resolution: cancel with reason

### Priority 3: Admin Financial Management Page
A new `/admin/finance` page to:
- Payment log: searchable table of all B2C payments
- Payout generation: list of completed bookings with calculated agency payouts (cost minus 12.5% commission)
- "Mark as Paid" action to track disbursements
- Monthly summary stats

### Priority 4: B2C Matchmaking Results (Care Request Wizard Step 5)
After the wizard's Review step, add a Step 5:
- Display matched providers (agencies/nurses) as cards with rating, specialization, hourly rate
- Filter/sort by rating, price, distance
- "Confirm Booking & Pay" action

### Priority 5: B2C Booking Detail Page
A new `/family/bookings/:id` page with:
- Caregiver & agency info panel
- Service timeline (shift timings, duration)
- Financial breakdown (cost per shift, invoices, remaining balance)
- Post-service review submission (restricted to one per booking)

### Priority 6: In-App Messaging for Support Tickets
Enhance `CreateSupportTicket.tsx` to include:
- Ticket detail view with full communication thread
- Reply input for submitting messages
- Status display updates

### Priority 7: Admin Sidebar Navigation Updates
Add new nav items for Care Requests (`/admin/requests`) and Finance (`/admin/finance`).

## Technical Approach
- All new pages follow existing patterns: `AdminLayout` wrapper for admin, `UserHeader` for family
- Mock data arrays in each page file (consistent with current approach)
- Reuse existing UI components (Card, Badge, Dialog, Table, Select, Tabs)
- Add routes to `App.tsx` wrapped in `ProtectedRoute`
- No backend — all interactions are client-side state with toast confirmations

## Implementation Order
1. Enhanced Admin Help Desk (ticket actions, assignment, SLA, reply thread)
2. Admin Care Request Management page
3. Admin Financial Management page
4. Care Request Wizard Step 5 (matchmaking results)
5. B2C Booking Detail page
6. Support ticket messaging enhancement
7. Sidebar + routing updates

This is a large scope. I recommend implementing in 2-3 batches to keep changes reviewable.

