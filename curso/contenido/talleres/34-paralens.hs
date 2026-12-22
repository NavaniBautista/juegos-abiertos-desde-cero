{-# LANGUAGE GADTs #-}

data ParaLens p q x s y r where
  MkLens :: (p -> x -> y)            -- get
         -> (p -> x -> r -> (s, q))  -- put
         -> ParaLens p q x s y r

-- El patrón abre el lente y nombra lo que hay adentro.
getL :: ParaLens p q x s y r -> p -> x -> y
getL (MkLens get put) = get

putL :: ParaLens p q x s y r -> p -> x -> r -> (s, q)
putL (MkLens get put) = error "Falta sacar la segunda"

-- La cafetería, ahora como un solo dato.
etapa :: ParaLens Int Int Int Int Int Int
etapa = MkLens (\p x -> x + p)
               (\p x r -> (r, p * r))

main :: IO ()
main = do
  print (getL etapa 4 2)
  print (putL etapa 4 2 17)
