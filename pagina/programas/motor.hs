module Main where

import Lentes

infixr 4 `enSerie`, `enParalelo`

-- Definición 8 (Función de selección). Con k a la vista, ¿se acepta p?
type Seleccion p q = (p -> q) -> p -> Bool

argmax :: Ord q => [p] -> Seleccion p q
argmax ps k p = all (\d -> k p >= k d) ps

-- Definición 9 (Juego abierto). Un lente, sus estrategias y su selección.
data Juego p q x s y r = Juego
  { lente       :: ParaLens p q x s y r
  , estrategias :: [p]
  , seleccion   :: Seleccion p q }

-- Definición 10. Reparametrización.
reparam :: (p' -> p) -> (p' -> q -> q') -> ParaLens p q x s y r -> ParaLens p' q' x s y r
reparam b u (MkLens get put) = MkLens
  (\p x   -> get (b p) x)
  (\p x r -> let (s, q) = put (b p) x r in (s, u p q))

-- Definición 11. Producto de Nash.
nash :: Seleccion p q -> Seleccion p' q' -> Seleccion (p, p') (q, q')
nash e e' k (p, p') = e  (\d -> fst (k (d, p'))) p
                   && e' (\d -> snd (k (p, d))) p'

-- Al conectar dos juegos se conectan sus lentes y se combinan sus selecciones.
enSerie :: Juego p q x s y r -> Juego p' q' y r z t
        -> Juego (p, p') (q, q') x s z t
enSerie g h = Juego (lente g >>>> lente h) (pares g h)
                    (nash (seleccion g) (seleccion h))

enParalelo :: Juego p q x s y r -> Juego p' q' x' s' y' r'
           -> Juego (p, p') (q, q') (x, x') (s, s') (y, y') (r, r')
enParalelo g h = Juego (lente g #### lente h) (pares g h)
                       (nash (seleccion g) (seleccion h))

pares g h = [ (p, p') | p <- estrategias g, p' <- estrategias h ]

-- Llega x por la izquierda y el futuro responde. Quedan las estrategias aceptadas.
equilibrios :: Juego p q x s y r -> x -> (y -> r) -> [p]
equilibrios g x futuro = case lente g of
  MkLens get put -> filter (seleccion g k) (estrategias g)
    where k p = snd (put p x (futuro (get p x)))

-- Una persona que solo decide, y dos personas frente a una tabla de pagos.
persona :: Ord r => [a] -> Juego a r () () a r
persona as = Juego esquina as (argmax as)

tabla :: Ord r => [a] -> ((a, a) -> (r, r)) -> [(a, a)]
tabla as pagos = map fst (equilibrios juego ((), ()) id)
  where juego = (persona as `enParalelo` persona as)
                `enSerie` Juego (coestado pagos) [()] (\_ _ -> True)

-- Los pagos del dilema ya están en Lentes.
data Cena   = Tacos | Pizza deriving (Show, Eq)
data Moneda = Aguila | Sol  deriving (Show, Eq)

cena :: (Cena, Cena) -> (Int, Int)
cena (Tacos, Tacos) = (2, 1)
cena (Pizza, Pizza) = (1, 2)
cena _              = (0, 0)

volado :: (Moneda, Moneda) -> (Int, Int)
volado (a, b) = if a == b then (1, 0) else (0, 1)

-- Dos negocios sobre el mismo café, con márgenes de $0 a $10.
negocio :: Juego Int Int Int Int Int Int
negocio = Juego (MkLens (\p x -> x + p) (\p _ r -> (r, p * r)))
                [0 .. 10] (argmax [0 .. 10])

-- Con una multa de $20 a los márgenes mayores que $5.
multado = negocio { lente = reparam id (\p q -> if p > 5 then q - 20 else q) (lente negocio) }

cadena   = negocio `enSerie` negocio
clientes = \y -> max 0 (29 - 2 * y)

main :: IO ()
main = do
  print (tabla [Callar, Confesar] pagos)
  print (tabla [Tacos, Pizza] cena)
  print (tabla [Aguila, Sol] volado)
  print (equilibrios negocio 2 clientes, equilibrios multado 2 clientes)
  print (equilibrios cadena 2 clientes)
