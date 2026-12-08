-- Expected earnings is no longer tracked anywhere in the product.
alter table public.investments drop column if exists expected_earnings;
