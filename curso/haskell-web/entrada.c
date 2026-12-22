/* Punto de entrada para la página: compila y corre Main.hs una sola vez. */
#include <emscripten.h>
int mhs_main(int argc, char **argv);
EMSCRIPTEN_KEEPALIVE int correr(void)
{
  static char *argv[] = { "mhs", "-q", "-r", "Main.hs", 0 };
  return mhs_main(4, argv);
}
