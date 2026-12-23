{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Dos lugares y tres personas. Uno se subasta y el otro se sortea entre quienes perdieron.
module Main where

import OpenGames
import OpenGames.Preprocessor

valores, posturas :: [Double]
valores  = [20, 30, 60]
posturas = [0, 10 .. 60]

base :: Double
base = 1                                  -- lo que paga quien gana el sorteo

type Precio = Double -> Double            -- del segundo mejor precio a lo que paga quien gana

segundoPrecio, corregido :: Precio
segundoPrecio s = s
corregido     s = (s + base) / 2

-- Un volado decide los empates y otro, aparte, el sorteo.
reparte :: Precio -> [(Int, Double)] -> Stochastic [(Int, Double)]
reparte precio ofertas = do
  let mejor = maximum (map snd ofertas)
  (gana, _) <- uniformDist (filter (\o -> snd o == mejor) ofertas)
  let pierden = filter (\o -> fst o /= gana) ofertas
  (suerte, _) <- uniformDist pierden
  playDeterministically [(gana, precio (maximum (map snd pierden))), (suerte, base)]

neto :: Int -> Double -> [(Int, Double)] -> Double
neto yo valor lugares = maybe 0 (\pago -> valor - pago) (lookup yo lugares)

lugares precio = [opengame|

   operation : nature (uniformDist valores) ;
   outputs   : v1 ;

   operation : nature (uniformDist valores) ;
   outputs   : v2 ;

   operation : nature (uniformDist valores) ;
   outputs   : v3 ;

   inputs    : v1 ;
   operation : dependentDecision "Ana" (const posturas) ;
   outputs   : p1 ;
   returns   : neto 1 v1 reparto ;

   inputs    : v2 ;
   operation : dependentDecision "Beto" (const posturas) ;
   outputs   : p2 ;
   returns   : neto 2 v2 reparto ;

   inputs    : v3 ;
   operation : dependentDecision "Caro" (const posturas) ;
   outputs   : p3 ;
   returns   : neto 3 v3 reparto ;

   inputs    : [(1, p1), (2, p2), (3, p3)] ;
   operation : liftStochasticForward (reparte precio) ;
   outputs   : reparto ;

|]

verdad :: Kleisli Stochastic Double Double
verdad = Kleisli (\v -> playDeterministically v)

revisa precio = generateIsEq (evaluate (lugares precio) (verdad :- verdad :- verdad :- Nil) void)

main :: IO ()
main = do
  putStrLn "Quien gana paga el segundo precio"
  revisa segundoPrecio
  putStrLn "Quien gana paga el precio corregido"
  revisa corregido
