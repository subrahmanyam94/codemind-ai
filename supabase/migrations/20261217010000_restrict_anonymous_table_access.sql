-- Defense in depth: exposed tables are inaccessible to anonymous/public roles.
-- RLS remains the row-level boundary for authenticated users.
revoke all privileges on table
  public.profiles,
  public.repositories,
  public.reviews
from public, anon, authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.repositories,
  public.reviews
to authenticated;

revoke all privileges on sequence public.reviews_number_seq
from public, anon, authenticated;

grant usage, select on sequence public.reviews_number_seq
to authenticated;
