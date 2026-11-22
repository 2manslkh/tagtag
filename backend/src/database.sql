create schema if not exists tagtag;
revoke all on schema tagtag from public, anon, authenticated;
create table if not exists tagtag.documents (
    collection text not null, id text collate "C" not null, body jsonb not null,
    primary key (collection,id), check (jsonb_typeof(body)='object')
);
create index if not exists tagtag_authored on tagtag.documents
    ((body->>'authorId'),(body->>'status'),((body->>'createdAt')::bigint) desc,id desc)
    where collection='stickers';
create index if not exists tagtag_collection_owner on tagtag.documents ((body->>'userId')) where collection='collections';
