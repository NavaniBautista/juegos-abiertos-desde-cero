{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- La misma promesa, ahora con precio: Ana coopera solo si Beto coopera y además le paga una cuota.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Accion = Cooperar | Traicionar deriving (Eq, Ord, Show)

pagos :: Accion -> Accion -> (Double, Double)
pagos Cooperar   Cooperar   = (2, 2)
pagos Cooperar   Traicionar = (0, 3)
pagos Traicionar Cooperar   = (3, 0)
pagos Traicionar Traicionar = (1, 1)

cuotas :: [Double]
cuotas = [0, 0.5 .. 3]

-- Lo que hace la promesa cuando Ana pide «cuota» y Beto actúa y paga.
promesa :: (Double, Accion, Double) -> Accion
promesa (cuota, Cooperar, pago) | pago >= cuota = Cooperar
promesa _                                       = Traicionar

-- Beto puede cumplir, cooperar sin pagar o traicionar.
respuestas :: Double -> [(Accion, Double)]
respuestas cuota = [(Cooperar, cuota), (Cooperar, 0), (Traicionar, 0)]

extorsion = [opengame|

   operation : dependentDecision "Ana" (const cuotas) ;
   outputs   : cuota ;
   returns   : fst (pagos a b) + pago ;

   inputs    : cuota ;
   operation : dependentDecision "Beto" respuestas ;
   outputs   : (b, pago) ;
   returns   : snd (pagos a b) - pago ;

   inputs    : (cuota, b, pago) ;
   operation : forwardFunction promesa ;
   outputs   : a ;

|]

-- Beto paga mientras le quede al menos lo que tendría en el dilema de siempre.
aguanta :: Kleisli Stochastic Double (Accion, Double)
aguanta = Kleisli (\cuota -> playDeterministically
  (if 2 - cuota >= 1 then (Cooperar, cuota) else (Traicionar, 0)))

revisa :: Double -> IO ()
revisa cuota = generateIsEq (evaluate extorsion (pureAction cuota :- aguanta :- Nil) void)

main :: IO ()
main = do
  revisa 0
  revisa 1
  revisa 1.5
