import Arena hiding ((>>>>))

infixr 4 >>>>
(>>>>) :: ParaLens p  q  x s y r            -- A
       -> ParaLens p' q' y r z t            -- B
       -> ParaLens (p, p') (q, q') x s z t  -- A ; B
(MkLens get put) >>>> (MkLens get' put') =
  MkLens
    (\(p, p') x -> get' p' (get p x))
    (\(p, p') x t ->
       let (r, q') = put' p' (get p x) t
           (s, q)  = put  p  x r
       in  (s, (q, q')))

tostador, cafe :: ParaLens Int Int Int Int Int Int
tostador = MkLens (\p x -> x + p) (\p x r -> (r, p * r))
cafe     = tostador

main :: IO ()
main = do
  print (getL (tostador >>>> cafe) (4, 4) 2)
  print (putL (tostador >>>> cafe) (4, 4) 2 9)
  print (putL (tostador >>>> cafe) (3, 5) 2 9)
