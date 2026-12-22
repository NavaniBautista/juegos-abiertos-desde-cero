put :: Int -> Int -> Int -> (Int, Int)
put p x r = (r, p * r)

-- Con dos argumentos queda una función que espera r.
cafeteria :: Int -> (Int, Int)
cafeteria = put 4 2

-- Solo la ganancia.
ganancia :: Int -> Int
ganancia r = fst (cafeteria r)

main :: IO ()
main = do
  print (cafeteria 17)
  print (map ganancia [0, 10, 17])
