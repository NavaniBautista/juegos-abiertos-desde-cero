data Accion = Callar | Confesar deriving (Show, Eq)

-- (pago de J1, pago de J2). Más alto es mejor.
pagos :: (Accion, Accion) -> (Int, Int)
pagos (Callar,   Callar  ) = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar  ) = (-3,  0)  -- revisa esta
pagos (Confesar, Confesar) = (-2, -2)

-- Lo que gana J1 si pasa de callar a confesar.
ventaja :: Accion -> Int
ventaja otro =
  fst (pagos (Confesar, otro)) - fst (pagos (Callar, otro))

main :: IO ()
main = do
  print (pagos (Confesar, Callar))
  print [ ventaja otro | otro <- [Callar, Confesar] ]
