-- Ensure a review can only reference a repository owned by the same account.
alter table public.repositories
  add constraint repositories_id_user_unique unique (id, user_id);

alter table public.reviews
  drop constraint if exists reviews_repository_id_fkey;

alter table public.reviews
  add constraint reviews_repository_user_fkey
  foreign key (repository_id, user_id)
  references public.repositories (id, user_id)
  on delete cascade;
