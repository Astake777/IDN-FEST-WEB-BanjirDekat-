-- Backend BanjirDekat: tabel, aturan akses (RLS), dan bucket foto.
-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor > New query > Run.
-- Aman dijalankan ulang: data yang sudah ada tidak dihapus.

-- ---------- Tabel ----------

create table if not exists public.laporan_banjir (
  id             bigint generated always as identity primary key,
  user_id        uuid references auth.users on delete set null default auth.uid(),
  lat            float8 not null check (lat between -90 and 90),
  lng            float8 not null check (lng between -180 and 180),
  alamat         text   not null,
  kelurahan      text,
  kecamatan      text,
  ketinggian     text   not null check (ketinggian in ('genangan', 'semata_kaki', 'selutut', 'sepinggang')),
  kondisi_jalan  text   not null check (kondisi_jalan in ('bisa_dilalui', 'kendaraan_tinggi', 'tidak_bisa')),
  foto           text[] not null check (cardinality(foto) between 1 and 3),
  waktu_kejadian timestamptz not null,
  catatan        text,
  created_at     timestamptz not null default now()
);

alter table public.laporan_banjir add column if not exists video text;
alter table public.laporan_banjir add column if not exists konfirmasi int not null default 0;
alter table public.laporan_banjir drop constraint if exists panjang_teks;
alter table public.laporan_banjir add constraint panjang_teks
  check (char_length(alamat) between 3 and 200 and char_length(catatan) <= 1000);
-- Alamat ikut dikirim lewat tombol WhatsApp, jadi tidak boleh berisi tautan. "not valid" = data lama tidak diperiksa.
alter table public.laporan_banjir drop constraint if exists alamat_tanpa_tautan;
alter table public.laporan_banjir add constraint alamat_tanpa_tautan
  check (alamat !~* '://|www\.|\.(com|net|org|xyz|id|me|ly|link|site|top|info|online|shop)\M') not valid;
-- Daftar di dalam daftar akan merusak peta semua orang.
alter table public.laporan_banjir drop constraint if exists foto_satu_daftar;
alter table public.laporan_banjir add constraint foto_satu_daftar check (array_ndims(foto) = 1);

-- Penyaring laporan palsu. Semua kolom ini diisi server, tidak bisa dikirim dari web.
alter table public.laporan_banjir
  add column if not exists sanggahan   int     not null default 0,     -- suara "Tidak ada banjir"
  add column if not exists foto_hash   text[],                         -- sidik foto untuk mencari foto yang dipakai ulang
  add column if not exists foto_ulang  boolean not null default false, -- foto mirip dengan laporan lain
  add column if not exists ai_skor     real,                           -- 0 sampai 1, dari Edge Function cek-foto
  add column if not exists ai_dicek_at timestamptz,
  add column if not exists ai_percobaan smallint not null default 0,
  add column if not exists jaringan    text,                           -- sidik jaringan pelapor, bukan alamat IP-nya
  -- 'palsu' menyembunyikan laporan (tombol Tarik laporan milik admin), 'benar' langsung memastikannya (Table Editor).
  add column if not exists putusan     text check (putusan in ('benar', 'palsu')),
  add column if not exists putusan_oleh uuid references auth.users on delete set null, -- yang terakhir menarik atau mengembalikan: admin, atau pelapornya sendiri
  add column if not exists putusan_at   timestamptz;

-- Satu-satunya tempat aturan status laporan. Putusan petugas paling kuat, lalu suara warga, lalu mesin:
-- foto yang salah dicurigai tetap bisa terverifikasi lewat 3 warga.
-- Dibuat ulang setiap file ini dijalankan supaya perubahan aturan ikut berlaku. View di bawah bergantung padanya.
drop view if exists public.kejadian_banjir;
alter table public.laporan_banjir drop column if exists status_cek;
alter table public.laporan_banjir add column status_cek text generated always as (
  case
    when putusan = 'palsu' then 'diragukan'
    when putusan = 'benar' then 'terverifikasi'
    when sanggahan >= 3 and sanggahan > konfirmasi then 'diragukan'
    when konfirmasi >= 3 then 'terverifikasi'
    when foto_ulang or coalesce(ai_skor, 0) >= 0.8 then 'diragukan'
    else 'menunggu'
  end
) stored;

