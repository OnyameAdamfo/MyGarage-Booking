# Cost & Scaling Guide: Turning this into a Business

## 1. Is this a SaaS?
Currently, this is built as a **Single-Tenant Application**. 
*   **What this means:** This code runs **one** salon.
*   **How to sell to multiple salons:** You have two options.

### Option A: The Agency Model (Recommended for starting)
You "clone" the app for each client.
*   **Client A (Lumiere)**: Gets `lumiere.vercel.app` -> Connects to Database A.
*   **Client B (Barber King)**: Gets `barberking.vercel.app` -> Connects to Database B.
*   **Pros**: Zero risk of mixing data. If Client A stops paying, you verify their unique project is down. Easier to customize (Client A wants blue, Client B wants red).
*   **Cons**: You manage multiple deployments (easy with Vercel).

### Option B: True SaaS (Multi-Tenant)
One app (`app.salon-manager.com`) serves everyone.
*   **Requirement**: You must modify the database to add `salon_id` to every single table.
*   **Cons**: Harder to build. If the database goes down, *everyone* goes down.

**Verdict**: Stick to **Option A** for your first 1-10 clients. It's safer and requires no code changes right now.

---

## 2. Your Cost Breakdown
You asked about "subscriptions". Here is the truth:

### A. The Calendar (UI)
*   **Cost**: **£0.00**
*   **Why**: We wrote the code (`BookingCalendar.tsx`). It is your intellectual property. You do not pay anyone for the calendar grid.

### B. Hosting (Vercel)
*   **Cost**: **£0 / month** (Hobby Tier)
*   **Scale**: You can host many small projects for free. Once you get serious traffic, you upgrade to Pro ($20/mo total, not per salon).

### C. Database (Supabase)
*   **Cost**: **£0 / month** (Free Tier)
*   **Limits**: 500MB storage.
*   **Reality**: Text data (appointments) is tiny. You could store 100,000 appointments before paying.
*   **Note**: The £20/mo Pro plan is optional. You don't need it yet.

### D. SMS / Notifications (Variables) - *The only real cost*
*   **This is NOT yet connected**, but when you do connect Twilio:
*   **Cost**: ~£0.04 per SMS.
*   **Strategy**:
    1.  **Pass it on**: Charge the client £35/mo instead of £30/mo to cover 100 SMS messages.
    2.  **WhatsApp**: If you use WhatsApp Business API, there are different conversation costs, but often cheaper than SMS for verification.

## 3. How to avoid "Strange Costs"
1.  **Monitor Usage**: Set up "Spend Limits" on Vercel and Supabase (they exist in settings).
2.  **Stay on Free Tiers**: Do not upgrade until a paying customer forces you to.
3.  **Don't Auto-Scale SMS**: If you add SMS, add a hard limit (e.g., "Max 50 reminders/day") so a bug doesn't drain your wallet.

## Summary
You are currently paying **£0**.
To onboard your first client, you will still pay **£0** if you stay on free tiers.
Your first cost will likely be purchasing a domain name (e.g., `lumieresalon.com` - £10/year) if the client wants one.
