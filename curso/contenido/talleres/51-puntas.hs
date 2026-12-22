import Arena

clientes :: Int -> Int
clientes y = max 0 (29 - 2 * y)

-- Una función vista como lente cerrado por la derecha.
demanda :: Lens Int Int () ()
demanda = funToCostate (\y -> 0)

cafe :: ParaLens Int Int Int Int Int Int
cafe = MkLens (\p x -> x + p) (\p x r -> (r, p * r))

-- Un costo fijo, una cafetería y sus clientes.
negocio :: ParaLens ((), (Int, ())) ((), (Int, ())) () () () ()
negocio = scalarToState 2 >>>> cafe >>>> demanda

main :: IO ()
main = do
  print (costateToFun demanda 6)
  print (snd (putL negocio ((), (4, ())) () ()))
  print (snd (putL negocio ((), (6, ())) () ()))
