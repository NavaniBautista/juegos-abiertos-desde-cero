sumar1 :: Int -> Int
sumar1 n = n + 1

-- length :: String -> Int   cuenta las letras de un texto

main :: IO ()
main = print (sumar1 (length "hola"))
