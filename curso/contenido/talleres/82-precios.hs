import Arena
import Juegos

-- Un negocio suma su margen de ida y cobra de vuelta.
negocio :: Juego Int Int Int Int Int Int
negocio = Juego etapa [0 .. 10] (argmax [0 .. 10])
  where etapa = MkLens (\p x -> x + p) (\p x r -> (r, p * r))

clientes :: Int -> Int
clientes z = max 0 (29 - 2 * z)

-- Tostador y cafetería, uno después del otro.
cadena :: Juego (Int, Int) (Int, Int) Int Int Int Int
cadena = error "Falta conectar los dos negocios"

-- Los dos negocios con la misma dueña: un solo margen y una sola ganancia.
duena :: Int -> Int
duena p = p * clientes (2 + p)

main :: IO ()
main = do
  print (equilibrios cadena 2 clientes)
  print (recompensa (arena cadena) 2 clientes (4, 4))
  print [ (p, duena p) | p <- [0 .. 10], all (\d -> duena d <= duena p) [0 .. 10] ]
