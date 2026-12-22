import Arena

-- Una ficha es un par: nombre y edad.
type Ficha = (String, Int)

-- El primer argumento de nonPara es get y el segundo, put.
edad :: Lens Ficha Ficha Int Int
edad = nonPara (\(n, e) -> e)
               (\(n, e) nueva -> (n, nueva))

main :: IO ()
main = do
  print (getL edad () ("Ana", 17))
  print (putL edad () ("Ana", 17) 18)
