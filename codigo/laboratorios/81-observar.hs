import Arena
import Juegos

data Comida = Tacos | Pizza deriving (Show, Eq)

cena :: (Comida, Comida) -> (Int, Int)
cena (Tacos, Tacos) = (2, 1)
cena (Pizza, Pizza) = (1, 2)
cena _              = (0, 0)

-- Un plan es una función: qué hacer con cada cosa que se pueda ver.
planes :: [(String, Comida -> Comida)]
planes =
  [ ("siempre tacos", const Tacos)
  , ("imitar",        id)
  , ("lo contrario",  \c -> if c == Tacos then Pizza else Tacos)
  , ("siempre pizza", const Pizza) ]

jugar :: Comida -> (Comida -> Comida) -> (Int, Int)
jugar a plan = cena (a, plan a)

-- Nadie mejora si cambia solo.
nashDe :: [(Comida, String)]
nashDe =
  [ (a, n) | a <- [Tacos, Pizza], (n, f) <- planes
  , all (\d -> fst (jugar d f) <= fst (jugar a f)) [Tacos, Pizza]
  , all (\(_, g) -> snd (jugar a g) <= snd (jugar a f)) planes ]

main :: IO ()
main = mapM_ print nashDe
