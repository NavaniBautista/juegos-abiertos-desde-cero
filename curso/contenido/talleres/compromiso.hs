{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Compromisos creíbles: Ana puede prometer cómo va a responder, y la promesa se cumple sola.
module Main where

import OpenGames
import OpenGames.Engine.BayesianGames (addPayoffs, (+++))
import OpenGames.Preprocessor

data Accion = Cooperar | Traicionar deriving (Eq, Ord, Show)

acciones :: [Accion]
acciones = [Cooperar, Traicionar]

pagos :: Accion -> Accion -> (Double, Double)
pagos Cooperar   Cooperar   = (2, 2)
pagos Cooperar   Traicionar = (0, 3)
pagos Traicionar Cooperar   = (3, 0)
pagos Traicionar Traicionar = (1, 1)

-- «Voy a hacer lo mismo que tú.»
espejo :: Accion -> Accion
espejo b = Traicionar

-- Con la promesa puesta, solo decide Beto. A Ana se le anota lo que gana.
conPromesa promesa = [opengame|
   inputs    : nada ;
   :---:

   operation : dependentDecision "Beto" (const acciones) ;
   outputs   : b ;
   returns   : snd (pagos (promesa b) b) ;

   inputs    : fst (pagos (promesa b) b) ;
   operation : addPayoffs "Ana" ;

|]

sinPromesa = [opengame|
   inputs    : nada ;
   :---:

   operation : dependentDecision "Ana" (const acciones) ;
   outputs   : a ;
   returns   : fst (pagos a b) ;

   operation : dependentDecision "Beto" (const acciones) ;
   outputs   : b ;
   returns   : snd (pagos a b) ;

|]

-- «+++» junta dos juegos de los que solo se juega uno.
ramas promesa = conPromesa promesa +++ sinPromesa

prometer, callarse :: Either () ()
prometer = Left ()
callarse = Right ()

-- Primero Ana elige en cuál de los dos quiere estar.
juego promesa = [opengame|

   operation : dependentDecision "Ana" (const [prometer, callarse]) ;
   outputs   : rama ;
   returns   : 0 ;

   inputs    : rama ;
   operation : ramas promesa ;
   outputs   : fin ;

|]

revisa rama beto = generateIsEq (evaluate (juego espejo)
  (pureAction rama :- pureAction beto
    :- pureAction Traicionar :- pureAction Traicionar :- Nil) void)

main :: IO ()
main = do
  putStrLn "Ana promete y Beto coopera"
  revisa prometer Cooperar
  putStrLn "Ana no promete"
  revisa callarse Cooperar
