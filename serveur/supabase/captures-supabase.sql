-- Urban Eye, version Supabase (Postgres) : la même table que base/captures.sql (MySQL).
-- À coller tel quel dans Supabase > SQL Editor > New query, puis Run.
--
-- Ce qui change par rapport à MySQL :
--   AUTO_INCREMENT   ->  generated always as identity
--   DECIMAL(9,6)     ->  numeric(9,6)
--   VARCHAR(200)     ->  text
--   image : l'adresse complète de la photo (Supabase n'a pas votre dossier photos/).
--   Les quatre images de démonstration sont des photos d'Amorce (celles du professeur), en ligne.

-- Rejouable : si vous cliquez deux fois sur Run, la table repart de zéro.
drop table if exists public.captures;

create table public.captures (
    id         bigint generated always as identity primary key,
    titre      text         not null,
    lieu       text         not null,
    prise_le   date         not null,
    categorie  text         not null,           -- stickers, enseignes, graff ou wtf
    image      text         not null,           -- l'adresse complète de la photo
    lat        numeric(9,6),                    -- la position : arrive au jalon 4
    lng        numeric(9,6),
    auteur     text         not null default 'demo'
);

-- 1. Votre application se présente avec la clé publiable : le rôle « anon ».
--    On l'autorise à LIRE, et à rien d'autre (l'écriture arrive au jalon 6).
grant select on public.captures to anon;

-- 2. La sécurité ligne par ligne (RLS)...
alter table public.captures enable row level security;

-- 3. ... et la règle : tout le monde peut lire toutes les lignes.
create policy "Lecture publique des captures"
    on public.captures
    for select
    to anon
    using (true);

-- 4. Huit captures de démonstration (les mêmes que dans captures.sql).
insert into public.captures (titre, lieu, prise_le, categorie, image, lat, lng) values
('Chat masqué', 'Rue Haute', '2026-11-04', 'stickers',
 'https://api-amorce.techniques-graphiques.be/photos/59db8115-ffe6-4f6c-8da7-0395755ab752-thumb.jpg', 50.836700, 4.347900),
('Friterie, lettres peintes', 'Place Jourdan', '2026-11-05', 'enseignes',
 'https://api-amorce.techniques-graphiques.be/photos/d2e1f6c3-86d3-4ebe-ace5-9b4173896e6b-thumb.jpg', 50.834100, 4.381200),
('Baleine sur un pignon', 'Quai des Charbonnages', '2026-11-05', 'graff',
 'https://api-amorce.techniques-graphiques.be/photos/e42ab917-8d8e-4d4c-b6d0-943e9c6a14ed-thumb.jpg', 50.856700, 4.340300),
('Un fauteuil sur un abribus', 'Avenue Louise', '2026-11-06', 'wtf',
 'https://api-amorce.techniques-graphiques.be/photos/4d25e367-f986-4428-a5e9-58af603299fd-thumb.jpg', 50.827900, 4.368200);

-- Ce que l'API de Supabase répond, et ce que votre api.js doit traduire :
--   https://<projet>.supabase.co/rest/v1/captures?select=*            la liste (un tableau, sans "data")
--   https://<projet>.supabase.co/rest/v1/captures?select=*&id=eq.3    une capture (un tableau d'une ligne)
--   en-tête apikey : votre clé publiable. La date arrive en '2026-11-04', l'image en adresse complète.
