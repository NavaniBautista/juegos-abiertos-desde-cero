import Arena

data Accion = Callar | Confesar deriving (Show, Eq)

pagos :: (Accion, Accion) -> (Int, Int)
pagos (Callar,   Callar  ) = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar  ) = ( 0, -3)
pagos (Confesar, Confesar) = (-2, -2)

dilema :: ParaLens ((Accion, Accion), ()) ((Int, Int), ())
                   ((), ()) ((), ()) () ()
dilema = (corner #### corner)
         >>>> funToCostate pagos

main :: IO ()
main = print (putL dilema ((Callar, Confesar), ()) ((), ()) ())
