-- The per-client hourly and daily scanner caps (PR #114) write rate buckets under the
-- routes 'scan-hour' and 'scan-day'. The check from 002 only allowed four routes, so
-- every /api/scan insert failed and the endpoint returned 500. Widen the allow-list.
alter table scanner_rate_buckets
  drop constraint if exists scanner_rate_buckets_route_check;

alter table scanner_rate_buckets
  add constraint scanner_rate_buckets_route_check
  check (route in ('scan', 'scan-hour', 'scan-day', 'scan-site', 'submit', 'submit-site'));
