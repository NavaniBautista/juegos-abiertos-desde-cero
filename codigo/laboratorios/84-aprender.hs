import Arena

type Capa = ParaLens Double Double Double Double Double Double

-- De ida predicen. De vuelta reparten la corrección.
lineal, sesgo :: Capa
lineal = MkLens (\w x -> w * x) (\w x r -> (w * r, x * r))
sesgo  = MkLens (\b x -> x + b) (\b x r -> (r, r))

modelo :: ParaLens (Double, Double) (Double, Double) Double Double Double Double
modelo = lineal >>>> sesgo

-- Un dato: predecir, ver el error y mover los dos pesos un poco.
ajusta :: (Double, Double) -> (Double, Double) -> (Double, Double)
ajusta (w, b) (x, y) = (w - 0.1 * dw, b - 0.1 * db)
  where error'         = getL modelo (w, b) x - y
        (_, (dw, db))  = putL modelo (w, b) x error'

datos :: [(Double, Double)]
datos = [ (x, 2 * x + 1) | x <- [-2 .. 2] ]

entrena :: Int -> (Double, Double)
entrena n = foldl ajusta (-1, 0) (concat (replicate n datos))

redondea :: Double -> Double
redondea v = fromIntegral (round (v * 100)) / 100

main :: IO ()
main = mapM_ muestra [0, 1, 5, 20]
  where muestra n = let (w, b) = entrena n in print (n, redondea w, redondea b)
