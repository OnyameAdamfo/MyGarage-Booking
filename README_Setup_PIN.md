# Dashboard PIN Setup

To enable the custom PIN feature, you must create the `settings` table in your Supabase database.

1.  Log in to your **Supabase Dashboard**.
2.  Go to the **SQL Editor**.
3.  Copy and paste the following SQL and click **Run**:

```sql
-- Create table for settings
create table if not exists settings (
  key text primary key,
  value text not null
);

-- Insert default PIN (Initial Setup)
insert into settings (key, value)
values ('admin_pin', 'admin2025')
on conflict (key) do nothing;
```

Once this is run, you can log in with `admin2025` and then change it via the "Settings" button in your dashboard.
