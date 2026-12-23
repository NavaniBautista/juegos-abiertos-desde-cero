{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Tres firmas protegen un puente entre redes. ¿Cuánto depósito hace falta para que comprarlas salga caro?
module Main where

import OpenGames
import OpenGames.Preprocessor

data Respuesta = Firmar | Negarse deriving (Eq, Ord, Show)

botin, sueldo, castigo :: Double          -- en miles de dólares
botin   = 90                              -- lo que se llevaría el ataque
sueldo  = 2                               -- lo que gana cada firmante por portarse bien
castigo = 0.5                             -- la parte del depósito que pierde quien firma en falso

mordidas :: [Double]
mordidas = [0 .. 40]

gananciaFirmante :: Double -> Double -> Respuesta -> Double
gananciaFirmante deposito mordida Firmar  = mordida - castigo * deposito
gananciaFirmante _        _       Negarse = sueldo

-- El robo solo sale si firman los tres. Lo ofrecido se paga a quien firmó.
gananciaAtaque :: Double -> [Respuesta] -> Double
gananciaAtaque mordida rs = (if firmas == 3 then botin else 0) - mordida * fromIntegral firmas
  where firmas = length (filter (== Firmar) rs)

puente deposito = [opengame|

   operation : dependentDecision "Atacante" (const mordidas) ;
   outputs   : mordida ;
   returns   : gananciaAtaque mordida [r1, r2, r3] ;

   inputs    : mordida ;
   operation : dependentDecision "Firmante 1" (const [Firmar, Negarse]) ;
   outputs   : r1 ;
   returns   : gananciaFirmante deposito mordida r1 ;

   inputs    : mordida ;
   operation : dependentDecision "Firmante 2" (const [Firmar, Negarse]) ;
   outputs   : r2 ;
   returns   : gananciaFirmante deposito mordida r2 ;

   inputs    : mordida ;
   operation : dependentDecision "Firmante 3" (const [Firmar, Negarse]) ;
   outputs   : r3 ;
   returns   : gananciaFirmante deposito mordida r3 ;

|]

-- Cada firmante acepta cuando la mordida paga más que el sueldo y el castigo juntos.
precio :: Double -> Double
precio deposito = sueldo + castigo * deposito

acepta :: Double -> Kleisli Stochastic Double Respuesta
acepta deposito = Kleisli (\m -> playDeterministically (if m > precio deposito then Firmar else Negarse))

revisa :: Double -> Double -> IO ()
revisa deposito mordida = generateIsEq (evaluate (puente deposito)
  (pureAction mordida :- acepta deposito :- acepta deposito :- acepta deposito :- Nil) void)

main :: IO ()
main = do
  putStrLn "Depósito de 40, nadie ofrece nada"
  revisa 40 0
  putStrLn "Depósito de 40, mordida de 23"
  revisa 40 23
  putStrLn "Depósito de 60, nadie ofrece nada"
  revisa 60 0
