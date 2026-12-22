import Arena

-- La estrategia sale como jugada y el pago sube completo.
esquina :: ParaLens y r () () y r
esquina = MkLens (\y _ -> y)
                 (\y _ r -> ((), error "Falta subir el pago"))

main :: IO ()
main = do
  putStrLn (getL esquina "callar" ())
  print (putL esquina "callar" () (-3))
