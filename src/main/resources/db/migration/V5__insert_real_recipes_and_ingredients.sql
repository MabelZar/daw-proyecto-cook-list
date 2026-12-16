-- DATOS REALES: catálogo ampliado de ingredientes, recetas españolas
-- clásicas y platos peruanos. Todas las recetas son públicas (user_id NULL).

-- NUEVOS INGREDIENTES (amplían el catálogo para crear recetas).
-- Idempotente: si el usuario ya creó alguno, no se duplica.
INSERT INTO ingredients (name, unit_id)
VALUES
-- Cárnicos y pescados
('Pollo',           (SELECT id FROM units WHERE name = 'Kilogramo')),
('Carne de res',    (SELECT id FROM units WHERE name = 'Kilogramo')),
('Atún',            (SELECT id FROM units WHERE name = 'Unidad')),
('Pescado blanco',  (SELECT id FROM units WHERE name = 'Kilogramo')),
-- Verduras y hortalizas
('Cebolla',         (SELECT id FROM units WHERE name = 'Unidad')),
('Pimiento rojo',   (SELECT id FROM units WHERE name = 'Unidad')),
('Ajo',             (SELECT id FROM units WHERE name = 'Unidad')),
('Zanahoria',       (SELECT id FROM units WHERE name = 'Unidad')),
('Limón',           (SELECT id FROM units WHERE name = 'Unidad')),
('Aguacate',        (SELECT id FROM units WHERE name = 'Unidad')),
('Camote',          (SELECT id FROM units WHERE name = 'Unidad')),
('Choclo',          (SELECT id FROM units WHERE name = 'Unidad')),
('Ají amarillo',    (SELECT id FROM units WHERE name = 'Unidad')),
-- Legumbres y otros
('Lentejas',        (SELECT id FROM units WHERE name = 'Gramo')),
('Garbanzos',       (SELECT id FROM units WHERE name = 'Gramo')),
('Chorizo',         (SELECT id FROM units WHERE name = 'Gramo')),
('Guisantes',       (SELECT id FROM units WHERE name = 'Gramo')),
('Laurel',          (SELECT id FROM units WHERE name = 'Unidad')),
('Cilantro',        (SELECT id FROM units WHERE name = 'Gramo')),
('Mantequilla',     (SELECT id FROM units WHERE name = 'Gramo')),
('Queso rallado',   (SELECT id FROM units WHERE name = 'Gramo')),
('Pimienta negra',  (SELECT id FROM units WHERE name = 'Gramo')),
('Comino',          (SELECT id FROM units WHERE name = 'Gramo'))
ON CONFLICT (name) DO NOTHING;

-- RECETAS
INSERT INTO recipes (
    user_id,
    category_id,
    name,
    description,
    preparation_minutes
)
VALUES
-- Españolas clásicas
(NULL, (SELECT id FROM category WHERE name = 'Entrantes'),
 'Tortilla de patatas', 'La clásica tortilla española: patata, huevo, aceite y sal.', 30),
(NULL, (SELECT id FROM category WHERE name = 'Arroces'),
 'Paella casera', 'Paella de pollo y verduras al estilo casero.', 50),
(NULL, (SELECT id FROM category WHERE name = 'Legumbres'),
 'Lentejas con chorizo', 'Lentejas estofadas con chorizo, cebolla y laurel.', 45),
(NULL, (SELECT id FROM category WHERE name = 'Verduras'),
 'Pisto manchego', 'Pisto de tomate, pimiento y cebolla.', 35),
(NULL, (SELECT id FROM category WHERE name = 'Sopas y cremas'),
 'Sopa de ajo', 'Sopa castellana de ajo con huevo escalfado.', 20),
-- Peruanas
(NULL, (SELECT id FROM category WHERE name = 'Pescados'),
 'Cebiche clásico', 'Pescado fresco marinado en limón con cebolla, camote y choclo.', 30),
(NULL, (SELECT id FROM category WHERE name = 'Arroces'),
 'Arroz con pollo', 'Arroz verde peruano con pollo, cilantro y verduras.', 50),
(NULL, (SELECT id FROM category WHERE name = 'Entrantes'),
 'Causa rellena', 'Papa prensada con ají amarillo rellena de atún y aguacate.', 40),
(NULL, (SELECT id FROM category WHERE name = 'Verduras'),
 'Puré de patatas', 'Puré cremoso de patata con leche y mantequilla.', 25),
(NULL, (SELECT id FROM category WHERE name = 'Carnes'),
 'Estofado de pollo', 'Pollo guisado con verduras y laurel.', 55),
