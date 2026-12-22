-- El costo entra y sale el precio, con $4 de margen.
precio :: Int -> Int
precio x = x + 4

-- Las tazas que compran los clientes a ese precio.
clientes :: Int -> Int
clientes y = max 0 (29 - 2 * y)

-- Lo vendido se convierte en el pedido al proveedor.
pedido :: Int -> Int
pedido r = r

-- El viaje completo: (precio, pedido).
dia :: Int -> (Int, Int)
dia x = (y, pedido r)
  where y = precio x
        r = clientes y

main :: IO ()
main = do
  print (dia 2)
  print (map dia [0, 4, 8, 12])
