{-# LANGUAGE ExistentialQuantification #-}
{-# LANGUAGE FlexibleContexts #-}
{-# LANGUAGE FlexibleInstances #-}
{-# LANGUAGE FunctionalDependencies #-}
{-# LANGUAGE GADTs #-}
{-# LANGUAGE MultiParamTypeClasses #-}
{-# LANGUAGE TypeOperators #-}
{-# LANGUAGE UndecidableInstances #-}
-- =====================================================================
--  OpenGames.hs · Juegos abiertos bayesianos en un solo archivo
--
--  Implementación compacta e independiente de la interfaz de Open Game
--  Engine (Hedges, Videla, Zahn y colaboradores, CyberCat Institute). Usa
--  los mismos nombres, para que un modelo escrito aquí se pueda llevar al
--  motor original. No depende de ninguna biblioteca y corre igual en GHC
--  y en MicroHs, el compilador que lleva la página.
--
--  Teoría: Bolt, Hedges y Zahn, «Bayesian open games», arXiv:1910.03656.
-- =====================================================================
module OpenGames where

import Data.List (nub)

infixr 6 :-
infixr 5 +:+
infixr 1 >>>
infixr 3 &&&
infixr 2 +++

-- ---------------------------------------------------------------------
--  1. Probabilidad finita
-- ---------------------------------------------------------------------

-- | Una distribución: cada resultado con su probabilidad.
newtype Stochastic a = Stochastic { decons :: [(a, Double)] }

instance Functor Stochastic where
  fmap f (Stochastic xs) = Stochastic [ (f x, p) | (x, p) <- xs ]

instance Applicative Stochastic where
  pure x = Stochastic [(x, 1)]
  Stochastic fs <*> Stochastic xs = Stochastic [ (f x, p * q) | (f, p) <- fs, (x, q) <- xs ]

instance Monad Stochastic where
  Stochastic xs >>= f = Stochastic [ (y, p * q) | (x, p) <- xs, (y, q) <- decons (f x) ]

-- | De una lista de pesos. Se reparten para que sumen 1.
distFromList :: [(a, Double)] -> Stochastic a
distFromList xs
  | total > 0 = Stochastic [ (x, p / total) | (x, p) <- xs, p > 0 ]
  | otherwise = error "distFromList: los pesos deben sumar más que cero"
  where total = sum (map snd xs)

uniformDist :: [a] -> Stochastic a
uniformDist xs = distFromList [ (x, 1) | x <- xs ]

playDeterministically :: a -> Stochastic a
playDeterministically = pure

-- | Valor esperado.
expected :: Stochastic Double -> Double
expected (Stochastic xs) = sum [ x * p | (x, p) <- xs ]

-- | Junta los resultados repetidos.
simplify :: Eq a => Stochastic a -> Stochastic a
simplify (Stochastic xs) =
  Stochastic [ (x, sum [ p | (y, p) <- xs, y == x ]) | x <- nub (map fst xs) ]

-- | Una estrategia recibe lo observado y responde con una distribución.
newtype Kleisli m a b = Kleisli { runKleisli :: a -> m b }

pureAction :: b -> Kleisli Stochastic a b
pureAction y = Kleisli (\_ -> pure y)

-- ---------------------------------------------------------------------
--  2. Cuentas: lo que lleva ganado cada quien
-- ---------------------------------------------------------------------

type Agent  = String
type Payoff = Double
type Vector = [(Agent, Payoff)]

-- | Un cálculo que puede sortear y anotar pagos.
newtype Ledger a = Ledger { runLedger :: Vector -> Stochastic (a, Vector) }

instance Functor Ledger where
  fmap f (Ledger g) = Ledger (\v -> fmap (\(a, w) -> (f a, w)) (g v))

instance Applicative Ledger where
  pure a = Ledger (\v -> pure (a, v))
  Ledger f <*> Ledger g = Ledger (\v -> f v >>= \(h, w) -> fmap (\(a, z) -> (h a, z)) (g w))

instance Monad Ledger where
  Ledger g >>= f = Ledger (\v -> g v >>= \(a, w) -> runLedger (f a) w)

draw :: Stochastic a -> Ledger a
draw d = Ledger (\v -> fmap (\a -> (a, v)) d)

-- | Cambia la cuenta de un agente. Quien no aparece tiene cero.
adjust :: Agent -> (Payoff -> Payoff) -> Ledger ()
adjust name f = Ledger (\v -> pure ((), go v))
  where
    go [] = [(name, f 0)]
    go ((n, x) : r) | n == name = (n, f x) : r
                    | otherwise = (n, x) : go r

balance :: Agent -> Vector -> Payoff
balance name v = sum [ x | (n, x) <- v, n == name ]

-- ---------------------------------------------------------------------
--  3. Ópticas: lentes que recuerdan
-- ---------------------------------------------------------------------

-- | De ida entrega «a» y guarda «z». De vuelta usa lo guardado, así que
--   ninguna función se calcula dos veces.
data StochasticStatefulOptic s t a b =
  forall z. StochasticStatefulOptic (s -> Stochastic (z, a)) (z -> b -> Ledger t)

lens :: (s -> a) -> (s -> b -> t) -> StochasticStatefulOptic s t a b
lens v u = StochasticStatefulOptic (\s -> pure (s, v s)) (\s b -> pure (u s b))

-- | El contexto: una historia que llega y un futuro que contesta.
data StochasticStatefulContext s t a b =
  forall z. StochasticStatefulContext (Stochastic (z, s)) (z -> a -> Ledger b)

-- | El contexto de un juego sin cables sueltos.
void :: StochasticStatefulContext () () () ()
void = StochasticStatefulContext (pure ((), ())) (\_ _ -> pure ())

-- ---------------------------------------------------------------------
--  4. Listas de estrategias
-- ---------------------------------------------------------------------

data Nil = Nil
data a :- as = a :- as

-- | Pegar dos listas de estrategias y volver a separarlas.
class Append as bs cs | as bs -> cs, as cs -> bs where
  (+:+)    :: as -> bs -> cs
  unappend :: cs -> (as, bs)

instance Append Nil bs bs where
  _ +:+ bs    = bs
  unappend bs = (Nil, bs)

instance Append as bs cs => Append (a :- as) bs (a :- cs) where
  (a :- as) +:+ bs   = a :- (as +:+ bs)
  unappend (a :- cs) = case unappend cs of (as, bs) -> (a :- as, bs)

-- ---------------------------------------------------------------------
--  5. Juegos abiertos
-- ---------------------------------------------------------------------

-- | Lo que se sabe de una decisión después de revisarla.
data DiagnosticInfoBayesian = DiagnosticInfoBayesian
  { equilibrium   :: Bool
  , player        :: Agent
  , state         :: String               -- lo que observó
  , strategy      :: [(String, Double)]   -- lo que juega
  , payoff        :: Payoff               -- lo que espera ganar
  , optimalMove   :: String               -- lo mejor que podría hacer
  , optimalPayoff :: Payoff
  , options       :: [(String, Payoff)]   -- lo que daría cada acción
  }

-- | «play» arma la óptica de una estrategia. «evaluate» revisa la
--   estrategia dentro de un contexto, con una lista por decisión.
data OpenGame a x s y r = OpenGame
  { play     :: a -> StochasticStatefulOptic x s y r
  , evaluate :: a -> StochasticStatefulContext x s y r -> [[DiagnosticInfoBayesian]]
  }

-- | En secuencia. Cada parte se revisa con la otra puesta en su contexto.
(>>>) :: Append a b c => OpenGame a x s y r -> OpenGame b y r z q -> OpenGame c x s z q
g >>> h = OpenGame
  { play = \c -> case unappend c of
      (a, b) -> case (play g a, play h b) of
        (StochasticStatefulOptic v u, StochasticStatefulOptic v' u') ->
          StochasticStatefulOptic
            (\x -> v x >>= \(m, y) -> fmap (\(n, z) -> ((m, n), z)) (v' y))
            (\(m, n) q -> u' n q >>= u m)
  , evaluate = \c ctx -> case unappend c of
      (a, b) -> case (play g a, play h b, ctx) of
        (StochasticStatefulOptic v u, StochasticStatefulOptic v' u', StochasticStatefulContext p k) ->
          evaluate g a (StochasticStatefulContext p
            (\t y -> draw (v' y) >>= \(n, z) -> k t z >>= u' n))
          ++
          evaluate h b (StochasticStatefulContext
            (p >>= \(t, x) -> fmap (\(m, y) -> ((t, m), y)) (v x))
            (\(t, _) z -> k t z))
  }

-- | En paralelo.
(&&&) :: Append a b c => OpenGame a x s y r -> OpenGame b x' s' y' r' -> OpenGame c (x, x') (s, s') (y, y') (r, r')
g &&& h = OpenGame
  { play = \c -> case unappend c of
      (a, b) -> case (play g a, play h b) of
        (StochasticStatefulOptic v u, StochasticStatefulOptic v' u') ->
          StochasticStatefulOptic
            (\(x, x') -> v x >>= \(m, y) -> fmap (\(n, y') -> ((m, n), (y, y'))) (v' x'))
            (\(m, n) (r, r') -> u m r >>= \s -> fmap (\s' -> (s, s')) (u' n r'))
  , evaluate = \c ctx -> case unappend c of
      (a, b) -> case (play g a, play h b, ctx) of
        (StochasticStatefulOptic v _, StochasticStatefulOptic v' _, StochasticStatefulContext p k) ->
          evaluate g a (StochasticStatefulContext
            (fmap (\(t, (x, x')) -> ((t, x'), x)) p)
            (\(t, x') y -> draw (v' x') >>= \(_, y') -> fmap fst (k t (y, y'))))
          ++
          evaluate h b (StochasticStatefulContext
            (fmap (\(t, (x, x')) -> ((t, x), x')) p)
            (\(t, x) y' -> draw (v x) >>= \(_, y) -> fmap snd (k t (y, y'))))
  }

-- | Una rama u otra, según lo que llegue.
(+++) :: Append a b c => OpenGame a x s y r -> OpenGame b x' s y' r -> OpenGame c (Either x x') s (Either y y') r
g +++ h = OpenGame
  { play = \c -> case unappend c of
      (a, b) -> case (play g a, play h b) of
        (StochasticStatefulOptic v u, StochasticStatefulOptic v' u') ->
          StochasticStatefulOptic
            (either (fmap (\(m, y) -> (Left m, Left y)) . v) (fmap (\(n, y) -> (Right n, Right y)) . v'))
            (either u u')
  , evaluate = \c ctx -> case unappend c of
      (a, b) -> case ctx of
        StochasticStatefulContext p k ->
          evaluate g a (StochasticStatefulContext (Stochastic [ ((t, x), q) | ((t, Left x), q) <- decons p ]) (\t y -> k t (Left y)))
          ++
          evaluate h b (StochasticStatefulContext (Stochastic [ ((t, x), q) | ((t, Right x), q) <- decons p ]) (\t y -> k t (Right y)))
  }

-- ---------------------------------------------------------------------
--  6. Piezas básicas
-- ---------------------------------------------------------------------

-- | Una persona observa, elige de una lista y quiere ganar lo más posible.
dependentDecision :: (Eq x, Show x, Eq y, Show y)
  => Agent -> (x -> [y]) -> OpenGame (Kleisli Stochastic x y :- Nil) x () y Payoff
dependentDecision = dependentEpsilonDecision 0

-- | Como la anterior, pero no se mueve por ganar menos de «epsilon».
dependentEpsilonDecision :: (Eq x, Show x, Eq y, Show y)
  => Double -> Agent -> (x -> [y]) -> OpenGame (Kleisli Stochastic x y :- Nil) x () y Payoff
dependentEpsilonDecision epsilon name actions = OpenGame
  { play = \(f :- _) -> StochasticStatefulOptic
      (\x -> fmap (\y -> ((), y)) (runKleisli f x))
      (\_ r -> adjust name (+ r))
  , evaluate = \(f :- _) ctx -> case ctx of
      StochasticStatefulContext p k ->
        [[ review x (runKleisli f x) (gain x) (actions x) | x <- nub (map (snd . fst) (decons p)) ]]
        where
          -- Ganancia esperada con lo observado: la regla de Bayes.
          gain x y = expected (believe x >>= \t ->
            fmap (\(r, v) -> r + balance name v) (runLedger (k t y) []))
          believe x = distFromList [ (t, q) | ((t, x'), q) <- decons p, x' == x ]
  }
  where
    review x play' u ys =
      let table         = [ (y, u y) | y <- ys ]
          now           = expected (fmap (\y -> maybe (u y) id (lookup y table)) play')
          (best, most)  = foldr1 (\a b -> if snd a > snd b then a else b) table
      in DiagnosticInfoBayesian
           { equilibrium = now >= most - epsilon - 1.0e-9
           , player = name, state = show x
           , strategy = [ (show y, q) | (y, q) <- decons (simplify play') ]
           , payoff = now, optimalMove = show best, optimalPayoff = most
           , options = [ (show y, q) | (y, q) <- table ] }

-- | Un lente en el que nadie decide.
fromLens :: (x -> y) -> (x -> r -> s) -> OpenGame Nil x s y r
fromLens v u = OpenGame { play = \_ -> lens v u, evaluate = \_ _ -> [] }

fromFunctions :: (x -> y) -> (r -> s) -> OpenGame Nil x s y r
fromFunctions f g = fromLens f (\_ r -> g r)

forwardFunction :: (x -> y) -> OpenGame Nil x () y ()
forwardFunction f = fromFunctions f id

backwardFunction :: (r -> s) -> OpenGame Nil () s () r
backwardFunction = fromFunctions id

-- | La naturaleza sortea.
nature :: Stochastic y -> OpenGame Nil () () y ()
nature d = liftStochastic (\_ -> d)

natureDraw :: Stochastic y -> OpenGame Nil () () y ()
natureDraw = nature

liftStochastic :: (x -> Stochastic y) -> OpenGame Nil x () y ()
liftStochastic f = OpenGame
  { play = \_ -> StochasticStatefulOptic (\x -> fmap (\y -> ((), y)) (f x)) (\_ _ -> pure ())
  , evaluate = \_ _ -> [] }

liftStochasticForward :: (x -> Stochastic y) -> OpenGame Nil x () y ()
liftStochasticForward = liftStochastic

-- | Anota un pago a nombre de alguien que no decide en ese punto.
addPayoffs :: Agent -> OpenGame Nil Payoff () () ()
addPayoffs name = OpenGame
  { play = \_ -> StochasticStatefulOptic (\x -> pure (x, ())) (\x _ -> adjust name (+ x))
  , evaluate = \_ _ -> [] }

-- | Transforma lo acumulado por alguien, por ejemplo para descontarlo.
discount :: Agent -> (Payoff -> Payoff) -> OpenGame Nil () () () ()
discount name f = OpenGame
  { play = \_ -> StochasticStatefulOptic (\_ -> pure ((), ())) (\_ _ -> adjust name f)
  , evaluate = \_ _ -> [] }

-- ---------------------------------------------------------------------
--  7. Lo que produce el lenguaje de los bloques opengame
-- ---------------------------------------------------------------------

-- | Un renglón. «f» arma la entrada con lo que se sabe y «g» arma el pago
--   con todo lo que ya pasó. Lo conocido se copia y sigue adelante.
line :: (c -> x) -> OpenGame a x s y r -> (k -> r) -> OpenGame a c (k, s) (c, y) k
line f op g = OpenGame
  { play = \a -> case play op a of
      StochasticStatefulOptic v u -> StochasticStatefulOptic
        (\c -> fmap (\(m, y) -> (m, (c, y))) (v (f c)))
        (\m k -> fmap (\s -> (k, s)) (u m (g k)))
  , evaluate = \a ctx -> case ctx of
      StochasticStatefulContext p k -> evaluate op a (StochasticStatefulContext
        (fmap (\(t, c) -> ((t, c), f c)) p)
        (\(t, c) y -> fmap g (k t (c, y))))
  }

-- | Los bordes de un bloque.
opens :: (k -> s) -> OpenGame Nil c s c k
opens = fromFunctions id

closes :: (c -> y) -> OpenGame Nil c (c, r) y r
closes f = fromLens f (\c r -> (c, r))

-- ---------------------------------------------------------------------
--  8. Informes
-- ---------------------------------------------------------------------

isEquilibrium :: [[DiagnosticInfoBayesian]] -> Bool
isEquilibrium = all (all equilibrium)

-- | Dice si es equilibrio y, si no lo es, quién se movería y a dónde.
generateIsEq :: [[DiagnosticInfoBayesian]] -> IO ()
generateIsEq ds
  | isEquilibrium ds = putStrLn "Es un equilibrio."
  | otherwise = do
      putStrLn "No es un equilibrio."
      mapM_ (putStr . showDeviation) [ d | d <- concat ds, not (equilibrium d) ]

-- | Todo lo que se sabe de cada decisión.
generateOutput :: [[DiagnosticInfoBayesian]] -> IO ()
generateOutput = mapM_ (putStr . showDecision) . concat

showDeviation, showDecision :: DiagnosticInfoBayesian -> String
showDeviation d =
  "  " ++ player d ++ saw d ++ " juega " ++ showStrategy (strategy d) ++ " y gana " ++ number (payoff d)
  ++ ". Con " ++ optimalMove d ++ " ganaría " ++ number (optimalPayoff d) ++ ".\n"
showDecision d =
  player d ++ saw d ++ ". Juega " ++ showStrategy (strategy d) ++ ", espera " ++ number (payoff d) ++ "\n"
  ++ concat [ "  " ++ a ++ mark a ++ "  " ++ number q ++ "\n" | (a, q) <- options d ]
  where mark a = if a `elem` map fst (strategy d) then " *" else "  "

saw :: DiagnosticInfoBayesian -> String
saw d = if state d == "()" then "" else ", que ve " ++ state d ++ ","

showStrategy :: [(String, Double)] -> String
showStrategy [(a, _)] = a
showStrategy xs = foldr1 (\a b -> a ++ " o " ++ b) [ a ++ " (" ++ number (100 * q) ++ " %)" | (a, q) <- xs ]

-- | Tres decimales como máximo, igual en GHC y en MicroHs.
number :: Double -> String
number x
  | isNaN x || isInfinite x = show x
  | otherwise = (if n < 0 then "-" else "") ++ show whole ++ (if part == 0 then "" else "." ++ trim (pad (show part)))
  where
    n = round (x * 1000) :: Integer
    (whole, part) = abs n `divMod` 1000
    pad s  = replicate (3 - length s) '0' ++ s
    trim   = reverse . dropWhile (== '0') . reverse
