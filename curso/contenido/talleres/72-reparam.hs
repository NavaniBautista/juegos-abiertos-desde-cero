import Arena
import Juegos hiding (reparam)

-- Un lente encima de los cables verticales.
reparam :: (p' -> p) -> (p' -> q -> q')
        -> ParaLens p q x s y r -> ParaLens p' q' x s y r
reparam baja sube (MkLens get put) =
  MkLens (\p' x -> get (baja p') x)
         (\p' x r -> let (s, q) = put (baja p') x r
                     in  (s, error "Falta traducir la recompensa"))

cafe :: ParaLens Int Int Int Int Int Int
cafe = MkLens (\p x -> x + p) (\p x r -> (r, p * r))

-- Quien cobre más de $5 paga una multa de $20.
multado :: ParaLens Int Int Int Int Int Int
multado = reparam id (\p q -> if p > 5 then q - 20 else q) cafe

mejores :: ParaLens Int Int Int Int Int Int -> [Int]
mejores l = filter (argmax [0 .. 12] k) [0 .. 12]
  where k = recompensa l 2 (\y -> max 0 (29 - 2 * y))

main :: IO ()
main = do
  print (mejores cafe)
  print (mejores multado)
