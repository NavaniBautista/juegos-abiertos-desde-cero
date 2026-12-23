import Arena
import Juegos

data Accion = Callar | Confesar deriving (Show, Eq)

pagos :: (Accion, Accion) -> (Int, Int)
pagos (Callar,   Callar  ) = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar  ) = ( 0, -3)
pagos (Confesar, Confesar) = (-2, -2)

persona :: Juego Accion Int () () Accion Int
persona = jugador [Callar, Confesar]

-- El dibujo del capítulo 6, ahora con jugadores que eligen.
dilema :: Juego ((Accion, Accion), ()) ((Int, Int), ())
                ((), ()) ((), ()) () ()
dilema = (persona `enParalelo` persona)
         `enSerie` entorno (funToCostate pagos)

main :: IO ()
main = print (equilibriosCerrado dilema)
