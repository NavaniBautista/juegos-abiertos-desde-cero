-- Un proceso es una función: qué entra, qué sale y cómo.
sumar1 :: Int -> Int
sumar1 n = n + 1

-- Cambia esta línea para que entregue el doble.
doblar :: Int -> Int
doblar n = n

main :: IO ()
main = do
  print (sumar1 41)
  print (doblar 21)
  print (doblar (-4))
