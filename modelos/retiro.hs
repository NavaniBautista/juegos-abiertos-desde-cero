{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Dinero atrapado en una plataforma que quizá no pague. Se puede sacar, pero cobran carísimo por hacerlo.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Plataforma = Paga | Quiebra deriving (Eq, Ord, Show)

saldo :: Double
saldo = 100

cantidades :: [Double]
cantidades = [0, 10 .. 100]

suerte :: Double -> Stochastic Plataforma
suerte p = distFromList [(Quiebra, p), (Paga, 1 - p)]

-- Sacar un dólar cuesta «costo» dólares de adentro. Lo que se queda vale algo solo si la plataforma paga.
quedan :: Double -> Plataforma -> Double -> Double
quedan costo estado saca = saca / costo + (if estado == Paga then saldo - saca else 0)

retiro p costo utilidad = [opengame|

   operation : dependentDecision "Eva" (const cantidades) ;
   outputs   : saca ;
   returns   : utilidad (quedan costo estado saca) ;

   operation : nature (suerte p) ;
   outputs   : estado ;

|]

revisa :: Double -> (Double -> Double) -> Double -> IO ()
revisa p utilidad saca = generateIsEq (evaluate (retiro p 2 utilidad) (pureAction saca :- Nil) void)

main :: IO ()
main = do
  putStrLn "Quiebra con 40 %, a Eva solo le importa el promedio"
  revisa 0.4 id 0
  putStrLn "Quiebra con 60 %, a Eva solo le importa el promedio"
  revisa 0.6 id 100
  putStrLn "Quiebra con 40 %, a Eva le duele más perder que lo que le alegra ganar"
  revisa 0.4 sqrt 0
