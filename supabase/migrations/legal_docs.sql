-- Enable pgvector
create extension if not exists vector;

-- Base table
create table if not exists legal_docs (
  id uuid primary key default gen_random_uuid(),
  source text not null,           -- e.g., 'Constitution of India'
  doc_id text,                    -- e.g., 'Article 21'
  title text,                     -- e.g., 'Article 21: Protection of life and personal liberty'
  chunk_index int not null default 0,
  content text not null,
  url text,                       -- optional canonical URL
  created_at timestamptz default now()
);

-- Embeddings: 768 dims if using MiniLM / E5-small; update if different
create table if not exists legal_doc_embeddings (
  doc_id uuid references legal_docs(id) on delete cascade,
  embedding vector(768) not null
);

-- Vector index for speed
create index if not exists legal_doc_embeddings_idx
on legal_doc_embeddings
using ivfflat (embedding vector_cosine_ops)
with (lists = 100);

-- helper view for joined reads
create view if not exists v_legal_docs as
select d.id, d.source, d.doc_id as logical_id, d.title, d.chunk_index, d.content, d.url
from legal_docs d;
