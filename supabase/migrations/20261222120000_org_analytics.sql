-- Analítica del organismo: solo agregados anónimos.
-- El organismo sale del JWT (nunca de un parámetro) y ningún corte sale con menos de cinco empresas.

create or replace function public.org_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  org uuid := private.current_organization_id();
  role public.account_role := private.current_role();
  min_sample constant integer := 5;
  people jsonb;
  cuts jsonb;
  groups jsonb;
begin
  if auth.uid() is null then
    raise exception 'sin sesión';
  end if;
  if org is null or role is null or role not in ('director', 'capturista', 'invitador') then
    raise exception 'forbidden';
  end if;

  with base as (
    select k.id, k.profile_id, coalesce(cp.sector_id, k.sector_id) as sector_id,
      (select st.status from public.crm_contact_status st where st.contact_id = k.id) as status
    from public.crm_contacts k
    left join public.companies cp on cp.profile_id = k.profile_id
    where k.organization_id = org
  )
  select jsonb_build_object(
    'contacts', count(*),
    'contacted', count(*) filter (where b.status in ('contactado', 'confirmo', 'registrado', 'llego')),
    'confirmed', count(*) filter (where b.status in ('confirmo', 'registrado', 'llego')),
    'registered', count(*) filter (where b.profile_id is not null or b.status in ('registrado', 'llego')),
    'started', count(distinct b.profile_id) filter (where r.profile_id is not null),
    'finished', count(distinct b.profile_id) filter (where r.phase = 'done' and r.finished_at is not null),
    'arrived', count(*) filter (where b.status = 'llego')
  )
  into people
  from base b
  left join public.methodology_v2_runs r on r.profile_id = b.profile_id;

  with base as (
    select k.id, k.profile_id, coalesce(cp.sector_id, k.sector_id) as sector_id,
      (select st.status from public.crm_contact_status st where st.contact_id = k.id) as status
    from public.crm_contacts k
    left join public.companies cp on cp.profile_id = k.profile_id
    where k.organization_id = org
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'slug', coalesce(s.slug, 'sin-sector'),
    'name', coalesce(s.name, 'Sin sector'),
    'contacts', t.contacts,
    'registered', t.registered,
    'started', t.started,
    'finished', t.finished,
    'arrived', t.arrived,
    'average', case when t.finished >= min_sample then t.average end
  ) order by t.contacts desc, coalesce(s.name, 'Sin sector')), '[]'::jsonb)
  into cuts
  from (
    select b.sector_id,
      count(*) as contacts,
      count(*) filter (where b.profile_id is not null or b.status in ('registrado', 'llego')) as registered,
      count(distinct b.profile_id) filter (where r.profile_id is not null) as started,
      count(distinct b.profile_id) filter (where r.phase = 'done' and r.finished_at is not null) as finished,
      count(*) filter (where b.status = 'llego') as arrived,
      round(avg(nullif(r.score ->> 'ismsNivel2', '')::numeric)
        filter (where r.phase = 'done' and r.finished_at is not null), 1) as average
    from base b
    left join public.methodology_v2_runs r on r.profile_id = b.profile_id
    group by b.sector_id
  ) t
  left join public.sectors s on s.id = t.sector_id;

  with base as (
    select k.profile_id, coalesce(cp.sector_id, k.sector_id) as sector_id
    from public.crm_contacts k
    left join public.companies cp on cp.profile_id = k.profile_id
    where k.organization_id = org
  ),
  runs as (
    select r.profile_id, r.instrument_id, r.answers, r.score, b.sector_id
    from public.methodology_v2_runs r
    join base b on b.profile_id = r.profile_id
    where r.phase = 'done' and r.finished_at is not null
  ),
  eligible as (
    select sector_id, instrument_id
    from runs
    group by sector_id, instrument_id
    having count(*) >= min_sample
  ),
  heads as (
    select r.sector_id, r.instrument_id, count(*) as finished,
      round(avg(nullif(r.score ->> 'ismsNivel2', '')::numeric), 1) as average
    from runs r
    group by r.sector_id, r.instrument_id
  ),
  bands as (
    select sector_id, instrument_id, nullif(score ->> 'band', '') as band, count(*) as n
    from runs
    where nullif(score ->> 'band', '') is not null
    group by 1, 2, 3
  ),
  flat as (
    select r.sector_id, r.instrument_id, a.key as question_id,
      case
        when a.value ->> 'kind' in ('single', 'text') then a.value ->> 'optionValue'
        when a.value ->> 'kind' = 'checks' then sel.value
      end as value,
      null::integer as rank
    from runs r
    cross join lateral jsonb_each(r.answers) a
    left join lateral jsonb_array_elements_text(a.value -> 'selected') sel
      on a.value ->> 'kind' = 'checks'
    union all
    select r.sector_id, r.instrument_id, a.key, rk.key, rk.value::integer
    from runs r
    cross join lateral jsonb_each(r.answers) a
    cross join lateral jsonb_each_text(a.value -> 'ranks') rk
    where a.value ->> 'kind' = 'rank'
  ),
  counts as (
    select f.sector_id, f.instrument_id, f.question_id, f.value, f.rank, count(*) as n
    from flat f
    join eligible e on e.sector_id = f.sector_id and e.instrument_id = f.instrument_id
    where f.value is not null and f.value <> ''
    group by 1, 2, 3, 4, 5
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'sector', coalesce(s.slug, 'sin-sector'),
    'instrumentId', h.instrument_id,
    'finished', h.finished,
    'average', h.average,
    'bands', coalesce((
      select jsonb_object_agg(b.band, b.n)
      from bands b
      where b.sector_id = h.sector_id and b.instrument_id = h.instrument_id
    ), '{}'::jsonb),
    'answers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'questionId', c.question_id, 'value', c.value, 'rank', c.rank, 'count', c.n
      ))
      from counts c
      where c.sector_id = h.sector_id and c.instrument_id = h.instrument_id
    ), '[]'::jsonb)
  )), '[]'::jsonb)
  into groups
  from heads h
  join eligible e on e.sector_id = h.sector_id and e.instrument_id = h.instrument_id
  left join public.sectors s on s.id = h.sector_id;

  return jsonb_build_object('participation', people, 'sectors', cuts, 'groups', groups);
end;
$$;

revoke all on function public.org_analytics() from public;
revoke execute on function public.org_analytics() from anon;
grant execute on function public.org_analytics() to authenticated;
