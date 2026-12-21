-- Tabel laporan banjir (sesuai desain 03 — Form Lapor Banjir)
-- Jalankan di: Supabase Dashboard > SQL Editor > New query > Run

create table public.laporan_banjir (
  id             bigint generated always as identity primary key,
  user_id        uuid references auth.users on delete set null default auth.uid(),

  -- Lokasi kejadian
  lat            float8 not null check (lat between -90 and 90),
  lng            float8 not null check (lng between -180 and 180),
  alamat         text   not null,
  kelurahan      text,
  kecamatan      text,

  -- Kondisi
  ketinggian     text not null check (ketinggian in ('genangan', 'semata_kaki', 'selutut', 'sepinggang')),
  kondisi_jalan  text not null check (kondisi_jalan in ('bisa_dilalui', 'kendaraan_tinggi', 'tidak_bisa')),

  -- Foto: path file di Storage bucket 'foto-laporan', 1–3 foto
  foto           text[] not null check (cardinality(foto) between 1 and 3),

  waktu_kejadian timestamptz not null,
  catatan        text,
  created_at     timestamptz not null default now()
);

-- Untuk "Laporan Terbaru" (urut terbaru)
create index on public.laporan_banjir (created_at desc);

-- RLS: tanpa policy, semua akses ditolak
alter table public.laporan_banjir enable row level security;

-- Semua orang boleh melihat laporan (peta & daftar)
create policy "laporan bisa dibaca publik"
  on public.laporan_banjir for select
  to anon, authenticated
  using (true);

-- Hanya user login yang boleh lapor, dan hanya atas namanya sendiri
create policy "user login bisa lapor"
  on public.laporan_banjir for insert
  to authenticated
  with check (user_id = auth.uid());
