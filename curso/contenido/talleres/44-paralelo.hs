import Arena hiding ((####))

infixr 4 ####
(####) :: ParaLens p  q  x  s  y  r
       -> ParaLens p' q' x' s' y' r'
       -> ParaLens (p, p') (q, q')
                   (x, x') (s, s') (y, y') (r, r')
(MkLens get put) #### (MkLens get' put') =
  MkLens
    (\(p, p') (x, x') -> (get p x, get' p' x'))
    (\(p, p') (x, x') (r, r') ->
       let (s,  q)  = put  p  x  r
           (s', q') = error "Falta el segundo lente"
       in  ((s, s'), (q, q')))

sur, norte :: ParaLens Int Int Int Int Int Int
sur   = MkLens (\p x -> x + p) (\p x r -> (r, p * r))
norte = sur

main :: IO ()
main = do
  print (getL (sur #### norte) (4, 3) (2, 5))
  print (putL (sur #### norte) (4, 3) (2, 5) (17, 9))
