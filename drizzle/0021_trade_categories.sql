-- Redesign (data-model, "Each trade belongs to one category (v2)"): each
-- trade belongs to one category, which decides only which trades the panel's
-- approval offers for a card of that category; "Otro" has none. Additive: a
-- nullable reference, filled below for every trade in the same version. The
-- grouping is the PRD's (Appendix B), the one drizzle/0007_categories_trades.sql
-- keeps in its comments. Trades and categories are named by their slugs, which
-- never change; no name or slug changes here, and the trades that cards
-- already have are kept, even one of another category. A new trade ships in a
-- data migration with its category.
ALTER TABLE "trades" ADD COLUMN "category_id" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
UPDATE "trades" SET "category_id" = "categories"."id" FROM (VALUES
  ('plomeria', 'servicios-del-hogar'),
  ('electricidad', 'servicios-del-hogar'),
  ('albanileria', 'servicios-del-hogar'),
  ('herreria', 'servicios-del-hogar'),
  ('carpinteria', 'servicios-del-hogar'),
  ('pintura', 'servicios-del-hogar'),
  ('jardineria', 'servicios-del-hogar'),
  ('fumigacion', 'servicios-del-hogar'),
  ('reparacion-de-lavadoras-y-refrigeradores', 'servicios-del-hogar'),
  ('cerrajeria', 'servicios-del-hogar'),
  ('mudanzas', 'servicios-del-hogar'),
  ('fonda-comida-corrida', 'restaurantes-y-fondas'),
  ('antojitos', 'restaurantes-y-fondas'),
  ('tacos', 'restaurantes-y-fondas'),
  ('pizzas', 'restaurantes-y-fondas'),
  ('pollos', 'restaurantes-y-fondas'),
  ('mariscos', 'restaurantes-y-fondas'),
  ('panaderia', 'restaurantes-y-fondas'),
  ('pasteleria', 'restaurantes-y-fondas'),
  ('estetica', 'belleza'),
  ('barberia', 'belleza'),
  ('unas', 'belleza'),
  ('maquillaje', 'belleza'),
  ('consultorio-medico', 'salud'),
  ('dentista', 'salud'),
  ('farmacia', 'salud'),
  ('veterinaria', 'salud'),
  ('psicologia', 'salud'),
  ('abarrotes', 'abarrotes-y-comercio'),
  ('papeleria', 'abarrotes-y-comercio'),
  ('ferreteria', 'abarrotes-y-comercio'),
  ('ropa', 'abarrotes-y-comercio'),
  ('celulares-y-accesorios', 'abarrotes-y-comercio'),
  ('floreria', 'abarrotes-y-comercio'),
  ('taller-mecanico', 'talleres'),
  ('hojalateria-y-pintura', 'talleres'),
  ('vulcanizadora', 'talleres'),
  ('bicicletas', 'talleres'),
  ('motos', 'talleres'),
  ('electronica', 'talleres'),
  ('futbol', 'clubes-y-escuelas-deportivas'),
  ('box', 'clubes-y-escuelas-deportivas'),
  ('taekwondo-artes-marciales', 'clubes-y-escuelas-deportivas'),
  ('gimnasio', 'clubes-y-escuelas-deportivas'),
  ('danza-zumba', 'clubes-y-escuelas-deportivas'),
  ('natacion', 'clubes-y-escuelas-deportivas'),
  ('basquetbol', 'clubes-y-escuelas-deportivas'),
  ('atletismo-corredores', 'clubes-y-escuelas-deportivas'),
  ('ciclismo', 'clubes-y-escuelas-deportivas')
) AS "grouping" ("trade_slug", "category_slug")
JOIN "categories" ON "categories"."slug" = "grouping"."category_slug"
WHERE "trades"."slug" = "grouping"."trade_slug";
