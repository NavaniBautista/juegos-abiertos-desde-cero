import Arena

-- De ida entrega x. De vuelta entrega lo que llegó.
recto :: Lens Int Int Int Int
recto = nonPara (\x -> x) (\x s -> x)

cafe :: ParaLens Int Int Int Int Int Int
cafe = MkLens (\p x -> x + p) (\p x r -> (r, p * r))

-- Compara un lente con el café para varios valores.
igualAlCafe :: (Int -> Int -> Int -> (Int, Int, Int)) -> Bool
igualAlCafe f = and
  [ f p x r == (getL cafe p x, s, q)
  | p <- [0 .. 5], x <- [0 .. 5], r <- [0, 7, 20]
  , let (s, q) = putL cafe p x r ]

antes, despues :: Int -> Int -> Int -> (Int, Int, Int)
antes p x r = (getL l ((), p) x, s, q)
  where l = recto >>>> cafe
        (s, ((), q)) = putL l ((), p) x r
despues p x r = (getL l (p, ()) x, s, q)
  where l = cafe >>>> recto
        (s, (q, ())) = putL l (p, ()) x r

main :: IO ()
main = print (igualAlCafe antes, igualAlCafe despues)
