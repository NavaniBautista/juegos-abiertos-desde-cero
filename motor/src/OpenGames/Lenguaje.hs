-- | El lenguaje @[opengame| … |]@ de Open Game Engine, traducido a Haskell común.
--
-- Cada renglón del lenguaje es una caja con cables que llevan nombre:
--
-- > inputs    : x ;
-- > feedback  : s ;
-- > operation : g ;
-- > outputs   : y ;
-- > returns   : r ;
--
-- y se vuelve @line (\\conocido -> x) (g) (\\todo -> r)@. «Conocido» son las variables que ya
-- salieron. «Todo» incluye también las que salen después, porque los pagos se calculan cuando la
-- partida ya terminó.
--
-- El motor original hace lo mismo con Template Haskell y @haskell-src-meta@. Aquí es un traductor de
-- texto sin dependencias. La página usa la misma traducción, escrita en JavaScript, y una prueba
-- comprueba que las dos coinciden letra por letra.
module OpenGames.Lenguaje (Falla (..), expandir) where

import Data.Char (isAlpha, isAlphaNum, isAscii, isSpace)
import Data.List (dropWhileEnd, findIndex, intercalate, isPrefixOf)
import Data.Maybe (fromMaybe, isJust, isNothing, listToMaybe)

-- | Un error del lenguaje, con el renglón donde se escribió.
data Falla = Falla { renglon :: Int, mensaje :: String } deriving (Eq, Show)

data Campo = Campo { nombre :: String, contenido :: String, donde :: Int }

type Renglon = [Campo]

-- El borde izquierdo, los renglones de adentro y el borde derecho.
data Bloque = Bloque Renglon [Renglon] Renglon

-- | Traduce todos los bloques de un programa. El número de renglones no cambia, así que los errores
-- de GHC señalan el lugar correcto. Los módulos sueltos del motor original no hacen falta:
-- "OpenGames" ya trae todas las piezas.
expandir :: String -> Either Falla String
expandir programa = go 1 0 (sinExtras programa)
  where
    go fila columna t = case buscar "[opengame|" t of
      Nothing -> Right t
      Just (antes, resto) -> do
        let fila'    = fila + saltos antes
            columna' = if saltos antes > 0 then length (ultima antes) else columna + length antes
        case buscar "|]" resto of
          Nothing -> Left (Falla fila' "El bloque [opengame| no se cierra con |].")
          Just (cuerpo, despues) -> do
            bloque <- leer fila' cuerpo
            let sangria      = columna' + 2
                (texto, fin) = escribir fila' sangria bloque
                faltan       = fila' + saltos cuerpo - fin
                relleno      = concat (replicate faltan ('\n' : replicate sangria ' '))
                salida       = texto ++ relleno
            siguiente <- go (fila' + saltos cuerpo) (length (ultima cuerpo) + 2) despues
            Right (antes ++ salida ++ siguiente)

sinExtras :: String -> String
sinExtras = unir . map quitar . lineas
  where
    quitar l
      | "{-# LANGUAGE " `isPrefixOf` l, any (`elem` palabras l) ["QuasiQuotes", "TemplateHaskell", "DataKinds"] = ""
      | "import OpenGames." `isPrefixOf` l = ""
      | otherwise = l
    palabras = words . map (\c -> if esLetra c then c else ' ')

-- ---------- Lectura ----------

campos :: [String]
campos = ["inputs", "feedback", "operation", "outputs", "returns", "label"]

leer :: Int -> String -> Either Falla Bloque
leer fila0 cuerpo = do
  let texto = limpiar cuerpo
      fila i = fila0 + saltos (take i texto)
      zonas  = separadores texto
      parteDe = leerCampos fila
      lado a b z = do
        cs <- parteDe z
        case filter ((`notElem` [a, b]) . nombre) cs of
          c : _ -> Left (Falla (donde c) ("En ese borde solo van «" ++ a ++ "» y «" ++ b ++ "»."))
          []    -> Right cs
  (iz, medio, der) <- case zonas of
    [m]       -> (,,) [] <$> parteDe m <*> pure []
    [a, b]    -> do
      primera <- parteDe a
      if any ((== "operation") . nombre) primera
        then (,,) [] primera <$> lado "outputs" "returns" b
        else (,,) <$> lado "inputs" "feedback" a <*> parteDe b <*> pure []
    [a, b, c] -> (,,) <$> lado "inputs" "feedback" a <*> parteDe b <*> lado "outputs" "returns" c
    _         -> Left (Falla (fila (fst (zonas !! 3)))
                   ("Un bloque lleva a lo más dos separadores :---:. Aquí hay " ++ show (length zonas - 1) ++ "."))
  let rs = agrupar (filter ((/= "label") . nombre) medio)
  case filter (isNothing . campo "operation") rs of
    r : _ -> Left (Falla (maybe fila0 donde (listToMaybe r)) "A este renglón le falta «operation».")
    []    -> Right ()
  if null rs then Left (Falla fila0 "El bloque está vacío. Necesita al menos una «operation».") else Right ()
  Right (Bloque iz rs der)

-- Un campo que no avanza en el orden inputs, feedback, operation, outputs, returns abre otro renglón.
agrupar :: [Campo] -> [Renglon]
agrupar = foldl mete []
  where
    orden c = fromMaybe (-1) (findIndex (== nombre c) campos)
    mete [] c = [[c]]
    mete rs c
      | orden c <= orden (last (last rs)) = rs ++ [[c]]
      | otherwise                         = init rs ++ [last rs ++ [c]]

leerCampos :: (Int -> Int) -> (Int, String) -> Either Falla [Campo]
leerCampos fila (desde, zona) = concat <$> mapM uno (partir ';' zona)
  where
    uno (i, crudo)
      | all isSpace crudo = Right []
      | otherwise =
          let blancos  = length (takeWhile isSpace crudo)
              lugar    = desde + i + blancos
              limpio   = drop blancos crudo
              (n, r)   = span esLetra limpio
              r'       = dropWhile isSpace r
              esCampo  = not (null n) && inicia n && take 1 r' == ":" && take 1 (drop 1 r') `notElem` [":", "="]
              resto    = drop 1 r'
              usado    = length limpio - length resto
          in case () of
              _ | esCampo && n `notElem` campos ->
                    Left (Falla (fila lugar) ("«" ++ n ++ "» no es un campo. Los campos son inputs, feedback, operation, outputs y returns."))
                | not esCampo && isJust (buscar "--" crudo) ->
                    Left (Falla (fila lugar) "Aquí adentro los comentarios empiezan con //.")
                | not esCampo ->
                    Left (Falla (fila lugar) ("No entiendo «" ++ take 40 (head (lineas (recortar crudo))) ++ "». Revisa si falta un punto y coma antes."))
                | any empiezaCampo (lineas resto) ->
                    Left (Falla (fila lugar) ("Falta un punto y coma al final de «" ++ n ++ "»."))
                | otherwise ->
                    Right [Campo n (dropWhileEnd isSpace resto) (fila (lugar + usado))]
    inicia n = isAlpha (head n) || head n == '_'
    -- Un campo que se tragó al siguiente delata un punto y coma faltante.
    empiezaCampo l =
      let (n, r) = span esLetra (dropWhile isSpace l)
          r'     = dropWhile isSpace r
      in n `elem` campos && take 1 r' == ":" && take 1 (drop 1 r') /= ":"