(NULL, (SELECT id FROM category WHERE name = 'Carnes'),
 'Seco de res', 'Carne de res guisada con cilantro, al estilo norteño.', 70);

-- INGREDIENTES DE LAS RECETAS
INSERT INTO recipe_ingredients (
    recipe_id,
    ingredient_id,
    quantity
)
VALUES
-- Tortilla de patatas
((SELECT id FROM recipes WHERE name = 'Tortilla de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Patata'), 500),
((SELECT id FROM recipes WHERE name = 'Tortilla de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Huevo'), 4),
((SELECT id FROM recipes WHERE name = 'Tortilla de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Aceite de oliva'), 100),
((SELECT id FROM recipes WHERE name = 'Tortilla de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 5),

-- Paella casera
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Arroz'), 300),
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Pollo'), 1),
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Pimiento rojo'), 1),
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Tomate'), 2),
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Aceite de oliva'), 50),
((SELECT id FROM recipes WHERE name = 'Paella casera'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 8),

-- Lentejas con chorizo
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Lentejas'), 400),
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Chorizo'), 100),
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 1),
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Ajo'), 2),
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Laurel'), 1),
((SELECT id FROM recipes WHERE name = 'Lentejas con chorizo'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 5),

-- Pisto manchego
((SELECT id FROM recipes WHERE name = 'Pisto manchego'),
 (SELECT id FROM ingredients WHERE name = 'Tomate'), 4),
((SELECT id FROM recipes WHERE name = 'Pisto manchego'),
 (SELECT id FROM ingredients WHERE name = 'Pimiento rojo'), 2),
((SELECT id FROM recipes WHERE name = 'Pisto manchego'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 1),
((SELECT id FROM recipes WHERE name = 'Pisto manchego'),
 (SELECT id FROM ingredients WHERE name = 'Aceite de oliva'), 40),
((SELECT id FROM recipes WHERE name = 'Pisto manchego'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 4),

-- Sopa de ajo
((SELECT id FROM recipes WHERE name = 'Sopa de ajo'),
 (SELECT id FROM ingredients WHERE name = 'Ajo'), 6),
((SELECT id FROM recipes WHERE name = 'Sopa de ajo'),
 (SELECT id FROM ingredients WHERE name = 'Huevo'), 2),
((SELECT id FROM recipes WHERE name = 'Sopa de ajo'),
 (SELECT id FROM ingredients WHERE name = 'Aceite de oliva'), 30),
((SELECT id FROM recipes WHERE name = 'Sopa de ajo'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 3),
((SELECT id FROM recipes WHERE name = 'Sopa de ajo'),
 (SELECT id FROM ingredients WHERE name = 'Harina'), 30),

-- Cebiche clásico
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Pescado blanco'), 1),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Limón'), 8),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 1),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Ají amarillo'), 2),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Camote'), 2),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Choclo'), 2),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Cilantro'), 10),
((SELECT id FROM recipes WHERE name = 'Cebiche clásico'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 3),

-- Arroz con pollo
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Arroz'), 300),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Pollo'), 1),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Cilantro'), 50),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 1),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Ajo'), 3),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Pimiento rojo'), 1),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Guisantes'), 100),
((SELECT id FROM recipes WHERE name = 'Arroz con pollo'),
 (SELECT id FROM ingredients WHERE name = 'Zanahoria'), 2),

-- Causa rellena
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Patata'), 800),
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Ají amarillo'), 2),
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Limón'), 2),
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Atún'), 2),
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Aguacate'), 1),
((SELECT id FROM recipes WHERE name = 'Causa rellena'),
 (SELECT id FROM ingredients WHERE name = 'Aceite de oliva'), 30),

-- Puré de patatas
((SELECT id FROM recipes WHERE name = 'Puré de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Patata'), 700),
((SELECT id FROM recipes WHERE name = 'Puré de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Leche'), 250),
((SELECT id FROM recipes WHERE name = 'Puré de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Mantequilla'), 50),
((SELECT id FROM recipes WHERE name = 'Puré de patatas'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 4),

-- Estofado de pollo
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Pollo'), 1),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 1),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Tomate'), 2),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Zanahoria'), 2),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Patata'), 300),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Ajo'), 2),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Laurel'), 1),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Pimienta negra'), 2),
((SELECT id FROM recipes WHERE name = 'Estofado de pollo'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 5),

-- Seco de res
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Carne de res'), 1),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Cilantro'), 100),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Cebolla'), 2),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Ajo'), 4),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Ají amarillo'), 2),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Comino'), 5),
((SELECT id FROM recipes WHERE name = 'Seco de res'),
 (SELECT id FROM ingredients WHERE name = 'Sal'), 6);
