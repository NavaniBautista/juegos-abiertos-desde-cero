{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- El dilema del prisionero en el lenguaje de Open Game Engine.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Accion = Callar | Confesar deriving (Eq, Ord, Show)

acciones :: [Accion]
acciones = [Callar, Confesar]

pagos :: Accion -> Accion -> (Double, Double)
pagos Callar   Callar   = (-1, -1)
pagos Callar   Confesar = (-3,  0)
pagos Confesar Callar   = ( 0, -3)
pagos Confesar Confesar = (-2, -2)

dilema = [opengame|

   operation : dependentDecision "Ana" (const acciones) ;
   outputs   : a ;
   returns   : fst (pagos a b) ;

   operation : dependentDecision "Beto" (const acciones) ;
   outputs   : b ;
   returns   : snd (pagos a b) ;

|]

-- Cada estrategia va en el orden en que aparecen las decisiones.
revisa a b = generateIsEq (evaluate dilema (pureAction a :- pureAction b :- Nil) void)

main :: IO ()
main = do
  revisa Callar Callar
  revisa Confesar Confesar
