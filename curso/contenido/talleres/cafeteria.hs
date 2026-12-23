{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- La cafetería del principio, con sus cables sueltos, revisada dentro de un contexto.
module Main where

import OpenGames
import OpenGames.Preprocessor

margenes :: [Double]
margenes = [0 .. 12]

cafeteria = [opengame|

   inputs    : costo ;
   feedback  : tazas ;

   :---------------:

   inputs    : costo ;
   operation : dependentDecision "Cafetería" (const margenes) ;
   outputs   : margen ;
   returns   : 0 ;                  // lo que gana la cafetería

   :---------------:

   outputs   : costo + margen ;
   returns   : tazas ;

|]

-- Un contexto es una historia y un futuro: llega un costo y los clientes contestan.
contexto :: Double -> StochasticStatefulContext Double Double Double Double
contexto costo = StochasticStatefulContext (pure ((), costo)) (\_ precio -> pure (clientes precio))

clientes :: Double -> Double
clientes precio = max 0 (29 - 2 * precio)

revisa :: Double -> Double -> IO ()
revisa costo margen = generateIsEq (evaluate cafeteria (pureAction margen :- Nil) (contexto costo))

main :: IO ()
main = do
  revisa 2 4
  revisa 2 6
