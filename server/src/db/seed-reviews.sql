-- Demo reviews for the portfolio. Safe to run more than once.
-- It creates six demo customers (demo.<name>@example.com) by copying an existing user row,
-- then adds reviews from them. Run: psql "$DATABASE_URL" -f server/src/db/seed-reviews.sql

DO $$
DECLARE
  authors text[] := ARRAY['Selam Bekele','Daniel Tesfaye','Marta Alemu','Yonas Girma','Hana Tadesse','Abel Kebede'];
  a text;
  em text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users) THEN
    RAISE EXCEPTION 'Create at least one user first (register in the browser).';
  END IF;

  FOREACH a IN ARRAY authors LOOP
    em := 'demo.' || lower(split_part(a, ' ', 1)) || '@example.com';
    IF NOT EXISTS (SELECT 1 FROM users WHERE email = em) THEN
      DROP TABLE IF EXISTS _tmp_user;
      CREATE TEMP TABLE _tmp_user AS SELECT * FROM users LIMIT 1;
      UPDATE _tmp_user SET id = gen_random_uuid(), name = a, email = em, role = 'customer';
      INSERT INTO users SELECT * FROM _tmp_user;
      DROP TABLE _tmp_user;
    END IF;
  END LOOP;
END $$;

INSERT INTO reviews (product_id, user_id, rating, title, body, created_at, updated_at)
SELECT p.id, u.id, v.rating, NULLIF(v.title, ''), NULLIF(v.body, ''),
       now() - (v.days_ago || ' days')::interval, now() - (v.days_ago || ' days')::interval
  FROM (VALUES
    ('yirgacheffe-washed','Selam',5,'Floral and bright','Jasmine and lemon from the first sip. The best Yirgacheffe I have had outside Addis.',3),
    ('yirgacheffe-washed','Daniel',5,'Worth every birr','',6),
    ('yirgacheffe-washed','Marta',4,'Very good','Lovely acidity, a little light for my taste as espresso but perfect as a pour over.',9),
    ('yirgacheffe-washed','Yonas',5,'','Bought it as a gift for my father and he loved it.',12),
    ('yirgacheffe-washed','Hana',3,'Fine','Good, but I expected a more intense flavor.',15),
    ('yirgacheffe-washed','Abel',4,'Nice and clean','Arrived fresh, roasted just days before.',18),

    ('habesha-house-blend','Hana',4,'Daily driver','Chocolatey and smooth. Great with milk.',4),
    ('habesha-house-blend','Selam',5,'My morning cup','Rich, balanced and never bitter.',8),
    ('habesha-house-blend','Abel',4,'','Good value for an everyday coffee.',14),
    ('habesha-house-blend','Yonas',3,'Decent','Solid, though I prefer the single origins.',20),

    ('guji-natural','Marta',5,'Sweet and juicy','Stone fruit all the way. Amazing as filter coffee.',5),
    ('guji-natural','Daniel',5,'Blueberry bomb','Fruity and floral, a real showstopper.',10),
    ('guji-natural','Abel',4,'Lovely','Sweet with a long finish.',16),

    ('sidamo-natural','Yonas',5,'Syrupy and fruity','Thick body with berry notes. Fantastic.',7),
    ('sidamo-natural','Selam',4,'Very enjoyable','Fruit-forward and smooth.',13),
    ('sidamo-natural','Hana',4,'','Great as a cold brew too.',19),

    ('harar-longberry','Daniel',5,'Wine-like','Earthy, spicy and unforgettable. A true Harar.',11),
    ('harar-longberry','Marta',4,'Bold','Strong character, not for everyone but I love it.',17),

    ('limu-washed','Abel',4,'Smooth and sweet','Balanced with a gentle winey acidity.',6),
    ('limu-washed','Hana',5,'Beautiful cup','Clean, sweet and very easy to drink.',21)
  ) AS v(slug, author, rating, title, body, days_ago)
  JOIN products p ON p.slug = v.slug
  JOIN users u ON u.email = 'demo.' || lower(v.author) || '@example.com'
ON CONFLICT (product_id, user_id) DO NOTHING;

SELECT p.name, COUNT(*) AS reviews, ROUND(AVG(r.rating), 1) AS avg
  FROM reviews r JOIN products p ON p.id = r.product_id
 GROUP BY p.name ORDER BY p.name;
