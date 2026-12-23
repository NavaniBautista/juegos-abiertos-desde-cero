{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Una tanda de tres personas. Cada semana ponen 100 y una se lleva los 300. ¿En qué orden deben cobrar?
module Main where

import Data.List (permutations)
import OpenGames
import OpenGames.Preprocessor

type Orden = [String]

orden :: Orden
orden = ["Caro", "Beto", "Ana"]

-- Lo que perdería cada quien con el grupo si se va debiendo.
confianza :: String -> Double
confianza "Ana"  = 250
confianza "Beto" = 120
confianza _      = 0                      -- Caro acaba de llegar

data Palabra = Cumplir | Irse deriving (Eq, Ord, Show)

pone :: Palabra -> Double
pone Cumplir = 100
pone Irse    = 0

pierde :: String -> Palabra -> Double
pierde _     Cumplir = 0
pierde quien Irse    = confianza quien

-- Lo que le queda a cada quien al terminar las tres semanas.
primera :: String -> Palabra -> Double
primera quien a = 300 - 100 - 2 * pone a - pierde quien a

segunda :: String -> Palabra -> Palabra -> Double
segunda quien a b = (200 + pone a) - 200 - pone b - pierde quien b

turno :: Int -> Orden -> String
turno n o = o !! (n - 1)

-- La tercera persona no decide nada: cuando cobra, ya puso todo lo suyo.
tanda o = [opengame|

   operation : dependentDecision (turno 1 o) (const [Cumplir, Irse]) ;
   outputs   : a ;
   returns   : primera (turno 1 o) a ;

   inputs    : a ;
   operation : dependentDecision (turno 2 o) (const [Cumplir, Irse]) ;
   outputs   : b ;
   returns   : segunda (turno 2 o) a b ;

|]

cumple :: Kleisli Stochastic x Palabra
cumple = Kleisli (\_ -> playDeterministically Cumplir)

revisa :: Orden -> IO ()
revisa o = do
  putStrLn (unwords o)
  generateIsEq (evaluate (tanda o) (cumple :- cumple :- Nil) void)

main :: IO ()
main = revisa orden
