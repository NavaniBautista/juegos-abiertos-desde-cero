{-# LANGUAGE GADTs #-}
-- =====================================================================
--  Lentes.hs · «Juegos abiertos desde cero» · NeoCats
--
--  El código de la presentación (versión cuadrada 1:1), tal cual y en el
--  orden en que aparece, más unas pruebas al final. Cada sección indica
--  la diapositiva de donde viene.
--
--  Basado en «Build Your Own Open Games Engine Bootcamp — Part I: Lenses»,
--  de Daniele Palombi (CyberCat Institute, 2024).
--
--  Cómo correrlo:
--    * Con GHC instalado:  runghc Lentes.hs
--    * En el navegador:    pega todo el archivo en https://play.haskell.org
--                          y presiona Run.
--  La salida esperada está al final del archivo.
-- =====================================================================

-- ===== Diapositiva 17 · El lente parametrizado en Haskell =====
-- Lente parametrizado de (x, s) a (y, r)
-- con parámetros (p, q)
data ParaLens p q x s y r where
  MkLens :: (p -> x -> y)            -- get
         -> (p -> x -> r -> (s, q))  -- put
         -> ParaLens p q x s y r

-- ===== Diapositiva 19 · Lentes no parametrizados en Haskell =====
-- parámetros (1, 1)
type Lens = ParaLens () ()

nonPara :: (x -> y) -> (x -> r -> s)
        -> Lens x s y r
nonPara get put =
  MkLens (\_ x -> get x)
         (\_ x r -> (put x r, ()))

-- ===== Diapositiva 25 · En Haskell: >>>> =====
infixr 4 >>>>
(>>>>) :: ParaLens p  q  x s y r            -- A
       -> ParaLens p' q' y r z t            -- B
       -> ParaLens (p, p') (q, q') x s z t  -- A ; B
(MkLens get put) >>>> (MkLens get' put') =
  MkLens
    (\(p, p') x -> get' p' (get p x))
    (\(p, p') x t ->
       let (r, q') = put' p' (get p x) t  -- 1 y 2
           (s, q)  = put  p  x r          -- 3
       in  (s, (q, q')))

-- ===== Diapositiva 28 · En Haskell: #### =====
infixr 4 ####
(####) :: ParaLens p  q  x  s  y  r
       -> ParaLens p' q' x' s' y' r'
       -> ParaLens (p, p') (q, q')
                   (x, x') (s, s') (y, y') (r, r')
(MkLens get put) #### (MkLens get' put') =
  MkLens
    (\(p, p') (x, x') -> (get p x, get' p' x'))
    (\(p, p') (x, x') (r, r') ->
       let (s,  q)  = put  p  x  r
           (s', q') = put' p' x' r'
       in  ((s, s'), (q, q')))

-- ===== Diapositiva 29 · Lentes desde funciones =====
funToCostate :: (x -> s) -> Lens x s () ()
funToCostate f = nonPara (const ()) (\x _ -> f x)

costateToFun :: Lens x s () () -> (x -> s)
costateToFun (MkLens _ put) x = fst (put () x ())

-- ===== Diapositiva 30 · Funciones entre parámetros =====
funToParaState :: (p -> q) -> ParaLens p q () () () ()
funToParaState f =
  MkLens (\_ _ -> ()) (\p _ _ -> ((), f p))

paraStateToFun :: ParaLens p q () () () ()
               -> (p -> q)
paraStateToFun (MkLens _ put) p = snd (put p () ())

-- ===== Diapositiva 31 · Lentes desde escalares =====
scalarToState :: y -> Lens () () y r
scalarToState y = nonPara (const y) const

stateToScalar :: Lens () () y r -> y
stateToScalar (MkLens get _) = get () ()

-- ===== Diapositiva 32 · El lente identidad =====
idLens :: Lens x s x s
idLens = nonPara id (\_ s -> s)

-- ===== Diapositiva 33 · Esquinas =====
corner :: ParaLens y r () () y r
corner = MkLens const (\_ _ r -> ((), r))

-- ===== Diapositiva 36 · El dilema en Haskell =====
data Accion = Callar | Confesar deriving Show

pagos :: (Accion, Accion) -> (Double, Double)
pagos (Callar,   Callar  ) = (-1, -1)
pagos (Callar,   Confesar) = (-3,  0)
pagos (Confesar, Callar  ) = ( 0, -3)
pagos (Confesar, Confesar) = (-2, -2)

dilema :: ParaLens ((Accion, Accion), ())
                   ((Double, Double), ())
                   ((), ()) ((), ()) () ()
dilema = (corner #### corner)
         >>>> funToCostate pagos

-- ===== Diapositiva 37 · Corriendo el código =====
-- corre el paso hacia atrás
-- y lee los coparámetros
jugar :: (Accion, Accion) -> (Double, Double)
jugar a = case dilema of
  MkLens _ put ->
    fst (snd (put (a, ()) ((), ()) ()))

-- =====================================================================
--  PRUEBAS (no están en las diapositivas)
-- =====================================================================
getL :: ParaLens p q x s y r -> p -> x -> y
getL (MkLens g _) = g

putL :: ParaLens p q x s y r -> p -> x -> r -> (s, q)
putL (MkLens _ u) = u

-- un lente de prueba A : (Int, Int) -> (Int, Int) con parámetros (Int, Int)
lenteA :: ParaLens Int Int Int Int Int Int
lenteA = MkLens (\p x -> p + x) (\p x r -> (x * r, p * r))

-- otro, para probar que >>>> recalcula get y que put' va primero
lenteB :: ParaLens Int Int Int Int Int Int
lenteB = MkLens (\p y -> 10 * p + y) (\p y t -> (y + t, p - t))

main :: IO ()
main = do
  putStrLn "== Diapositiva 37: jugar"
  mapM_ (\a -> putStrLn (show a ++ " -> " ++ show (jugar a)))
    [(Callar, Callar), (Callar, Confesar), (Confesar, Callar), (Confesar, Confesar)]

  putStrLn "== Diapositiva 23: formulas de A ; B contra la definicion"
  let ab = lenteA >>>> lenteB
      casos = [(1, 2, 3, 4), (5, -1, 2, 0), (0, 7, -4, 3)] :: [(Int, Int, Int, Int)]
  print [ getL ab (p, p') x == getL lenteB p' (getL lenteA p x)
          && putL ab (p, p') x t
             == (let y = getL lenteA p x
                     (r, q') = putL lenteB p' y t
                     (s, q) = putL lenteA p x r
                 in (s, (q, q')))
        | (p, p', x, t) <- casos ]

  putStrLn "== Diapositiva 32: id ; A y A ; id hacen lo mismo que A"
  print [ getL (idLens >>>> lenteA) ((), p) x == getL lenteA p x
          && getL (lenteA >>>> idLens) (p, ()) x == getL lenteA p x
          && putL (idLens >>>> lenteA) ((), p) x r
             == (fst (putL lenteA p x r), ((), snd (putL lenteA p x r)))
          && putL (lenteA >>>> idLens) (p, ()) x r
             == (fst (putL lenteA p x r), (snd (putL lenteA p x r), ()))
        | (p, x, r, _) <- casos ]

  putStrLn "== Diapositiva 28: #### por componentes"
  print [ getL (lenteA #### lenteB) (p, p') (x, x) == (getL lenteA p x, getL lenteB p' x)
        | (p, p', x, _) <- casos ]

  putStrLn "== Diapositivas 29-31: ida y vuelta"
  print (costateToFun (funToCostate (* 10)) (3 :: Int))
  print (paraStateToFun (funToParaState (+ 1)) (4 :: Int))
  print (stateToScalar (scalarToState 'y' :: Lens () () Char Int))

  putStrLn "== Diapositiva 33: esquina, get(y,*) = y y put(y,*,r) = (*,r)"
  print (getL corner 'y' (), putL (corner :: ParaLens Char Int () () Char Int) 'y' () 7)

  putStrLn "== Diapositiva 38: equilibrios de Nash puros"
  let acciones = [Callar, Confesar]
      nash = [ (a1, a2) | a1 <- acciones, a2 <- acciones
             , all (\d -> fst (jugar (d, a2)) <= fst (jugar (a1, a2))) acciones
             , all (\d -> snd (jugar (a1, d)) <= snd (jugar (a1, a2))) acciones ]
  print nash

{- Salida esperada:

== Diapositiva 37: jugar
(Callar,Callar) -> (-1.0,-1.0)
(Callar,Confesar) -> (-3.0,0.0)
(Confesar,Callar) -> (0.0,-3.0)
(Confesar,Confesar) -> (-2.0,-2.0)
== Diapositiva 23: formulas de A ; B contra la definicion
[True,True,True]
== Diapositiva 32: id ; A y A ; id hacen lo mismo que A
[True,True,True]
== Diapositiva 28: #### por componentes
[True,True,True]
== Diapositivas 29-31: ida y vuelta
30
5
'y'
== Diapositiva 33: esquina, get(y,*) = y y put(y,*,r) = (*,r)
('y',((),7))
== Diapositiva 38: equilibrios de Nash puros
[(Confesar,Confesar)]
-}
