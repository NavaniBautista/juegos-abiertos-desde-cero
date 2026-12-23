{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Comprar un teléfono usado después de una revisión que a veces falla.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Estado   = Bueno | Malo    deriving (Eq, Ord, Show)
data Decision = Comprar | Pasar deriving (Eq, Ord, Show)

-- Siete de cada diez teléfonos usados salen buenos.
telefono :: Stochastic Estado
telefono = distFromList [(Bueno, 0.7), (Malo, 0.3)]

-- La revisión dice la verdad con probabilidad «acierto».
revision :: Double -> Estado -> Stochastic Estado
revision acierto Bueno = distFromList [(Bueno, acierto), (Malo, 1 - acierto)]
revision acierto Malo  = distFromList [(Malo, acierto), (Bueno, 1 - acierto)]

-- Cuesta $1000. Si sale bueno vale $2000 y si sale malo no vale nada.
ganancia :: Decision -> Estado -> Double
ganancia Comprar Bueno = 1000
ganancia Comprar Malo  = -1000
ganancia Pasar   _     = 0

compra acierto = [opengame|

   operation : nature telefono ;
   outputs   : estado ;

   inputs    : estado ;
   operation : liftStochasticForward (revision acierto) ;
   outputs   : dictamen ;

   inputs    : dictamen ;
   operation : dependentDecision "Eva" (const [Comprar, Pasar]) ;
   outputs   : decision ;
   returns   : ganancia decision estado ;

|]

-- Comprar solo si el dictamen dice que está bueno.
hacerCaso :: Kleisli Stochastic Estado Decision
hacerCaso = Kleisli (\d -> playDeterministically (if d == Bueno then Comprar else Pasar))

main :: IO ()
main = do
  generateIsEq (evaluate (compra 0.8) (hacerCaso :- Nil) void)
  generateIsEq (evaluate (compra 0.6) (hacerCaso :- Nil) void)
