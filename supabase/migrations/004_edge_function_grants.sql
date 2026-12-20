-- Data API 자동 권한 부여를 끈 프로젝트에서 Edge Function만 DB에 접근한다.
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

alter default privileges in schema public
grant all privileges on tables to service_role;

alter default privileges in schema public
grant usage, select on sequences to service_role;