create index if not exists laporan_waktu_idx on public.laporan_banjir (waktu_kejadian desc);
create index if not exists laporan_dibuat_idx on public.laporan_banjir (created_at desc);
create index if not exists laporan_user_idx on public.laporan_banjir (user_id);

-- Suara warga: "Masih banjir" (setuju) atau "Tidak ada banjir". Satu orang satu suara per laporan.
create table if not exists public.konfirmasi_laporan (
  laporan_id bigint not null references public.laporan_banjir on delete cascade,
  user_id    uuid   not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, laporan_id)
);
alter table public.konfirmasi_laporan add column if not exists setuju boolean not null default true;
alter table public.konfirmasi_laporan add column if not exists jaringan text;
create index if not exists konfirmasi_laporan_idx on public.konfirmasi_laporan (laporan_id);

-- Tombol "Pantau lokasi" (khusus pemilik akun).
create table if not exists public.pantauan (
  laporan_id bigint not null references public.laporan_banjir on delete cascade,
  user_id    uuid   not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, laporan_id)
);
create index if not exists pantauan_laporan_idx on public.pantauan (laporan_id);

-- Diisi admin lewat Dashboard > Table Editor. Warga hanya bisa membaca.
create table if not exists public.info_resmi (
  id     bigint generated always as identity primary key,
  sumber text not null check (sumber in ('BMKG', 'BPBD', 'BNPB', 'PUPR')),
  jenis  text not null,
  status text not null default 'info' check (status in ('info', 'aman', 'waspada', 'siaga', 'bahaya')),
  waktu  timestamptz not null default now(),
  judul  text not null,
  isi    text not null,
  detail text
);

create table if not exists public.posko (
  id        bigint generated always as identity primary key,
  nama      text not null,
  kelurahan text not null,
  terisi    int  not null default 0 check (terisi >= 0),
  kapasitas int  not null check (kapasitas > 0)
);

-- ---------- Jumlah suara ----------

-- Security definer karena warga tidak boleh mengubah kolom konfirmasi dan sanggahan langsung.
-- Ditaruh di skema private supaya tidak bisa dipanggil lewat API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Sidik jaringan (WiFi atau paket data) pengirim, supaya satu orang dengan banyak sesi anonim tidak dihitung
-- sebagai banyak warga. cf-connecting-ip ditulis Cloudflare, jadi tidak bisa diisi sendiri oleh pengirim.
-- IP-nya diacak dengan garam rahasia dan tidak pernah disimpan. Tanpa header hasilnya null.
create table if not exists private.garam (garam text not null);
insert into private.garam select gen_random_uuid()::text || gen_random_uuid()::text
  where not exists (select 1 from private.garam);

create or replace function private.jaringan() returns text
language plpgsql stable security definer set search_path = '' as $$
declare
  ip inet;
begin
  -- Diisi di sini, bukan di declare, supaya header yang rusak ikut tertangkap exception di bawah.
  ip := nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip';
  -- Satu pelanggan IPv6 memegang satu blok /64, jadi seluruh bloknya dianggap satu jaringan.
  ip := network(set_masklen(ip, case family(ip) when 6 then 64 else 32 end));
  return (select encode(sha256(convert_to(g.garam || host(ip), 'UTF8')), 'hex') from private.garam g limit 1);
exception when others then
  return null;
end $$;
revoke all on function private.jaringan() from public;

create or replace function private.isi_jaringan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.jaringan := private.jaringan();
  return new;
end $$;
revoke all on function private.isi_jaringan() from public;

drop trigger if exists isi_jaringan on public.konfirmasi_laporan;
create trigger isi_jaringan before insert on public.konfirmasi_laporan
  for each row execute function private.isi_jaringan();

-- Suara dari satu jaringan dihitung satu, dan suara dari jaringan pelapor tidak dihitung.
create or replace function private.hitung_konfirmasi() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  lap bigint := case tg_op when 'INSERT' then new.laporan_id else old.laporan_id end;
  milik public.laporan_banjir;
