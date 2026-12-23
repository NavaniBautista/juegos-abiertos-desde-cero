{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Dos personas quieren cambiar la misma moneda. Quien pasa primero recibe mejor precio, y el turno se compra.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Turno = AnaPrimero | BetoPrimero deriving (Eq, Ord, Show)

-- Un intercambio automático mantiene fijo el producto de sus dos reservas.
cambia :: Double -> (Double, Double) -> (Double, (Double, Double))
cambia entra (x, y) = (y - y', (x', y'))
  where x' = x + entra
        y' = x * y / x'

-- Ana cambia 50 y Beto 40. Esto recibe cada quien según el turno.
reciben :: Turno -> (Double, Double)
reciben AnaPrimero  = let (a, r) = cambia 50 (100, 100) in (a, fst (cambia 40 r))
reciben BetoPrimero = let (b, r) = cambia 40 (100, 100) in (fst (cambia 50 r), b)

-- Solo paga quien pasó primero.
netoAna, netoBeto :: Turno -> Double -> Double
netoAna  turno tarifa = fst (reciben turno) - (if turno == AnaPrimero  then tarifa else 0)
netoBeto turno tarifa = snd (reciben turno) - (if turno == BetoPrimero then tarifa else 0)

cobra :: Turno -> Double -> Double -> Double
cobra AnaPrimero  a _ = a
cobra BetoPrimero _ b = b

tarifas :: [Double]
tarifas = [0 .. 20]

fila = [opengame|

   operation : dependentDecision "Ana" (const tarifas) ;
   outputs   : a ;
   returns   : netoAna turno a ;

   operation : dependentDecision "Beto" (const tarifas) ;
   outputs   : b ;
   returns   : netoBeto turno b ;

   inputs    : (a, b) ;
   operation : dependentDecision "Coordinador" (const [AnaPrimero, BetoPrimero]) ;
   outputs   : turno ;
   returns   : cobra turno a b ;

|]

-- Pasa primero quien pague más. Si pagan igual, un volado.
alMejorPostor :: Kleisli Stochastic (Double, Double) Turno
alMejorPostor = Kleisli (\(a, b) -> case compare a b of
  GT -> playDeterministically AnaPrimero
  LT -> playDeterministically BetoPrimero
  EQ -> uniformDist [AnaPrimero, BetoPrimero])

revisa :: Double -> IO ()
revisa t = generateIsEq (evaluate fila (pureAction t :- pureAction t :- alMejorPostor :- Nil) void)

main :: IO ()
main = do
  revisa 0
  revisa 13
  revisa 14
  revisa 15
