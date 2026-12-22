import Arena

-- Dos negocios iguales: cada uno suma su margen.
tostador, cafe :: ParaLens Int Int Int Int Int Int
tostador = MkLens (\p x -> x + p) (\p x r -> (r, p * r))
cafe     = tostador

clientes :: Int -> Int
clientes z = max 0 (29 - 2 * z)

-- De ida: primero el tostador, luego el café.
ida :: Int -> Int -> Int -> Int
ida p p' x = getL cafe p' (getL tostador p x)

-- De vuelta: primero reparte el café.
regreso :: Int -> Int -> Int -> Int -> (Int, (Int, Int))
regreso p p' x t = (s, (q, q'))
  where
    y       = getL tostador p x      -- 1
    (r, q') = putL cafe p' y t       -- 2
    (s, q)  = (0, 0)                 -- 3

main :: IO ()
main = do
  print (ida 4 4 2)
  print (regreso 4 4 2 (clientes (ida 4 4 2)))
  print (regreso 3 5 2 (clientes (ida 3 5 2)))
