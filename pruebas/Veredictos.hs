-- | Corre cada modelo con el motor de este repositorio y lo compara con lo que dijo Open Game Engine,
-- anotado en pruebas/veredictos.txt. Deben coincidir el veredicto, quién querría cambiar, qué observó,
-- cuánto gana y cuánto ganaría.
module Main (main) where

import Control.Monad (unless)
import Data.Char (isSpace)
import Data.List (isPrefixOf, sort, stripPrefix)
import System.Exit (exitFailure)
import System.IO
import System.Process (CreateProcess (..), StdStream (..), proc, waitForProcess, withCreateProcess)

data Desvio = Desvio { quien, ve :: String, gana, ganaria :: Double } deriving (Eq, Ord, Show)

type Veredicto = [Desvio]                 -- vacío quiere decir que es un equilibrio

main :: IO ()
main = do
  mapM_ (`hSetEncoding` utf8) [stdout, stderr]
  anotado <- leeAnotado <$> readFile8 "pruebas/veredictos.txt"
  resultados <- mapM compara anotado
  let malos = [ m | (m, False) <- zip (map fst anotado) resultados ]
  putStrLn (show (length anotado) ++ " modelos y " ++ show (sum (map (length . snd) anotado)) ++ " preguntas.")
  unless (null malos) (putStrLn ("No coinciden: " ++ unwords malos) >> exitFailure)
  putStrLn "Todos dicen lo mismo que el motor original."

compara :: (String, [Veredicto]) -> IO Bool
compara (modelo, original) = do
  aqui <- leeSalida <$> corre modelo
  let bien = length aqui == length original && and (zipWith iguales aqui original)
  unless bien $ do
    putStrLn (modelo ++ " no coincide.")
    putStrLn ("  original: " ++ show original)
    putStrLn ("  aquí:     " ++ show aqui)
  pure bien

-- Este motor redondea a tres decimales al escribir.
iguales :: Veredicto -> Veredicto -> Bool
iguales a b = length a == length b && and (zipWith parecido (sort a) (sort b))
  where parecido x y = quien x == quien y && ve x == ve y && cerca (gana x) (gana y) && cerca (ganaria x) (ganaria y)
        cerca p q = abs (p - q) < 0.0006

corre :: FilePath -> IO String
corre programa = withCreateProcess (proc programa []) { std_out = CreatePipe } $ \_ sale _ proceso -> case sale of
  Nothing -> pure ""
  Just h  -> do
    hSetEncoding h utf8
    t <- hGetContents h
    _ <- length t `seq` waitForProcess proceso
    pure t

readFile8 :: FilePath -> IO String
readFile8 f = do
  h <- openFile f ReadMode
  hSetEncoding h utf8
  hGetContents h

-- ---------- Lo anotado ----------

leeAnotado :: String -> [(String, [Veredicto])]
leeAnotado = go . filter (not . ("#" `isPrefixOf`)) . lines
  where
    go ("" : r) = go r
    go (m : r)  = let (suyo, resto) = break null r in (m, veredictos suyo) : go resto
    go []       = []
    veredictos ("equilibrio" : r) = [] : veredictos r
    veredictos ("no" : r)         = let (ds, resto) = span ("  " `isPrefixOf`) r in map desvio ds : veredictos resto
    veredictos _                  = []
    desvio l = case map recorta (parte '|' l) of
      [q, v, g, m] -> Desvio q v (read g) (read m)
      _            -> error ("No entiendo el renglón «" ++ l ++ "»")

-- ---------- Lo que escribe generateIsEq ----------

leeSalida :: String -> [Veredicto]
leeSalida = go . lines
  where
    go ("Es un equilibrio." : r)    = [] : go r
    go ("No es un equilibrio." : r) = let (ds, resto) = span ("  " `isPrefixOf`) r in map desvio ds : go resto
    go (_ : r)                      = go r
    go []                           = []
    -- «Ana, que ve 60.0, juega 30.0 y gana 10. Con 40.0 ganaría 12.»
    desvio l =
      let t              = recorta l
          (q, v, resto)  = case corta ", que ve " t of
            Just (a, b) | Just (c, d) <- corta ", juega " b -> (a, c, d)
            _           | Just (a, d) <- corta " juega " t  -> (a, "", d)
            _           -> error ("No entiendo «" ++ t ++ "»")
          (_, r1)        = seguro (corta " y gana " resto)
          (g, r2)        = seguro (corta ". Con " r1)
          (_, m)         = seguro (corta " ganaría " r2)
      in Desvio q v (read g) (read (reverse (drop 1 (reverse m))))
      where seguro = maybe (error ("No entiendo «" ++ l ++ "»")) id

corta :: String -> String -> Maybe (String, String)
corta aguja = go ""
  where go ac t | Just r <- stripPrefix aguja t = Just (reverse ac, r)
        go ac (c : t) = go (c : ac) t
        go _  []      = Nothing

parte :: Char -> String -> [String]
parte c t = case break (== c) t of
  (a, _ : r) -> a : parte c r
  (a, [])    -> [a]

recorta :: String -> String
recorta = dropWhile isSpace . reverse . dropWhile isSpace . reverse
