-- Adds the six awards photographed on 4 Dec 2026 and shows them on the home page.
-- Photos are in public/awards/ (published with the website). Safe to run twice: an award whose title
-- already exists is skipped. Edit or reorder them later in Dashboard → Awards.
insert into public.awards (kind, title, year, description, image_url, published, sort_order)
select v.kind, v.title, v.year, v.description, v.image_url, true, v.sort_order
from (values
  ('award', 'Best Sector Exhibitor: Paints and Chemicals, 32nd Uganda International Trade Fair', '2026',
   'Awarded by the Uganda Manufacturers Association (UMA) at the 32nd Uganda International Trade Fair, UMA Showgrounds, Lugogo, Kampala.',
   '/awards/uma-2026.jpg', 10),
  ('award', 'Woman of the Future Award, Empower Her', '2025',
   'Presented by Nation Media Group''s Empower Her awards, themed "Leading with Purpose".',
   '/awards/empower-her-2025.jpg', 20),
  ('award', 'Best Paint Award, KACITA Quality Awards', '2011',
   'Awarded by the Kampala City Traders Association (KACITA).',
   '/awards/kacita-2011.jpg', 30),
  ('award', 'Best Paint, Ani Mukozi "The People''s Verdict" Quality Awards', '2009/10',
   'Awarded by KACITA in consultation with statutory bodies.',
   '/awards/kacita-2009.jpg', 40),
  ('award', 'Best Exhibitor: Chemicals, Paints and Pharmaceuticals Sector, Uganda International Trade Fair', '2008',
   'Uganda International Trade Fair (UGITF) 2008.',
   '/awards/ugitf-2008.jpg', 50),
  ('award', 'Best Overall Exhibitor, PEWOSA', null,
   'PEWOSA, Empowering Communities, with CBS FM.',
   '/awards/pewosa.jpg', 60)
) as v(kind, title, year, description, image_url, sort_order)
where not exists (select 1 from public.awards a where a.title = v.title);

-- Check: should list the six awards, all published.
select sort_order, year, title, published from public.awards order by sort_order;