-- Quita comentarios // y {- -} sin mover nada de lugar.
limpiar :: String -> String
limpiar = codigo
  where
    codigo ('"' : t)       = '"' : cadena t
    codigo ('/' : '/' : t) = let (c, r) = break (== '\n') t in "  " ++ map (const ' ') c ++ codigo r
    codigo ('{' : '-' : t) = "  " ++ comentario (1 :: Int) t
    codigo (c : t)         = c : codigo t
    codigo []              = []
    cadena ('\\' : c : t)  = '\\' : c : cadena t
    cadena ('"' : t)       = '"' : codigo t
    cadena (c : t)         = c : cadena t
    cadena []              = []
    comentario 0 t               = codigo t
    comentario n ('{' : '-' : t) = "  " ++ comentario (n + 1) t
    comentario n ('-' : '}' : t) = "  " ++ comentario (n - 1) t
    comentario n (c : t)         = (if c == '\n' then '\n' else ' ') : comentario n t
    comentario _ []              = []

-- Los separadores :---: dividen los bordes del interior.
separadores :: String -> [(Int, String)]
separadores = go 0 0 ""
  where
    go ini i acumulado t@(c : r)
      | ':' : u <- t, (g, ':' : v) <- span (== '-') u, not (null g) =
          let salto = length g + 2 in (ini, reverse acumulado) : go (i + salto) (i + salto) "" v
      | otherwise = go ini (i + 1) (c : acumulado) r
    go ini _ acumulado [] = [(ini, reverse acumulado)]

