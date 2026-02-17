-- 1. Settings Table
create table if not exists settings (
  key text primary key,
  value text not null
);

-- 2. Default PIN
insert into settings (key, value)
values ('admin_pin', 'admin2025')
on conflict (key) do nothing;

-- 3. Secure Function to Check PIN (Returns true/false)
create or replace function check_pin(input_pin text)
returns boolean
language plpgsql
security definer -- Runs with admin privileges to read the table
as $$
declare
  stored_pin text;
begin
  select value into stored_pin from settings where key = 'admin_pin';
  return stored_pin = input_pin;
end;
$$;

-- 4. Secure Function to Update PIN
create or replace function update_pin(new_pin text)
returns void
language plpgsql
security definer
as $$
begin
  update settings set value = new_pin where key = 'admin_pin';
  -- If it doesn't exist for some reason, insert it
  if not found then
    insert into settings (key, value) values ('admin_pin', new_pin);
  end if;
end;
$$;
