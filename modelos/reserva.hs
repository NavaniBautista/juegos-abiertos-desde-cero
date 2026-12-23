{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Quien vende pone un precio de salida antes de una subasta de segundo precio.
module Main where

import OpenGames
import OpenGames.Preprocessor

valores :: [Double]
valores = [0, 20 .. 100]

-- Quién gana (1, 2 o nadie) y cuánto paga, con un precio de salida.
adjudica :: (Double, Double, Double) -> Stochastic (Int, Double)
adjudica (salida, a, b)
  | max a b < salida = playDeterministically (0, 0)
  | a > b            = playDeterministically (1, max b salida)
  | a < b            = playDeterministically (2, max a salida)
  | otherwise        = uniformDist [(1, a), (2, b)]

neto :: Int -> Double -> (Int, Double) -> Double
neto yo valor (gana, pago) = if gana == yo then valor - pago else 0

venta = [opengame|

   operation : dependentDecision "Vendedora" (const valores) ;
   outputs   : salida ;
   returns   : snd resultado ;

   operation : nature (uniformDist valores) ;
   outputs   : valorAna ;

   operation : nature (uniformDist valores) ;
   outputs   : valorBeto ;

   inputs    : (valorAna, salida) ;
   operation : dependentDecision "Ana" (const valores) ;
   outputs   : posturaAna ;
   returns   : neto 1 valorAna resultado ;

   inputs    : (valorBeto, salida) ;
   operation : dependentDecision "Beto" (const valores) ;
   outputs   : posturaBeto ;
   returns   : neto 2 valorBeto resultado ;

   inputs    : (salida, posturaAna, posturaBeto) ;
   operation : liftStochasticForward adjudica ;
   outputs   : resultado ;

|]

verdad :: Kleisli Stochastic (Double, Double) Double
verdad = Kleisli (\(valor, _) -> playDeterministically valor)

revisa :: Double -> IO ()
revisa salida = generateIsEq (evaluate venta (pureAction salida :- verdad :- verdad :- Nil) void)

main :: IO ()
main = do
  revisa 0
  revisa 60
