-- Quick Access is public navigation configuration, not private administrative data.
-- Keep the rest of the site_settings allowlist unchanged.
drop policy if exists "public read public site settings" on public.site_settings;
create policy "public read public site settings"
on public.site_settings
for select to public
using (key in ('site_identity','footer_credits','contact','about_nams','national_body','quick_access'));

-- Correct the legacy constitution path to the route that the SPA actually serves.
update public.site_settings
set value = jsonb_set(
  value,
  '{items}',
  (
    select jsonb_agg(
      case
        when item->>'path' = '/archive/constitution'
          then jsonb_set(item, '{path}', '"/constitution"'::jsonb)
        else item
      end
      order by ordinal
    )
    from jsonb_array_elements(value->'items') with ordinality as items(item, ordinal)
  )
)
where key = 'quick_access'
  and jsonb_typeof(value->'items') = 'array';
