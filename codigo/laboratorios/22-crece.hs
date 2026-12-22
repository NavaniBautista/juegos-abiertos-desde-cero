import Control.Monad (replicateM)

data Accion = Callar | Confesar deriving (Show, Eq)

-- Todos los finales posibles con n personas.
finales :: Int -> [[Accion]]
finales n = replicateM n [Callar, Confesar]

-- Los números que hay que escribir en la tabla.
numeros :: Int -> Int
numeros n = n * length (finales n)

main :: IO ()
main = do
  print (length (finales 3))
  print (map numeros [2, 3, 10])
