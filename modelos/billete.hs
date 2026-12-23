{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Un billete con memorias de un solo uso se gasta un poco cada vez que se revisa. ¿Cuánto conviene revisarlo?
module Main where

import OpenGames
import OpenGames.Preprocessor

data Pago = Original | Copia deriving (Eq, Ord, Show)

valor, multa, desgaste, venta :: Double
valor    = 100                            -- lo que vale el billete
multa    = 50                             -- lo que pierde quien es descubierto
desgaste = 2.5                            -- lo que cuesta abrir una memoria
venta    = 20                             -- lo que gana quien vende con un billete bueno

aperturas :: [Int]
aperturas = [0 .. 6]

-- Una copia conoce solo uno de los dos secretos de cada memoria: acierta la mitad de las veces.
pasa :: Int -> Double
pasa k = 0.5 ^ k

pagador, cobrador :: Pago -> Int -> Double
pagador Original _ = 0
pagador Copia    k = valor * pasa k - multa * (1 - pasa k)
cobrador Original k = venta - desgaste * fromIntegral k
cobrador Copia    k = - valor * pasa k - desgaste * fromIntegral k

-- Diferencias más chicas que esta no hacen cambiar a nadie.
nada :: Double
nada = 0.000001

-- Cada quien decide sin saber qué hará la otra persona.
aEscondidas = [opengame|

   operation : dependentEpsilonDecision nada "Paga" (const [Original, Copia]) ;
   outputs   : p ;
   returns   : pagador p k ;

   operation : dependentEpsilonDecision nada "Cobra" (const aperturas) ;
   outputs   : k ;
   returns   : cobrador p k ;

|]

-- Quien cobra anuncia antes cuántas memorias va a abrir, y lo cumple.
anunciado = [opengame|

   operation : dependentDecision "Cobra" (const aperturas) ;
   outputs   : k ;
   returns   : cobrador p k ;

   inputs    : k ;
   operation : dependentDecision "Paga" (const [Original, Copia]) ;
   outputs   : p ;
   returns   : pagador p k ;

|]

aVeces :: [(a, Double)] -> Kleisli Stochastic () a
aVeces xs = Kleisli (\_ -> distFromList xs)

-- Copiar solo cuando con esa revisión sale a cuenta.
siConviene :: Kleisli Stochastic Int Pago
siConviene = Kleisli (\k -> playDeterministically (if pagador Copia k > 0 then Copia else Original))

main :: IO ()
main = do
  putStrLn "A escondidas, honradez y ninguna revisión"
  generateIsEq (evaluate aEscondidas (pureAction Original :- pureAction 0 :- Nil) void)
  putStrLn "A escondidas, copias una de cada diez veces"
  generateIsEq (evaluate aEscondidas (aVeces [(Original, 0.9), (Copia, 0.1)] :- aVeces [(1, 1/3), (2, 2/3)] :- Nil) void)
  putStrLn "Con la regla anunciada, dos memorias"
  generateIsEq (evaluate anunciado (pureAction 2 :- siConviene :- Nil) void)
