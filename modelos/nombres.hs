{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Águila o sol. El motor suma lo que cada nombre gana de ahí en adelante, y un nombre repetido lo confunde.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Moneda = Aguila | Sol deriving (Eq, Ord, Show)

-- La primera persona gana si coinciden y la segunda si no.
coincide, difiere :: Moneda -> Moneda -> Double
coincide x y = if x == y then 1 else 0
difiere  x y = if x == y then 0 else 1

volado primera segunda = [opengame|

   operation : dependentDecision primera (const [Aguila, Sol]) ;
   outputs   : x ;
   returns   : coincide x y ;

   operation : dependentDecision segunda (const [Aguila, Sol]) ;
   outputs   : y ;
   returns   : difiere x y ;

|]

aLaSuerte :: Kleisli Stochastic () Moneda
aLaSuerte = Kleisli (\_ -> uniformDist [Aguila, Sol])

main :: IO ()
main = do
  putStrLn "Una muestra águila y la otra, sol"
  generateIsEq (evaluate (volado "Ana" "Beto") (pureAction Aguila :- pureAction Sol :- Nil) void)
  putStrLn "Las dos echan un volado"
  generateIsEq (evaluate (volado "Ana" "Beto") (aLaSuerte :- aLaSuerte :- Nil) void)
  putStrLn "La primera otra vez, con un nombre repetido"
  generateIsEq (evaluate (volado "Ana" "Ana") (pureAction Aguila :- pureAction Sol :- Nil) void)