-- Parte por un separador que no esté dentro de paréntesis, corchetes, llaves o comillas.
partir :: Char -> String -> [(Int, String)]
partir sep = go 0 0 (0 :: Int) ""
  where
    go ini i n ac (c : t)
      | c == '"'            = let (d, r) = finCadena t in go ini (i + 1 + length d) n (reverse d ++ c : ac) r
      | c `elem` "([{"      = go ini (i + 1) (n + 1) (c : ac) t
      | c `elem` ")]}"      = go ini (i + 1) (n - 1) (c : ac) t
      | c == sep && n == 0  = (ini, reverse ac) : go (i + 1) (i + 1) 0 "" t
      | otherwise           = go ini (i + 1) n (c : ac) t
    go ini _ _ ac [] = [(ini, reverse ac)]
    finCadena ('\\' : c : t) = let (d, r) = finCadena t in ('\\' : c : d, r)
    finCadena ('"' : t)      = ("\"", t)
    finCadena (c : t)        = let (d, r) = finCadena t in (c : d, r)
    finCadena []             = ([], [])

-- ---------- Escritura ----------

escribir :: Int -> Int -> Bloque -> (String, Int)
escribir fila0 sangria (Bloque iz rs der) = foldl (\e f -> f e) ("(", fila0) pasos
  where
    conocido = scanl (\c r -> par c (variables "outputs" r)) (variables "inputs" iz) rs
    todo     = scanr (\r c -> par c (variables "feedback" r)) (par (last conocido) (variables "returns" der)) rs
    par a b  = "(" ++ a ++ ", " ++ b ++ ")"
    fijo i t = \e -> pon t i e
    aqui t   = \e@(_, f) -> pon t f e
    pasos =
      [ fijo (filaDe "feedback" iz fila0) ("opens (\\" ++ head todo ++ " -> " ++ bruto "feedback" iz ++ ")") ]
      ++ concat (zipWith3 renglonito rs conocido (drop 1 todo))
      ++ [ \e@(_, f) -> pon (" >>> closes (\\" ++ last conocido ++ " -> " ++ bruto "outputs" der ++ "))")
                            (maybe f donde (campo "outputs" der)) e ]
    renglonito r antes despues =
      let op = maybe fila0 donde (campo "operation" r)
      in [ fijo (maybe op donde (campo "inputs" r)) (" >>> line (\\" ++ antes ++ " -> ")
         , \e@(_, f) -> pon (bruto "inputs" r ++ ")") (maybe f donde (campo "inputs" r)) e
         , fijo op " ("
         , fijo op (bruto "operation" r ++ ")")
         , \e@(_, f) -> pon (" (\\" ++ despues ++ " -> ") (filaDe "returns" r f) e
         , aqui (bruto "returns" r ++ ")") ]
    filaDe n r otra = case campo n r of
      Just c | not (all isSpace (contenido c)) -> donde c
      _                                        -> otra
    -- Agrega texto en el renglón que le toca. Nunca retrocede.
    pon t f (s, actual) =
      let bajar = max 0 (f - actual)
          blanco = replicate sangria ' '
          texto  = intercalate ('\n' : blanco) (zipWith ($) (id : repeat recortar) (lineas t))
      in (s ++ concat (replicate bajar ('\n' : blanco)) ++ texto, actual + bajar + saltos t)

campo :: String -> Renglon -> Maybe Campo
campo n = listToMaybe . reverse . filter ((== n) . nombre)

variables, bruto :: String -> Renglon -> String
variables n r = tupla (maybe [] (lista . juntar . contenido) (campo n r))
bruto n r = case campo n r of
  Just c | t <- recortar (contenido c), not (null t) -> if length (lista t) > 1 then "(" ++ t ++ ")" else t
  _      -> "()"

tupla :: [String] -> String
tupla [x] = x
tupla xs  = "(" ++ intercalate ", " xs ++ ")"

lista :: String -> [String]
lista t = case map (recortar . snd) (partir ',' t) of
  [""] -> []
  xs   -> xs

-- Un campo de varios renglones, en uno.
juntar :: String -> String
juntar t = case lineas t of
  [l]    -> l
  l : ls -> intercalate " " (dropWhileEnd isSpace l : filter (not . null) (map recortar (init ls)) ++ [dropWhile isSpace (last ls)])
  []     -> ""

-- ---------- Texto ----------

recortar :: String -> String
recortar = dropWhile isSpace . dropWhileEnd isSpace

esLetra :: Char -> Bool
esLetra c = isAscii c && isAlphaNum c || c == '_'

saltos :: String -> Int
saltos = length . filter (== '\n')

ultima :: String -> String
ultima = reverse . takeWhile (/= '\n') . reverse

-- Como «lines», pero sin perder el último salto.
lineas :: String -> [String]
lineas t = case break (== '\n') t of
  (l, _ : r) -> l : lineas r
  (l, [])    -> [l]

unir :: [String] -> String
unir = intercalate "\n"

buscar :: String -> String -> Maybe (String, String)
buscar aguja = go ""
  where
    go ac t | aguja `isPrefixOf` t = Just (reverse ac, drop (length aguja) t)
    go ac (c : t) = go (c : ac) t
    go _  []      = Nothing
