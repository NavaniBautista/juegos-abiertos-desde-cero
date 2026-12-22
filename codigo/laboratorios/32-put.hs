-- p margen, x costo, y precio, r tazas vendidas
get :: Int -> Int -> Int
get p x = x + p

-- Entrega dos cosas: el pedido s y la ganancia q.
put :: Int -> Int -> Int -> (Int, Int)
put p x r = (r, p * r)

-- Un día completo: de ida con get, de vuelta con put.
dia :: Int -> Int -> (Int, Int)
dia p x = put p x r
  where y = get p x
        r = max 0 (29 - 2 * y)

main :: IO ()
main = do
  print (dia 4 2)
  print [ snd (dia p 2) | p <- [0 .. 12] ]
