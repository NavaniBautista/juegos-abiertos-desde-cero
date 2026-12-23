-- | Preprocesador de GHC para los modelos.
--
-- > expandir modelo.hs                    escribe la traducción en la salida
-- > ghc -F -pgmF expandir modelo.hs       lo llama GHC, con tres argumentos
module Main (main) where

import OpenGames.Lenguaje (Falla (..), expandir)
import System.Environment (getArgs)
import System.Exit (exitFailure)
import System.IO

main :: IO ()
main = do
  mapM_ (`hSetEncoding` utf8) [stdout, stderr]
  argumentos <- getArgs
  case argumentos of
    [archivo]                 -> traducir archivo archivo >>= putStr
    [original, entra, salida] -> do
      t <- traducir original entra
      withFile salida WriteMode $ \h -> hSetEncoding h utf8 >> hPutStr h ("{-# LINE 1 " ++ show original ++ " #-}\n" ++ t)
    _ -> hPutStrLn stderr "Uso: expandir modelo.hs" >> exitFailure

-- Los errores salen con el formato de GHC, para que los editores los reconozcan.
traducir :: FilePath -> FilePath -> IO String
traducir original archivo = do
  h <- openFile archivo ReadMode
  hSetEncoding h utf8
  t <- hGetContents h
  case expandir t of
    Right r            -> pure r
    Left (Falla l dice) -> hPutStrLn stderr (original ++ ":" ++ show l ++ ":1: error: " ++ dice) >> exitFailure
