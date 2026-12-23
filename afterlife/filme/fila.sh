#!/bin/bash
# fila.sh nome fmt cenas... : trabalha uma lista de cenas em ordem
n=$1;f=$2;shift 2
for c in "$@";do [ -f q/$f/$c.ok ] || venv/bin/python render.py $f $c 2>&1 | grep --line-buffered "^Q\|Error\|Trace" >> log_$n;done
