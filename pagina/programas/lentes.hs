{-# LANGUAGE GADTs #-}
module Main where

infixr 4 >>>>, ####

-- Definición 3 (Lente parametrizado). Las dos funciones, get y put.
data ParaLens p q x s y r where
  MkLens :: (p -> x -> y)
         -> (p -> x -> r -> (s, q))
         -> ParaLens p q x s y r

-- Definición 4. Composición secuencial.
(>>>>) :: ParaLens p q x s y r -> ParaLens p' q' y r z t
       -> ParaLens (p, p') (q, q') x s z t
MkLens get put >>>> MkLens get' put' = MkLens
  (\(p, p') x   -> get' p' (get p x))
  (\(p, p') x t -> let y       = get p x        -- 1
                       (r, q') = put' p' y t    -- 2
                       (s, q)  = put p x r      -- 3
                   in  (s, (q, q')))

-- Definición 5. Composición paralela.
(####) :: ParaLens p q x s y r -> ParaLens p' q' x' s' y' r'
       -> ParaLens (p, p') (q, q') (x, x') (s, s') (y, y') (r, r')
MkLens get put #### MkLens get' put' = MkLens
  (\(p, p') (x, x')         -> (get p x, get' p' x'))
  (\(p, p') (x, x') (r, r') -> let (s,  q)  = put  p  x  r
                                   (s', q') = put' p' x' r'
                               in  ((s, s'), (q, q')))

-- Definición 6 (Esquina).
esquina :: ParaLens y r () () y r
esquina = MkLens const (\_ _ r -> ((), r))

-- Definición 7 (Coestado).
coestado :: (x -> s) -> ParaLens () () x s () ()
coestado f = MkLens (\_ _ -> ()) (\_ x _ -> (f x, ()))

-- El dilema del prisionero.
data Accion = Callar | Confesar deriving (Show, Eq)

pagos :: (Accion, Accion) -> (Int, Int)
pagos (Callar,   Callar)   = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar)   = ( 0, -3)
pagos (Confesar, Confesar) = (-2, -2)

dilema = (esquina #### esquina) >>>> coestado pagos

-- Proposición 3 (El dilema como lente). El regreso de dilema es pagos.
jugar :: (Accion, Accion) -> (Int, Int)
jugar a = case dilema of
  MkLens _ put -> fst (snd (put (a, ()) ((), ()) ()))

main :: IO ()
main = mapM_ print
  [ (a, jugar a) | x <- [Callar, Confesar], y <- [Callar, Confesar]
                 , let a = (x, y) ]