begin
  -- Dikunci dulu supaya suara yang masuk bersamaan tidak saling menimpa hitungan.
  -- "no key" karena foreign key sudah memegang kunci ringan di baris ini. "for update" biasa bisa saling menunggu.
  select * into milik from public.laporan_banjir l where l.id = lap for no key update;
  if tg_op = 'INSERT' and milik.user_id = new.user_id then
    raise exception 'Laporan sendiri tidak bisa dinilai' using errcode = 'P0001';
  end if;
  update public.laporan_banjir l set konfirmasi = s.setuju, sanggahan = s.tidak
  from (
    select count(distinct coalesce(k.jaringan, k.user_id::text)) filter (where k.setuju) as setuju,
           count(distinct coalesce(k.jaringan, k.user_id::text)) filter (where not k.setuju) as tidak
    from public.konfirmasi_laporan k
    where k.laporan_id = lap and (k.jaringan is null or k.jaringan is distinct from milik.jaringan)
  ) s
  where l.id = lap;
  return null;
end $$;
revoke all on function private.hitung_konfirmasi() from public;

drop trigger if exists hitung_konfirmasi on public.konfirmasi_laporan;
create trigger hitung_konfirmasi after insert or delete on public.konfirmasi_laporan
  for each row execute function private.hitung_konfirmasi();

-- ---------- Penyaring laporan baru ----------

create or replace function private.ditarik_sendiri(l public.laporan_banjir, orang uuid) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(l.putusan = 'palsu' and l.putusan_oleh = l.user_id and l.user_id = orang, false);
$$;
revoke all on function private.ditarik_sendiri(public.laporan_banjir, uuid) from public;

