-- Sustituto mínimo de la biblioteca «probability» (H. Thielemann), con la misma interfaz que usa
-- Open Game Engine. Solo sirve para correr el motor original en este taller sin acceso a Hackage.
module Numeric.Probability.Distribution where
import Prelude hiding (map, filter)
import qualified Prelude as L (map)
import qualified Data.Maybe as M
import qualified Data.List as L
newtype T prob a = Cons { decons :: [(a, prob)] }
instance (Num prob, Ord prob, Show prob, Ord a, Show a) => Show (T prob a) where
  showsPrec p (Cons xs) = showParen (p > 10) (showString "fromFreqs " . showsPrec 11 xs)
instance Functor (T p) where fmap f (Cons xs) = Cons [ (f x, p) | (x, p) <- xs ]
instance Num p => Applicative (T p) where { pure = certainly; Cons fs <*> Cons xs = Cons [ (f x, p * q) | (f, p) <- fs, (x, q) <- xs ] }
instance Num p => Monad (T p) where { return = pure; Cons xs >>= f = Cons [ (y, q * p) | (x, p) <- xs, (y, q) <- decons (f x) ] }
certainly :: Num p => a -> T p a
certainly x = Cons [(x, 1)]
fromFreqs :: Fractional p => [(a, p)] -> T p a
fromFreqs xs = if null xs then error "Probability.fromFreqs: empty list" else Cons [ (x, p / s) | (x, p) <- xs ] where s = sum (L.map snd xs)
uniform :: Fractional p => [a] -> T p a
uniform = fromFreqs . L.map (\x -> (x, 1))
expected :: Num a => T a a -> a
expected = sum . L.map (uncurry (*)) . decons
map :: (a -> b) -> T p a -> T p b
map = fmap
mapMaybe :: Fractional p => (a -> Maybe b) -> T p a -> T p b
mapMaybe f = fromFreqs . M.mapMaybe (\(x, p) -> fmap (\y -> (y, p)) (f x)) . decons
filter :: Fractional p => (a -> Bool) -> T p a -> T p a
filter q = fromFreqs . L.filter (q . fst) . decons
lift :: Num p => (a -> b) -> T p a -> T p b
lift = fmap
