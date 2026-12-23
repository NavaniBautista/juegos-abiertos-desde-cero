import Juegos

data Accion = Coopera | Traiciona deriving (Show, Eq)

-- Cooperar juntos da 2 y traicionarse da 0. Los otros dos pagos se pueden mover.
juego :: Int -> Int -> (Accion, Accion) -> (Int, Int)
juego t s (Coopera,   Coopera  ) = (2, 2)
juego t s (Coopera,   Traiciona) = (0, 0)
juego t s (Traiciona, Coopera  ) = (0, 0)
juego t s (Traiciona, Traiciona) = (0, 0)

equilibriosDe :: Int -> Int -> [(Accion, Accion)]
equilibriosDe t s = filter (nash e e (juego t s)) [ (a, b) | a <- as, b <- as ]
  where as = [Coopera, Traiciona]
        e  = argmax as

nombre :: Int -> Int -> String
nombre t s
  | t > 2 && s < 0 = "dilema"
  | t > 2 && s > 0 = "gallina"
  | t < 2 && s < 0 = "caza del ciervo"
  | t < 2 && s > 0 = "armonía"
  | otherwise      = "frontera"

main :: IO ()
main = mapM_ muestra [(4, -2), (1, -2), (3, 1), (1, 1)]
  where muestra (t, s) = putStrLn (nombre t s ++ ": " ++ show (equilibriosDe t s))
