{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Una subasta en sobre cerrado entre dos personas que no conocen el valor de la otra.
module Main where

import OpenGames
import OpenGames.Preprocessor

data Regla = PrimerPrecio | SegundoPrecio deriving (Eq, Show)

valores, posturas :: [Double]
valores  = [0, 20 .. 100]
posturas = [0, 10 .. 100]

-- Gana la postura más alta. Un empate se decide con un volado.
adjudica :: Regla -> (Double, Double) -> Stochastic (Bool, Double)
adjudica regla (a, b)
  | a > b     = playDeterministically (True,  precio a b)
  | a < b     = playDeterministically (False, precio b a)
  | otherwise = uniformDist [(True, a), (False, b)]
  where precio alta baja = if regla == PrimerPrecio then alta else baja

subasta regla = [opengame|

   operation : nature (uniformDist valores) ;
   outputs   : valorAna ;

   operation : nature (uniformDist valores) ;
   outputs   : valorBeto ;

   inputs    : valorAna ;
   operation : dependentDecision "Ana" (const posturas) ;
   outputs   : posturaAna ;
   returns   : if ganaAna then (valorAna - pago) else 0 ;

   inputs    : valorBeto ;
   operation : dependentDecision "Beto" (const posturas) ;
   outputs   : posturaBeto ;
   returns   : if ganaAna then 0 else (valorBeto - pago) ;

   inputs    : (posturaAna, posturaBeto) ;
   operation : liftStochasticForward (adjudica regla) ;
   outputs   : (ganaAna, pago) ;

|]

-- Una estrategia dice cuánto ofrecer para cada valor posible.
verdad, mitad :: Kleisli Stochastic Double Double
verdad = Kleisli (\v -> playDeterministically v)
mitad  = Kleisli (\v -> playDeterministically (v / 2))

revisa regla e = generateIsEq (evaluate (subasta regla) (e :- e :- Nil) void)

main :: IO ()
main = do
  putStrLn "Segundo precio, decir la verdad"
  revisa SegundoPrecio verdad
  putStrLn "Primer precio, decir la verdad"
  revisa PrimerPrecio verdad
  putStrLn "Primer precio, ofrecer la mitad"
  revisa PrimerPrecio mitad
