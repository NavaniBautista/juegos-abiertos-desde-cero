-- Una función de selección ve qué pasaría con cada estrategia y dice cuáles acepta.
type Seleccion p q = (p -> q) -> p -> Bool

-- Lo más alto de la lista.
argmax :: Ord q => [p] -> Seleccion p q
argmax ps k p = error "Falta comparar con las demás"

-- Lo que alcance.
suficiente :: Ord q => q -> Seleccion p q
suficiente u k p = k p >= u

-- Lo que ganaría la cafetería con cada margen, si el café le cuesta $2.
ganancia :: Int -> Int
ganancia p = p * max 0 (29 - 2 * (p + 2))

margenes :: [Int]
margenes = [0 .. 12]

acepta :: Seleccion Int Int -> [Int]
acepta e = filter (e ganancia) margenes

main :: IO ()
main = do
  print (map ganancia margenes)
  print (acepta (argmax margenes))
  print (acepta (suficiente 60))
