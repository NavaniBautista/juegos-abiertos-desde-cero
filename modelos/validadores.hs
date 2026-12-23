{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Una cadena de bloques en la que se cobra por votar con la mayoría, y un bloque que llega tarde.
module Main where

import OpenGames
import OpenGames.Preprocessor

type Bloque = Int
type Arbol  = [(Bloque, Bloque)]          -- (bloque, su padre)

data Propuesta = Espera | Agrega Bloque deriving (Eq, Ord, Show)

-- Los tres primeros bloques ya tienen los votos de la ronda anterior.
cadena :: Arbol
cadena = [(1, 0), (2, 1), (3, 2)]

-- El bloque 4 es el de esta ronda. El 5 es el tardío: también cuelga del 3.
arbol :: Bool -> Propuesta -> Arbol
arbol tardio p = cadena ++ nuevo p ++ [ (5, 3) | tardio ]
  where nuevo Espera     = []
        nuevo (Agrega b) = [(4, b)]

-- De un bloque hasta la raíz.
camino :: Arbol -> Bloque -> [Bloque]
camino a b = maybe [] (\padre -> b : camino a padre) (lookup b a)

-- La punta de la cadena es la hoja con más votos en su camino.
puntas :: Arbol -> [Bloque] -> [Bloque]
puntas a votos = [ h | h <- hojas, peso h == maximum (map peso hojas) ]
  where hojas  = [ b | (b, _) <- a, b `notElem` map snd a ]
        peso h = sum [ if b <= 3 then 2 else length (filter (== b) votos) | b <- camino a h ]

-- Cobra 2 quien votó por un bloque que quedó en la cadena.
premioVoto :: Bool -> Propuesta -> [Bloque] -> Bloque -> Double
premioVoto tardio p votos mio
  | all (\h -> mio `elem` camino (arbol tardio p) h) (puntas (arbol tardio p) votos) = 2
  | otherwise = 0

premioBloque :: Bool -> Propuesta -> [Bloque] -> Double
premioBloque tardio p votos = if p == Espera then 0 else premioVoto tardio p votos 4

ronda tardio = [opengame|

   operation : dependentDecision "Proponente" (const [Espera, Agrega 1, Agrega 2, Agrega 3]) ;
   outputs   : p ;
   returns   : premioBloque tardio p [v1, v2] ;

   inputs    : map fst (arbol tardio p) ;
   operation : dependentDecision "Validador 1" (\bloques -> bloques) ;
   outputs   : v1 ;
   returns   : premioVoto tardio p [v1, v2] v1 ;

   inputs    : map fst (arbol tardio p) ;
   operation : dependentDecision "Validador 2" (\bloques -> bloques) ;
   outputs   : v2 ;
   returns   : premioVoto tardio p [v1, v2] v2 ;

|]

-- Votar por un bloque si está, y si no por el último que haya.
votaPor :: Bloque -> Kleisli Stochastic [Bloque] Bloque
votaPor b = Kleisli (\bloques -> playDeterministically (if b `elem` bloques then b else maximum bloques))

revisa :: Bool -> Bloque -> Bloque -> IO ()
revisa tardio b1 b2 = generateIsEq (evaluate (ronda tardio)
  (pureAction (Agrega 3) :- votaPor b1 :- votaPor b2 :- Nil) void)

main :: IO ()
main = do
  putStrLn "Sin bloque tardío, los dos votan por el nuevo"
  revisa False 4 4
  putStrLn "Con bloque tardío, los dos votan por el nuevo"
  revisa True 4 4
  putStrLn "Con bloque tardío, los dos votan por el tardío"
  revisa True 5 5
  putStrLn "Con bloque tardío, cada quien por el suyo"
  revisa True 4 5
