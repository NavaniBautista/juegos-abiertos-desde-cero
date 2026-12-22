import Arena

etapa :: ParaLens Int Int Int Int Int Int
etapa = MkLens (\p x -> x + p) (\p x r -> (r, p * r))

izquierda :: ParaLens ((Int, Int), Int) ((Int, Int), Int)
                      Int Int Int Int
izquierda = (etapa >>>> etapa) >>>> etapa

derecha :: ParaLens (Int, (Int, Int)) (Int, (Int, Int))
                    Int Int Int Int
derecha = etapa >>>> (etapa >>>> etapa)

-- Los mismos tres valores con los paréntesis en otro lugar.
reacomoda :: ((a, b), c) -> (a, (b, c))
reacomoda ((p, p'), p'') = error "Falta reacomodar"

main :: IO ()
main = do
  let ps = ((1, 2), 3)
  print (getL izquierda ps 2, getL derecha (reacomoda ps) 2)
  let (s,  q)  = putL izquierda ps 2 13
      (s', q') = putL derecha (reacomoda ps) 2 13
  print (reacomoda q, q')
  print (s == s' && reacomoda q == q')
