{-# LANGUAGE GADTs #-}
-- =====================================================================
--  Arena.hs · Parte I de «Juegos abiertos desde cero» · NeoCats
--
--  La arena de un juego: lentes parametrizados y cómo se componen. Son
--  las definiciones de Lentes.hs (las diapositivas) en forma de módulo,
--  para escribir «import Arena» en los laboratorios del curso.
--
--  Los nombres de las variables de tipo son los colores de los cables:
--    p estrategias · q recompensas · x lo que se observa · y lo que se juega
--    r pagos que llegan · s pagos que se devuelven · z, t segunda frontera
-- =====================================================================
module Arena where

infixr 4 >>>>, ####

-- | Lente parametrizado de (x, s) a (y, r) con parámetros (p, q).
data ParaLens p q x s y r where
  MkLens :: (p -> x -> y)            -- get
         -> (p -> x -> r -> (s, q))  -- put
         -> ParaLens p q x s y r

-- | Abren un lente: getL corre hacia adelante y putL hacia atrás.
getL :: ParaLens p q x s y r -> p -> x -> y
getL (MkLens get _) = get

putL :: ParaLens p q x s y r -> p -> x -> r -> (s, q)
putL (MkLens _ put) = put

-- | Un lente donde nadie decide: parámetros (1, 1).
type Lens = ParaLens () ()

nonPara :: (x -> y) -> (x -> r -> s) -> Lens x s y r
nonPara get put =
  MkLens (\_ x -> get x)
         (\_ x r -> (put x r, ()))

-- | Composición en secuencia: primero A, luego B.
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

-- | Composición en paralelo: cada lente corre con su mitad.
(####) :: ParaLens p  q  x  s  y  r
       -> ParaLens p' q' x' s' y' r'
       -> ParaLens (p, p') (q, q') (x, x') (s, s') (y, y') (r, r')
(MkLens get put) #### (MkLens get' put') =
  MkLens
    (\(p, p') (x, x') -> (get p x, get' p' x'))
    (\(p, p') (x, x') (r, r') ->
       let (s,  q)  = put  p  x  r
           (s', q') = put' p' x' r'
       in  ((s, s'), (q, q')))

-- | Coestado: se traga x y responde f x hacia atrás.
funToCostate :: (x -> s) -> Lens x s () ()
funToCostate f = nonPara (const ()) (\x _ -> f x)

costateToFun :: Lens x s () () -> (x -> s)
costateToFun (MkLens _ put) x = fst (put () x ())

-- | Escalar: solo quedan los parámetros.
funToParaState :: (p -> q) -> ParaLens p q () () () ()
funToParaState f =
  MkLens (\_ _ -> ()) (\p _ _ -> ((), f p))

paraStateToFun :: ParaLens p q () () () () -> (p -> q)
paraStateToFun (MkLens _ put) p = snd (put p () ())

-- | Estado: emite y, borra el pago que regresa.
scalarToState :: y -> Lens () () y r
scalarToState y = nonPara (const y) const

stateToScalar :: Lens () () y r -> y
stateToScalar (MkLens get _) = get () ()

-- | Identidad: dos cables rectos.
idLens :: Lens x s x s
idLens = nonPara id (\_ s -> s)

-- | Esquina: el jugador que solo decide.
corner :: ParaLens y r () () y r
corner = MkLens const (\_ _ r -> ((), r))
