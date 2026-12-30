#!/bin/bash
# baja lo último de la rama de trabajo y lo pone en el juego y en las herramientas
cd /c/Users/Pc/Documents/Rise-GP/codigo && git pull -q --ff-only && git log --oneline -1
cp -r js index.html ../juego/
[ -d tex ] && cp -r tex/. ../juego/tex/
cp -r herramientas/. ../herramientas/
