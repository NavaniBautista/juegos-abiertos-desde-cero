#!/usr/bin/env python3
"""Filma la página para el README y hace la imagen que se ve al compartir el enlace.

    python3 pagina/herramientas/filmar.py                    todo
    python3 pagina/herramientas/filmar.py subastas portada   solo esas películas
    python3 pagina/herramientas/filmar.py compartir          solo docs/assets/portada.png

Necesita Playwright con Chrome y ffmpeg. El reloj de la página se adelanta a mano, cuadro por cuadro, así que las
películas siempre salen iguales.
"""
import asyncio, http.server, os, shutil, subprocess, sys, tempfile, threading
from functools import partial
from pathlib import Path
from playwright.async_api import async_playwright

RAIZ = Path(__file__).resolve().parents[2]
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
CUADRO = 80                                                  # milisegundos entre un cuadro y el siguiente
# película: los pasos que se filman, cada uno con lo que dura
MUROS = {
    'componer': [('componer', 1, 6600), ('componer', 2, 9400), ('componer', 3, 3600)],
    'elegir': [('elegir', 1, 3800), ('elegir', 4, 6200)],
    'subastas': [('subastas', 1, 2400), ('subastas', 2, 5200)],
    'compromisos': [('compromisos', 0, 4800), ('compromisos', 1, 4200)],
}
PORTADA = [('portada', 0, 6400), ('dilema', 3, 6200), ('componer', 2, 5400), ('motor', 1, 3600), ('subastas', 2, 4600), ('billetes', 0, 4400)]
# En la portada se mueve la perilla del margen: en qué milisegundo y a qué valor.
MARGEN = {1200: 5, 1600: 6, 2000: 7, 2400: 8, 2800: 9, 3200: 10, 3600: 9, 3840: 8, 4080: 7, 4320: 6}

class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def gif(carpeta, cuadros, salida, ancho):
    lista = carpeta/'lista.txt'
    lista.write_text(''.join(f"file '{c}'\nduration {d/1000:.3f}\n" for c, d in cuadros) + f"file '{cuadros[-1][0]}'\n")
    filtro = f'scale={ancho}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=255:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lista), '-vf', filtro, '-fps_mode', 'vfr', '-loop', '0', str(salida)], check=True)
    print(salida.relative_to(RAIZ), round(salida.stat().st_size/1024), 'KB')

async def ponte(pagina, escena, k):
    """Lleva la lectura a un paso, de golpe."""
    await pagina.evaluate('''([e,k])=>{if(e==='portada')return scrollTo({top:0,behavior:'instant'});const p=document.querySelectorAll(`[data-figura="${e}"] .paso`)[k],r=p.getBoundingClientRect(),b=document.querySelector('.cabecera').offsetHeight;
      scrollTo({top:scrollY+r.top-b-Math.max(0,(innerHeight-b-r.height)/2),behavior:'instant'})}''', [escena, k])
    await pagina.wait_for_timeout(60)

async def pelicula(nav, url, nombre, tomas, ancho, alto, recorte, salida, final):
    pagina = await nav.new_page(viewport={'width': ancho, 'height': alto})
    await pagina.clock.install(); await pagina.goto(url); await pagina.evaluate('document.fonts.ready')
    await pagina.add_style_tag(content='.oir,.tema,.cabecera nav a.fuera{display:none!important}*{scrollbar-width:none!important}')
    carpeta = Path(tempfile.mkdtemp(prefix='filmar-')); cuadros = []
    async def toma(d):
        f = carpeta/f'{len(cuadros):05}.png'
        caja = await pagina.evaluate(recorte) if recorte else None
        await pagina.screenshot(path=str(f), clip=caja) if caja else await pagina.screenshot(path=str(f))
        # Un cuadro igual al anterior solo lo alarga.
        if cuadros and f.read_bytes() == cuadros[-1][0].read_bytes(): cuadros[-1] = (cuadros[-1][0], cuadros[-1][1]+d)
        else: cuadros.append((f, d))
    antes = None
    for escena, k, ms in tomas:
        # Se llega desde el paso anterior, para que el muro haga su movimiento completo.
        if k and antes != (escena, k-1): await ponte(pagina, escena, k-1); await pagina.clock.run_for(9000)
        await ponte(pagina, escena, k); antes = (escena, k)
        for t in range(0, ms, CUADRO):
            if escena == 'portada' and t in MARGEN:
                await pagina.evaluate("v=>{const e=document.querySelector('input[name=margen]');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", MARGEN[t])
            await pagina.clock.run_for(CUADRO); await toma(CUADRO)
    f, _ = cuadros[-1]; cuadros[-1] = (f, 1600)
    gif(carpeta, cuadros, salida, final); shutil.rmtree(carpeta); await pagina.close()

async def compartir(nav, url):
    pagina = await nav.new_page(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce')
    await pagina.goto(url); await pagina.evaluate('document.fonts.ready')
    await pagina.add_style_tag(content='''.cabecera,.ensayo{display:none!important}:root{--alto:0px!important}.portada{--orilla:44px!important;--hoja:524px!important;min-height:630px!important}.ficha{padding:40px 44px 44px!important}
      h1{font-size:74px!important;line-height:1!important;margin-bottom:26px!important}.cabeza p{font-size:29px!important;line-height:1.32!important}''')
    await pagina.evaluate("document.querySelector('h1').textContent='Juegos abiertos desde cero';document.querySelector('.cabeza p').textContent='Un juego es una caja con seis cables. Trece casos reales y Haskell que corre en la página.'")
    await pagina.wait_for_timeout(400); await pagina.screenshot(path=str(RAIZ/'docs/assets/portada.png')); print('docs/assets/portada.png')

async def main():
    pide = sys.argv[1:]
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), partial(Servidor, directory=str(RAIZ/'docs')))
    threading.Thread(target=s.serve_forever, daemon=True).start(); url = f'http://127.0.0.1:{s.server_port}/'
    async with async_playwright() as p:
        nav = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        muro = "(()=>{const h=document.querySelector('.cabecera').offsetHeight,m=[...document.querySelectorAll('.escena>.muro')].map(x=>x.getBoundingClientRect()).find(r=>r.top<innerHeight/2&&r.bottom>innerHeight/2);return {x:m.x,y:h,width:m.width,height:innerHeight-h}})()"
        for n, tomas in MUROS.items():
            if not pide or n in pide: await pelicula(nav, url, n, tomas, 1234, 776, muro, RAIZ/f'imagenes/{n}.gif', 480)
        if not pide or 'portada' in pide: await pelicula(nav, url, 'portada', PORTADA, 1280, 720, None, RAIZ/'imagenes/pagina.gif', 960)
        if not pide or 'compartir' in pide: await compartir(nav, url)
        await nav.close()

asyncio.run(main())
