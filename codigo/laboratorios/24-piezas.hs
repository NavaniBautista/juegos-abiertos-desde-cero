data Accion = Callar | Confesar deriving (Show, Eq)

type Ley = (Accion, Accion) -> (Int, Int)

siempre :: Ley
siempre (Callar,   Callar  ) = (-1, -1)
siempre (Callar,   Confesar) = (-3,  0)
siempre (Confesar, Callar  ) = ( 0, -3)
siempre (Confesar, Confesar) = (-2, -2)

castigo :: Accion -> Int
castigo Callar   = 0
castigo Confesar = 2

-- La misma tabla, menos el castigo de cada quien.
multa :: Ley
multa (a, b) = (u - castigo a, v - castigo b)
  where (u, v) = siempre (a, b)

-- Los mismos jugadores conectados a cualquier ley.
jugar :: Ley -> (Accion, Accion) -> (Int, Int)
jugar ley jugadas = ley jugadas

todas :: [(Accion, Accion)]
todas = [ (a, b) | a <- [Callar, Confesar], b <- [Callar, Confesar] ]

main :: IO ()
main = do
  print (map (jugar siempre) todas)
  print (map (jugar multa) todas)
