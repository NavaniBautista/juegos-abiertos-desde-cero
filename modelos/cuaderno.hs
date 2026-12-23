{-# LANGUAGE DataKinds, QuasiQuotes, TemplateHaskell #-}
-- Pregunta: ¿por qué en algunos grupos casi nadie llega a tiempo?
module Main where

import OpenGames
import OpenGames.Preprocessor

-- 1. Quién decide, y qué puede hacer.
data Llegada = Puntual | Tarde deriving (Eq, Ord, Show)

-- 2. Qué gana con cada combinación. Todo en la misma unidad, aquí minutos.
minutos :: Llegada -> Llegada -> Double
minutos Puntual Puntual = 0
minutos Puntual Tarde   = -20             -- llegó y tuvo que esperar
minutos Tarde   Puntual = -10             -- aprovechó su tiempo, pero quedó mal
minutos Tarde   Tarde   = -5              -- nadie esperó mucho

-- 3. En qué orden deciden, y qué sabe cada quien al decidir.
cita = [opengame|

   operation : dependentDecision "Ana" (const [Puntual, Tarde]) ;
   outputs   : a ;
   returns   : minutos a b ;

   operation : dependentDecision "Beto" (const [Puntual, Tarde]) ;
   outputs   : b ;
   returns   : minutos b a ;

|]

-- 4. Las estrategias que quieres revisar.
revisa :: Llegada -> Llegada -> IO ()
revisa a b = generateIsEq (evaluate cita (pureAction a :- pureAction b :- Nil) void)

main :: IO ()
main = do
  putStrLn "Las dos personas llegan a tiempo"
  revisa Puntual Puntual
  putStrLn "Las dos llegan tarde"
  revisa Tarde Tarde
  -- 5. Una prueba que debe fallar. Si no falla, algo está mal escrito.
  putStrLn "Solo una llega a tiempo"
  revisa Puntual Tarde