-- Kode error BD001 sampai BD007 diterjemahkan ke pesan untuk warga di src/lib/auth.js.
create or replace function private.saring_laporan() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- Dikunci per orang supaya batas tidak bisa ditembus dengan mengirim bersamaan.
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if (select count(*) from public.laporan_banjir l
      where l.user_id = new.user_id and l.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Maksimal 5 laporan per jam' using errcode = 'BD001';
  end if;

  -- Batas per jaringan lebih longgar karena satu WiFi atau menara seluler dipakai banyak warga.
  new.jaringan := private.jaringan();
  if new.jaringan is not null then
    perform pg_advisory_xact_lock(hashtextextended(new.jaringan, 0));
    if (select count(*) from public.laporan_banjir l
        where l.jaringan = new.jaringan and l.created_at > now() - interval '1 hour') >= 20 then
      raise exception 'Terlalu banyak laporan dari jaringan ini' using errcode = 'BD001';
    end if;
  end if;

  if new.lat not between -6.50 and -6.28 or new.lng not between 106.69 and 106.95 then
    raise exception 'Lokasi di luar Depok dan sekitarnya' using errcode = 'BD002';
  end if;

  if new.waktu_kejadian < now() - interval '3 days' then
    raise exception 'Kejadian lebih dari 3 hari lalu' using errcode = 'BD003';
  end if;

  if exists (select 1 from unnest(new.foto) f where not exists (
      select 1 from storage.objects o where o.bucket_id = 'foto-laporan' and o.name = f)) then
    raise exception 'Foto belum terunggah' using errcode = 'BD004';
  end if;
  if new.video is not null and not exists (
      select 1 from storage.objects o where o.bucket_id = 'video-laporan' and o.name = new.video) then
    raise exception 'Video belum terunggah' using errcode = 'BD004';
  end if;

  -- Kelurahan dihitung dari koordinat, bukan dari kiriman web, supaya tidak bisa dipalsukan.
  -- Titik tengah sama dengan KELURAHAN di src/data/konstanta.js. Batasnya 1,5 km.
  select k.nama into new.kelurahan
  from (values
    ('Kel. Tugu', -6.3745, 106.8670), ('Kel. Mekarsari', -6.3842, 106.8788),
    ('Kel. Harjamukti', -6.3618, 106.8812), ('Kel. Cisalak Pasar', -6.3588, 106.8605),
    ('Kel. Curug', -6.3778, 106.8932), ('Kel. Pasir Gunung Selatan', -6.3632, 106.8448)
  ) k (nama, lat, lng)
  cross join lateral (select sqrt(((k.lat - new.lat) * 111) ^ 2 + ((k.lng - new.lng) * 110) ^ 2) as km) j
  where j.km <= 1.5 order by j.km limit 1;
  new.kecamatan := case when new.kelurahan is not null then 'Cimanggis' end;

  -- Laporan yang ditarik pelapornya sendiri tidak ikut dibandingkan (private.ditarik_sendiri),
  -- supaya ia bisa mengirim ulang foto yang sama dengan isian yang benar.
  -- Foto dianggap sama kalau paling banyak 4 dari 64 bit sidiknya berbeda.
  -- Foto yang nyaris polos (misalnya gelap total) dilewati karena sidiknya selalu mirip.
  new.foto_ulang := exists (
    select 1
    from unnest(new.foto_hash[1:3]) baru -- kiriman yang kepanjangan ditolak constraint di bawah
    cross join (
      select unnest(l.foto_hash) as hash from public.laporan_banjir l
      where l.created_at > now() - interval '90 days' and not private.ditarik_sendiri(l, new.user_id)
    ) lama
    where bit_count(baru::bit(64)) between 8 and 56
      and bit_count(baru::bit(64) # lama.hash::bit(64)) <= 4
  )
  -- Sidik di atas dihitung di HP pengirim, jadi bisa dikosongkan atau dipalsukan.
  -- File yang persis sama tetap ketahuan dari eTag yang ditulis server penyimpanan.
  or exists (select 1 from public.laporan_banjir l where l.foto && new.foto and not private.ditarik_sendiri(l, new.user_id))
  or exists (
    select 1 from storage.objects baru
    join storage.objects lama on lama.bucket_id = baru.bucket_id and lama.metadata ->> 'eTag' = baru.metadata ->> 'eTag'
    -- Hanya dibandingkan dengan foto yang sudah dipakai laporan, supaya kirim ulang setelah gagal tidak dituduh.
    join public.laporan_banjir l on lama.name = any (l.foto) or lama.name = l.video
    where ((baru.bucket_id = 'foto-laporan' and baru.name = any (new.foto))
      or (baru.bucket_id = 'video-laporan' and baru.name = new.video))
      and not private.ditarik_sendiri(l, new.user_id)
  );
  return new;
end $$;
revoke all on function private.saring_laporan() from public;

-- Panjang dicek juga supaya satu elemen berisi dua sidik (dipisah koma) tidak lolos.
alter table public.laporan_banjir drop constraint if exists bentuk_foto_hash;
alter table public.laporan_banjir add constraint bentuk_foto_hash
  check (foto_hash is null or (cardinality(foto_hash) <= 3
    and array_to_string(foto_hash, ',', 'x') ~ '^[01]{64}(,[01]{64})*$'
    and char_length(array_to_string(foto_hash, ',', 'x')) = 65 * cardinality(foto_hash) - 1));

drop trigger if exists saring_laporan on public.laporan_banjir;
create trigger saring_laporan before insert on public.laporan_banjir
  for each row execute function private.saring_laporan();

-- ---------- Pemeriksaan foto ----------

-- Dipanggil Edge Function cek-foto untuk mengambil giliran memeriksa satu laporan.
-- Alamat fungsi itu bisa dipanggil siapa saja, jadi kuota detektor dijaga di sini: satu pemeriksa
-- pada satu waktu, paling banyak 3 percobaan per laporan. Giliran yang macet dilepas setelah 5 menit.
create or replace function public.klaim_cek_foto(id_laporan bigint) returns text[]
language sql set search_path = '' as $$
  update public.laporan_banjir set ai_dicek_at = now(), ai_percobaan = ai_percobaan + 1
  where id = id_laporan and ai_skor is null and ai_percobaan < 3
    and (ai_dicek_at is null or ai_dicek_at < now() - interval '5 minutes')
  returning foto;
$$;
revoke all on function public.klaim_cek_foto(bigint) from public, anon, authenticated;
grant execute on function public.klaim_cek_foto(bigint) to service_role;

-- ---------- Riwayat ----------

-- Satu kejadian = semua laporan di satu kelurahan pada satu tanggal (WIB).
create or replace view public.kejadian_banjir with (security_invoker = true) as
select
  (waktu_kejadian at time zone 'Asia/Jakarta')::date as tanggal,
  coalesce(kelurahan, 'Luar zona pilot') as kelurahan,
  (array_agg(alamat order by tingkat desc, waktu_kejadian desc))[1] as lokasi,
  (array_agg(ketinggian order by tingkat desc))[1] as ketinggian,
  ceil(extract(epoch from max(waktu_kejadian) - min(waktu_kejadian)) / 3600)::int as durasi,
  count(*)::int as laporan,
  max(waktu_kejadian) < now() - interval '24 hours' as surut
from (
  select alamat, kelurahan, ketinggian, waktu_kejadian,
    array_position(array['genangan', 'semata_kaki', 'selutut', 'sepinggang'], ketinggian) as tingkat
  from public.laporan_banjir
  where status_cek <> 'diragukan'
) l
group by 1, 2;

-- ---------- Hak akses ----------

revoke all on public.laporan_banjir, public.konfirmasi_laporan, public.pantauan,
  public.info_resmi, public.posko, public.kejadian_banjir from anon, authenticated;

-- user_id sengaja tidak dibuka supaya laporan tidak bisa dilacak ke orangnya.
grant select (id, lat, lng, alamat, kelurahan, kecamatan, ketinggian, kondisi_jalan, foto, video, waktu_kejadian, catatan, created_at, konfirmasi,
  sanggahan, foto_ulang, ai_skor, ai_dicek_at, status_cek)
  on public.laporan_banjir to anon, authenticated;
grant insert (lat, lng, alamat, ketinggian, kondisi_jalan, foto, video, foto_hash, waktu_kejadian, catatan)
  on public.laporan_banjir to authenticated;
grant select (laporan_id, user_id, created_at, setuju), delete on public.konfirmasi_laporan to authenticated;
grant select, delete on public.pantauan to authenticated;
grant insert (laporan_id, setuju) on public.konfirmasi_laporan to authenticated;
grant insert (laporan_id) on public.pantauan to authenticated;
-- Dipakai Edge Function cek-foto untuk menyimpan hasil pemeriksaan.
grant select, update on public.laporan_banjir to service_role;
grant select on public.info_resmi, public.posko, public.kejadian_banjir to anon, authenticated;

alter table public.laporan_banjir     enable row level security;
alter table public.konfirmasi_laporan enable row level security;
alter table public.pantauan           enable row level security;
alter table public.info_resmi         enable row level security;
alter table public.posko              enable row level security;

drop policy if exists "laporan bisa dibaca publik" on public.laporan_banjir;
create policy "laporan bisa dibaca publik" on public.laporan_banjir
  for select to anon, authenticated using (putusan is distinct from 'palsu');

-- Mengunggah butuh izin: satu izin untuk satu laporan, berlaku 15 menit, isinya paling banyak 3 foto dan 1 video.
create table if not exists private.izin_unggah (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null,
  jaringan   text,
  created_at timestamptz not null default now()
);

-- Nama foldernya nomor izin yang acak, bukan nomor orangnya, supaya dua laporan tidak bisa dihubungkan ke orang yang sama.
create or replace function private.izin_sendiri(nama text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.izin_unggah i where i.user_id = auth.uid() and i.id::text = split_part(nama, '/', 1)
  );
$$;
revoke all on function private.izin_sendiri(text) from public;
grant execute on function private.izin_sendiri(text) to authenticated;

-- Pelapor tanpa akun memakai login anonim, jadi perannya tetap authenticated.
drop policy if exists "user login bisa lapor" on public.laporan_banjir;
create policy "user login bisa lapor" on public.laporan_banjir
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and waktu_kejadian <= now() + interval '5 minutes'
    and not exists (select 1 from unnest(foto) f where not private.izin_sendiri(f))
    and (video is null or private.izin_sendiri(video))
  );

drop policy if exists "konfirmasi milik sendiri" on public.konfirmasi_laporan;
create policy "konfirmasi milik sendiri" on public.konfirmasi_laporan
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "pantauan milik sendiri" on public.pantauan;
create policy "pantauan milik sendiri" on public.pantauan
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and ((select auth.jwt()) ->> 'is_anonymous')::boolean is not true);

