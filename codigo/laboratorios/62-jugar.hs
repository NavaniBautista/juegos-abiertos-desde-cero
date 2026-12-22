import Arena

data Accion = Callar | Confesar deriving (Show, Eq)

pagos :: (Accion, Accion) -> (Int, Int)
pagos (Callar,   Callar  ) = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar  ) = ( 0, -3)
pagos (Confesar, Confesar) = (-2, -2)

dilema :: ParaLens ((Accion, Accion), ()) ((Int, Int), ())
                   ((), ()) ((), ()) () ()
dilema = (corner #### corner) >>>> funToCostate pagos

-- Corre el paso de vuelta y deja solo los dos pagos.
jugar :: (Accion, Accion) -> (Int, Int)
jugar a = fst (snd (putL dilema (a, ()) ((), ()) ()))

acciones :: [Accion]
acciones = [Callar, Confesar]

-- Casillas donde nadie mejora si cambia solo.
nash :: [(Accion, Accion)]
nash =
  [ (a, b) | a <- acciones, b <- acciones
  , all (\d -> fst (jugar (d, b)) <= fst (jugar (a, b))) acciones
  , all (\d -> snd (jugar (a, d)) <= snd (jugar (a, b))) acciones ]

main :: IO ()
main = do
  print [ jugar (a, b) | a <- acciones, b <- acciones ]
  print nash
