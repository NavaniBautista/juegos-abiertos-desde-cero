import Juegos hiding (nash)

-- Cada quien revisa su propia parte y deja quieta la de la otra persona.
nash :: Seleccion p q -> Seleccion p' q' -> Seleccion (p, p') (q, q')
nash e e' k (p, p') =
  e  (\d -> fst (k (d, p'))) p &&
  e' (\d -> snd (k (p, d))) p'

data Comida = Tacos | Pizza deriving (Show, Eq)
data Moneda = Aguila | Sol  deriving (Show, Eq)

cena :: (Comida, Comida) -> (Int, Int)
cena (Tacos, Tacos) = (2, 1)
cena (Pizza, Pizza) = (1, 2)
cena _              = (0, 0)

volado :: (Moneda, Moneda) -> (Int, Int)
volado (a, b) = if a == b then (1, -1) else (-1, 1)

equilibriosDe :: [a] -> ((a, a) -> (Int, Int)) -> [(a, a)]
equilibriosDe as k = filter (nash (argmax as) (argmax as) k) [ (a, b) | a <- as, b <- as ]

main :: IO ()
main = do
  print (equilibriosDe [Tacos, Pizza] cena)
  print (equilibriosDe [Aguila, Sol] volado)
