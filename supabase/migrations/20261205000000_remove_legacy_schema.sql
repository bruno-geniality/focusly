-- Removes the schema of a previous, decommissioned application that used this
-- Supabase project. Every statement is guarded, so on a fresh project this
-- migration is a no-op. Auth users and storage buckets are left untouched.

-- Scheduled job that called a legacy function.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'refresh-client-health';
  end if;
end $$;

-- Legacy sign-up trigger (it inserted into the old profiles table).
drop trigger if exists on_auth_user_created on auth.users;

drop view if exists public.team_assignments cascade;
drop view if exists public.team_workload cascade;

drop table if exists
  public.time_entries,
  public.user_settings,
  public.sprints,
  public.ai_request_log,
  public.client_files,
  public.ai_usage_buckets,
  public.task_comments,
  public.client_notes_history,
  public.client_health_state,
  public.activity_log,
  public.google_oauth_tokens,
  public.meetings,
  public.tasks,
  public.clients,
  public.profiles
cascade;

-- Drop every remaining legacy function in the public schema.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = any (array[
        'activity_actor_name','activity_client_context','archive_client_notes',
        'calculate_client_health','can_access_app','check_client_not_frozen_or_deleted',
        'check_task_comment_client_not_frozen','check_time_entry_client_not_frozen',
        'deposit_client_notes','handle_new_user','has_admin_role','heartbeat',
        'log_file_activity','log_meeting_activity','log_meeting_presence_activity',
        'log_task_activity','log_task_urgency_activity','manage_team_member',
        'refresh_all_client_health','refresh_client_health','register_team_invitation',
        'reserve_ai_quota','set_client_lifecycle','set_status_updated_at','set_updated_at',
        'update_client_note','update_my_presence','update_own_profile',
        'update_own_time_preferences'
      ])
  loop
    execute format('drop function if exists %s cascade', fn.signature);
  end loop;
end $$;

-- Drop legacy enum types left in public, if any.
do $$
declare
  t record;
begin
  for t in
    select ty.typname
    from pg_type ty
    join pg_namespace n on n.oid = ty.typnamespace
    where n.nspname = 'public' and ty.typtype = 'e'
  loop
    execute format('drop type if exists public.%I cascade', t.typname);
  end loop;
end $$;
