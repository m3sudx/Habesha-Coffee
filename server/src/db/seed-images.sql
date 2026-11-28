-- Attaches the product photos to the seeded coffees. Safe to re-run.
-- 1. Copy the files from uploads/products/ into server/uploads/products/
-- 2. Run: psql "$DATABASE_URL" -f src/db/seed-images.sql
UPDATE products SET image_url = '/uploads/products/' || slug || '.jpg'
WHERE slug IN (
  'yirgacheffe-washed', 'sidamo-natural', 'guji-natural',
  'harar-longberry', 'limu-washed', 'habesha-house-blend'
);