drop policy if exists "info resmi publik" on public.info_resmi;
create policy "info resmi publik" on public.info_resmi for select to anon, authenticated using (true);

drop policy if exists "posko publik" on public.posko;
create policy "posko publik" on public.posko for select to anon, authenticated using (true);

-- ---------- Unggah foto dan video ----------

-- Foto dan video dikecilkan di HP sebelum dikirim. Batas ukuran di sini menahan kiriman yang melewati web.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('foto-laporan', 'foto-laporan', true, 2 * 1024 * 1024, array['image/jpeg', 'image/webp']),
  ('video-laporan', 'video-laporan', true, 5 * 1024 * 1024, array['video/mp4'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.minta_izin_unggah() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  orang uuid := auth.uid();
  asal text := private.jaringan();
  izin uuid;
begin
  if orang is null then
    raise exception 'Belum masuk' using errcode = '42501';
  end if;
  delete from private.izin_unggah i where i.created_at < now() - interval '1 day';

  -- Dikunci supaya batas tidak bisa ditembus dengan meminta bersamaan.
  perform pg_advisory_xact_lock(hashtextextended(orang::text, 0));
  perform pg_advisory_xact_lock(hashtextextended(coalesce(asal, orang::text), 0));
  if (select count(*) filter (where i.user_id = orang) >= 10 or count(*) filter (where i.jaringan = asal) >= 30
      from private.izin_unggah i where i.created_at > now() - interval '1 hour') then
    raise exception 'Terlalu banyak unggahan' using errcode = 'BD005';
  end if;

  insert into private.izin_unggah (user_id, jaringan) values (orang, asal) returning id into izin;
  return izin;
end $$;
revoke all on function public.minta_izin_unggah() from public, anon;
grant execute on function public.minta_izin_unggah() to authenticated;

-- Nama file harus persis <izin>/1 sampai <izin>/3 untuk foto, atau <izin>/video.
-- Nama file unik, jadi jumlah file per izin tidak bisa dilampaui.
-- Video berhenti diterima saat totalnya 500 MB, supaya ruang untuk foto tidak ikut habis.
create or replace function private.boleh_unggah(bucket text, nama text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.izin_unggah i
    where i.user_id = auth.uid() and i.created_at > now() - interval '15 minutes'
      and case bucket
        when 'foto-laporan' then nama in (i.id || '/1', i.id || '/2', i.id || '/3')
        when 'video-laporan' then nama = i.id || '/video'
          and (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) < 500 * 1024 * 1024
               from storage.objects o where o.bucket_id = 'video-laporan')
        else false
      end
  );
$$;
revoke all on function private.boleh_unggah(text, text) from public;
grant execute on function private.boleh_unggah(text, text) to authenticated;

drop policy if exists "unggah foto ke folder sendiri" on storage.objects;
drop policy if exists "unggah dengan izin" on storage.objects;
create policy "unggah dengan izin" on storage.objects
  for insert to authenticated with check (private.boleh_unggah(bucket_id, name));

-- ---------- Laporanku ----------

-- Laporan milik orang yang sedang masuk. user_id tidak dibuka ke web, jadi dibaca lewat fungsi ini.
-- Kolomnya hanya yang sudah boleh dibaca publik; putusan, jaringan, dan user_id sengaja tidak ikut.
drop function if exists public.laporan_saya();
create function public.laporan_saya() returns table (
  id bigint, lat float8, lng float8, alamat text, kelurahan text, kecamatan text, ketinggian text,
  kondisi_jalan text, foto text[], video text, waktu_kejadian timestamptz, catatan text,
  created_at timestamptz, konfirmasi int, sanggahan int, foto_ulang boolean, ai_skor real,
  ai_dicek_at timestamptz, status_cek text
)
language sql stable security definer set search_path = '' as $$
  select l.id, l.lat, l.lng, l.alamat, l.kelurahan, l.kecamatan, l.ketinggian, l.kondisi_jalan, l.foto, l.video,
    l.waktu_kejadian, l.catatan, l.created_at, l.konfirmasi, l.sanggahan, l.foto_ulang, l.ai_skor, l.ai_dicek_at,
    l.status_cek
  from public.laporan_banjir l
  where l.user_id = (select auth.uid()) and l.putusan is distinct from 'palsu'
  order by l.created_at desc;
$$;
revoke all on function public.laporan_saya() from public, anon;
grant execute on function public.laporan_saya() to authenticated;

-- Pelapor menarik laporannya sendiri, misalnya karena salah tempat. Hanya admin yang bisa mengembalikannya.
-- Jeda dan batas harian mencegah orang bolak-balik mengirim lalu menarik untuk mengacaukan peta.
-- Laporan yang ditarik tetap dihitung dalam batas 5 laporan per jam.
create or replace function public.tarik_laporan_saya(id_laporan bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare
  orang uuid := auth.uid();
  status text;
begin
  -- Dikunci per orang supaya jeda tidak bisa ditembus dengan menekan bersamaan.
  perform pg_advisory_xact_lock(hashtextextended(orang::text, 0));
  select l.status_cek into status from public.laporan_banjir l
  where l.id = id_laporan and l.user_id = orang and l.putusan is distinct from 'palsu' for update;
  if not found then
    raise exception 'Bukan laporanmu' using errcode = '42501';
  end if;
  if status = 'terverifikasi' then
    raise exception 'Sudah dibenarkan warga' using errcode = 'BD007';
  end if;
  if (select count(*) >= 5 or max(l.putusan_at) > now() - interval '10 minutes'
      from public.laporan_banjir l
      where l.user_id = orang and l.putusan_oleh = orang and l.putusan_at > now() - interval '1 day') then
    raise exception 'Terlalu sering menarik laporan' using errcode = 'BD006';
  end if;
  update public.laporan_banjir l set putusan = 'palsu', putusan_oleh = orang, putusan_at = now() where l.id = id_laporan;
end $$;
revoke all on function public.tarik_laporan_saya(bigint) from public, anon;
grant execute on function public.tarik_laporan_saya(bigint) to authenticated;

-- ---------- Admin ----------

-- Skema private tidak bisa dibuka dari web, jadi admin hanya bisa ditambah lewat SQL Editor:
-- insert into private.admin select id from auth.users where email = 'email-admin' on conflict do nothing;
create table if not exists private.admin (
  user_id uuid primary key references auth.users on delete cascade
);

create or replace function public.saya_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admin a where a.user_id = auth.uid());
$$;
revoke all on function public.saya_admin() from public, anon;
grant execute on function public.saya_admin() to authenticated;

-- Menarik laporan dari peta, atau mengembalikannya. Datanya tidak dihapus.
create or replace function public.tarik_laporan(id_laporan bigint, tarik boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.saya_admin() then
    raise exception 'Khusus admin' using errcode = '42501';
  end if;
  update public.laporan_banjir l
  set putusan = case when tarik then 'palsu' end, putusan_oleh = auth.uid(), putusan_at = now()
  where l.id = id_laporan and (l.putusan is not distinct from 'palsu') <> tarik;
end $$;
revoke all on function public.tarik_laporan(bigint, boolean) from public, anon;
grant execute on function public.tarik_laporan(bigint, boolean) to authenticated;

-- Daftar laporan yang sedang ditarik, supaya salah tarik bisa dikembalikan. Kosong untuk yang bukan admin.
drop function if exists public.laporan_ditarik();
create function public.laporan_ditarik() returns table (
  id bigint, lat float8, lng float8, alamat text, kelurahan text, ketinggian text, kondisi_jalan text, foto text[],
  video text, waktu_kejadian timestamptz, catatan text, konfirmasi int, sanggahan int, foto_ulang boolean,
  ai_skor real, status_cek text, ditarik_pelapor boolean
)
language sql stable security definer set search_path = '' as $$
  select l.id, l.lat, l.lng, l.alamat, l.kelurahan, l.ketinggian, l.kondisi_jalan, l.foto, l.video, l.waktu_kejadian,
    l.catatan, l.konfirmasi, l.sanggahan, l.foto_ulang, l.ai_skor, l.status_cek,
    coalesce(l.putusan_oleh = l.user_id, false)
  from public.laporan_banjir l
  where l.putusan = 'palsu' and public.saya_admin()
  order by l.putusan_at desc nulls last limit 100;
$$;
revoke all on function public.laporan_ditarik() from public, anon;
grant execute on function public.laporan_ditarik() to authenticated;
