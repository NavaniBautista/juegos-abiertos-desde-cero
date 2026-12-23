-- Memorias de un solo uso: guardan dos secretos y solo entregan uno.
module Main where

import OpenGames

data Memoria = Nueva Int Int              -- los dos secretos, sin leer
             | Leida Bool Int             -- cuál se pidió y qué salió
             deriving (Eq, Show)

-- Al pedir uno, el otro se pierde para siempre.
lee :: Bool -> Memoria -> (Maybe Int, Memoria)
lee pide (Nueva cero uno)  = (Just s, Leida pide s) where s = if pide then uno else cero
lee pide m@(Leida b s)     = (if pide == b then Just s else Nothing, m)

type Billete = [Memoria]

bueno, copia :: Billete
bueno = [Nueva 11 12, Nueva 21 22, Nueva 31 32, Nueva 41 42]
copia = map (snd . lee True) bueno        -- quien copia tuvo que leer, y escogió siempre el segundo

-- Revisar es pedir, en cada memoria abierta, uno de los dos secretos al azar.
revisa :: Int -> Billete -> Stochastic Bool
revisa abiertas billete = fmap and (mapM pide (take abiertas billete))
  where pide m = do
          cual <- uniformDist [False, True]
          pure (fst (lee cual m) /= Nothing)

-- Probabilidad de que el billete pase la revisión.
pasa :: Int -> Billete -> Double
pasa k b = expected (fmap (\ok -> if ok then 1 else 0) (revisa k b))

main :: IO ()
main = do
  print [ pasa k bueno | k <- [0 .. 3] ]
  print [ pasa k copia | k <- [0 .. 3] ]
