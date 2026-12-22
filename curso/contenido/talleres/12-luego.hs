sumar1, doblar :: Int -> Int
sumar1 n = n + 1
doblar n = 2 * n

-- Primero f, después g.
luego :: (a -> b) -> (b -> c) -> (a -> c)
luego f g x = error "Falta usar f y g"

main :: IO ()
main = do
  print (luego sumar1 doblar 3)
  print (luego doblar sumar1 3)
  -- id es el cable recto
  print (luego id doblar 3 == doblar 3)
