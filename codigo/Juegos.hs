-- =====================================================================
--  Juegos.hs · Parte II de «Juegos abiertos desde cero» · NeoCats
--
--  Lo que le faltaba a la arena: reparametrizar, elegir y encontrar
--  equilibrios. Un juego abierto es una arena (un lente parametrizado)
--  junto con una función de selección por jugador.
-- =====================================================================
module Juegos where

import Arena

-- ---------------------------------------------------------------------
--  Reparametrizar: un lente encima de los cables P y Q
-- ---------------------------------------------------------------------

-- | «baja» traduce la estrategia nueva a la que la arena entiende y
--   «sube» traduce la recompensa de regreso.
reparam :: (p' -> p) -> (p' -> q -> q')
        -> ParaLens p q x s y r -> ParaLens p' q' x s y r
reparam baja sube (MkLens get put) =
  MkLens (\p' x -> get (baja p') x)
         (\p' x r -> let (s, q) = put (baja p') x r
                     in  (s, sube p' q))

-- | Qué recompensa produce cada estrategia cuando la arena se conecta
--   a un estado x por la izquierda y a un futuro k por la derecha.
recompensa :: ParaLens p q x s y r -> x -> (y -> r) -> p -> q
recompensa a x k p = snd (putL a p x (k (getL a p x)))

-- ---------------------------------------------------------------------
--  Funciones de selección
-- ---------------------------------------------------------------------

-- | Con k : p -> q a la vista, ¿el jugador se quedaría con p?
type Seleccion p q = (p -> q) -> p -> Bool

-- | Quiere lo más alto de la lista de estrategias.
argmax :: Ord q => [p] -> Seleccion p q
argmax ps k p = all (\d -> k d <= k p) ps

-- | Se conforma con llegar a un umbral.
suficiente :: Ord q => q -> Seleccion p q
suficiente u k p = k p >= u

-- | Producto de Nash: cada quien revisa solo su propia desviación.
nash :: Seleccion p q -> Seleccion p' q' -> Seleccion (p, p') (q, q')
nash e e' k (p, p') = e  (\d -> fst (k (d, p'))) p
                   && e' (\d -> snd (k (p, d))) p'

-- ---------------------------------------------------------------------
--  Juegos abiertos
-- ---------------------------------------------------------------------

data Juego p q x s y r = Juego
  { arena       :: ParaLens p q x s y r  -- dónde se juega
  , estrategias :: [p]                   -- qué se puede elegir
  , acepta      :: Seleccion p q         -- cómo se elige
  }

infixr 4 `enSerie`, `enParalelo`

enSerie :: Juego p q x s y r -> Juego p' q' y r z t
        -> Juego (p, p') (q, q') x s z t
enSerie g h = Juego
  { arena       = arena g >>>> arena h
  , estrategias = [ (p, p') | p <- estrategias g, p' <- estrategias h ]
  , acepta      = nash (acepta g) (acepta h)
  }

enParalelo :: Juego p q x s y r -> Juego p' q' x' s' y' r'
           -> Juego (p, p') (q, q') (x, x') (s, s') (y, y') (r, r')
enParalelo g h = Juego
  { arena       = arena g #### arena h
  , estrategias = [ (p, p') | p <- estrategias g, p' <- estrategias h ]
  , acepta      = nash (acepta g) (acepta h)
  }

-- | Una pieza del entorno: un lente en el que nadie decide.
entorno :: Lens x s y r -> Juego () () x s y r
entorno l = Juego l [()] (\_ _ -> True)

-- | Un jugador que elige de una lista y quiere el mayor pago.
jugador :: Ord r => [a] -> Juego a r () () a r
jugador as = Juego corner as (argmax as)

-- | Observa la jugada anterior, responde y deja pasar las dos. El primer
--   pago del par regresa a quien jugó antes; el segundo es suyo.
responde :: ParaLens (a -> b) q a s (a, b) (s, q)
responde = MkLens (\f a -> (a, f a)) (\_ _ (s, q) -> (s, q))

-- | Las estrategias aceptadas por todos, dado un estado y un futuro.
equilibrios :: Juego p q x s y r -> x -> (y -> r) -> [p]
equilibrios g x k = filter (acepta g (recompensa (arena g) x k)) (estrategias g)

-- | Para juegos cerrados: el futuro ya no responde nada.
equilibriosCerrado :: Juego p q ((), ()) s () () -> [p]
equilibriosCerrado g = equilibrios g ((), ()) (const ())
