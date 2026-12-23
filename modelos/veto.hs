{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Dos inversionistas pueden frenar una propuesta dañina si entre los dos bloquean suficientes fichas.
module Main where

import OpenGames
import OpenGames.Preprocessor

umbral, tenencia, costo :: Double         -- en puntos porcentuales de todas las fichas
umbral   = 10                             -- lo que hay que juntar para frenar la propuesta
tenencia = 8                              -- lo que tiene cada quien
costo    = 0.0115                         -- 105 días sin rendimiento, al 4 % anual

bloqueos :: [Double]
bloqueos = [0, 2 .. 8]

-- Si la propuesta pasa, las fichas pierden todo su valor.
neto :: Double -> Double -> Double
neto mio otro = (if mio + otro >= umbral then 0 else - tenencia) - costo * mio

veto = [opengame|

   operation : dependentDecision "Ana" (const bloqueos) ;
   outputs   : a ;
   returns   : neto a b ;

   operation : dependentDecision "Beto" (const bloqueos) ;
   outputs   : b ;
   returns   : neto b a ;

|]

revisa a b = generateIsEq (evaluate veto (pureAction a :- pureAction b :- Nil) void)

main :: IO ()
main = do
  putStrLn "Se reparten el esfuerzo"
  revisa 4 6
  putStrLn "Beto pone casi todo"
  revisa 2 8
  putStrLn "Los dos bloquean de más"
  revisa 8 8
  putStrLn "Nadie bloquea nada"
  revisa 0 0
