#!/usr/bin/env bash
# Prepara os mapas do sistema solar em 3D, em data/tiles/sistema-<nome>/mapa.jpg, com a
# cor média acertada pela que o olho veria: muitos mapas vêm em cores realçadas.
# Usa os originais que planetas.sh baixou; rodar depois dele. Pede vips e curl.
set -euo pipefail
cd "$(dirname "$0")/.."
originals=~/.cache/chris-space
textures=https://www.solarsystemscope.com/textures/download
pia=https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia18
usgs=https://planetarymaps.usgs.gov/mosaic

# nome | cor média (sRGB) | modo | arquivo | endereço, se planetas.sh não baixou
#   cor N: mantém as cores do mapa, com N da saturação dele, e acerta a média
#   0 a 1: usa só o claro e escuro do mapa, com este contraste, na cor dada
list="
sol|255 252 246|0.08|s-sol.jpg|$textures/8k_sun.jpg
mercurio|146 139 132|1|s-mercurio.jpg|$textures/8k_mercury.jpg
venus|236 224 196|0.35|s-venus.jpg|$textures/4k_venus_atmosphere.jpg
lua|142 138 132|cor 1|g-lua.tif
marte|184 134 98|cor 0.6|g-marte.jpg
jupiter|204 188 164|cor 0.85|jupiter-mapa.jpg
io|204 192 150|cor 0.75|g-io.tif
europa|206 196 178|1|g-europa.tif
ganimedes|152 143 132|cor 0.7|s-ganimedes.tif|$usgs/Ganymede_Voyager_GalileoSSI_Global_ClrMosaic_1435m.tif
calisto|116 106 96|1|s-calisto.tif|$usgs/Callisto_Voyager_GalileoSSI_global_mosaic_1km.tif
saturno|220 201 164|cor 0.9|s-saturno.jpg|$textures/8k_saturn.jpg
mimas|196 194 190|0.7|s-mimas.jpg|$pia/pia18437/PIA18437.jpg
encelado|232 233 234|0.8|g-encelado.jpg
tetis|216 214 210|0.7|s-tetis.jpg|$pia/pia18439/PIA18439.jpg
dione|196 194 190|0.7|g-dione.jpg
reia|192 188 182|0.7|s-reia.jpg|$pia/pia18438/PIA18438.jpg
japeto|128 118 106|1|g-japeto.jpg
urano|188 222 226|0.3|s-urano.jpg|$textures/2k_uranus.jpg
netuno|166 200 222|0.3|s-netuno.jpg|$textures/2k_neptune.jpg
tritao|208 196 188|1|g-tritao.tif
plutao|196 170 142|cor 0.45|g-plutao.jpg
caronte|150 144 138|1|s-caronte.tif|$usgs/Charon_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif
"
download() {
  [ ! -s "$1" ] || return 0
  curl -fL --retry 10 --retry-all-errors -C - -o "$1.part" "$2"
  mv "$1.part" "$1"
}
# Põe no lugar só depois de pronto.
finish() {
  mkdir -p "data/tiles/sistema-$2"
  mv "$1" "data/tiles/sistema-$2/$3"
  echo "sistema-$2"
}
tmp=$(mktemp -d)
trap 'rm -r "$tmp"' EXIT

while IFS='|' read -r name color mode file url; do
  [ -n "$name" ] || continue
  [ $# = 0 ] || [[ " $* " == *" $name "* ]] || continue
  [ ! -s "data/tiles/sistema-$name/mapa.jpg" ] || continue
  original=$originals/$file
  download "$original" "${url:-}"
  [[ $original != *.tif ]] || original="$original[unlimited]"
  vips thumbnail "$original" "$tmp/a.v" 4096 --size down
  vips colourspace "$tmp/a.v" "$tmp/gray.v" b-w
  # O que nenhuma sonda viu está em preto: ganha a cor média, para não virar um buraco.
  vips relational_const "$tmp/gray.v" "$tmp/seen.v" more 5
  seen=$(vips avg "$tmp/seen.v")
  if [[ $mode == cor* ]]; then
    vips linear "$tmp/a.v" "$tmp/tint.v" "${mode#cor }" 0
    vips linear "$tmp/gray.v" "$tmp/dull.v" "$(awk -v k="${mode#cor }" 'BEGIN{print 1-k}')" 0
    vips add "$tmp/tint.v" "$tmp/dull.v" "$tmp/a2.v"
    read -r r g b <<<"$color"
    bands=()
    for i in 0 1 2; do
      target=$(echo "$r $g $b" | cut -d' ' -f$((i + 1)))
      vips extract_band "$tmp/a2.v" "$tmp/band.v" $i
      vips ifthenelse "$tmp/seen.v" "$tmp/band.v" "$tmp/seen.v" "$tmp/only.v"
      mean=$(awk -v m="$(vips avg "$tmp/only.v")" -v s="$seen" 'BEGIN{print m*255/s}')
      vips linear "$tmp/band.v" "$tmp/band$i.v" "$(awk -v t="$target" -v m="$mean" 'BEGIN{print t/m}')" 0
      bands+=("$tmp/band$i.v")
    done
    vips bandjoin "${bands[*]}" "$tmp/b.v"
  else
    vips ifthenelse "$tmp/seen.v" "$tmp/gray.v" "$tmp/seen.v" "$tmp/only.v"
    mean=$(awk -v m="$(vips avg "$tmp/only.v")" -v s="$seen" 'BEGIN{print m*255/s}')
    gain=$(awk -v m="$mean" -v k="$mode" '{for(i=1;i<=3;i++) printf "%s ", $i*k/m}' <<<"$color")
    base=$(awk -v k="$mode" '{for(i=1;i<=3;i++) printf "%s ", $i*(1-k)}' <<<"$color")
    vips linear "$tmp/gray.v" "$tmp/b.v" "$gain" "$base"
  fi
  # shellcheck disable=SC2086
  vips black "$tmp/k.v" 1 1
  vips linear "$tmp/k.v" "$tmp/fill1.v" "0 0 0" "$color"
  vips embed "$tmp/fill1.v" "$tmp/fill.v" 0 0 "$(vipsheader -f width "$tmp/b.v")" "$(vipsheader -f height "$tmp/b.v")" --extend copy
  vips ifthenelse "$tmp/seen.v" "$tmp/b.v" "$tmp/fill.v" "$tmp/c.v"
  vips cast "$tmp/c.v" "$tmp/d.v" uchar
  vips copy "$tmp/d.v" "$tmp/mapa.jpg[Q=90]" --interpretation srgb
  finish "$tmp/mapa.jpg" "$name" mapa.jpg
done <<<"$list"

# A Terra leva as nuvens; os anéis e o céu vão como estão.
if [ $# = 0 ] || [[ " $* " == *" terra "* ]]; then
  download "$originals/s-nuvens.jpg" "$textures/8k_earth_clouds.jpg"
  vips thumbnail "$originals/g-terra.jpg" "$tmp/day.v" 4096
  vips thumbnail "$originals/s-nuvens.jpg" "$tmp/cloud3.v" 4096
  vips colourspace "$tmp/cloud3.v" "$tmp/cloud.v" b-w
  vips linear "$tmp/cloud.v" "$tmp/white.v" "0 0 0" "244 246 248"
  vips copy "$tmp/white.v" "$tmp/white1.v" --interpretation srgb
  vips ifthenelse "$tmp/cloud.v" "$tmp/white1.v" "$tmp/day.v" "$tmp/terra.v" --blend
  vips cast "$tmp/terra.v" "$tmp/mapa.jpg[Q=90]" uchar
  finish "$tmp/mapa.jpg" terra mapa.jpg
fi
if [ $# = 0 ] || [[ " $* " == *" ceu "* ]]; then
  download "$originals/s-ceu.jpg" "$textures/8k_stars_milky_way.jpg"
  # Só o clarão da Via Láctea: as estrelas saem daqui e entram uma a uma, de public/globos/estrelas.json.
  vips thumbnail "$originals/s-ceu.jpg" "$tmp/ceu.v" 2048
  vips rank "$tmp/ceu.v" "$tmp/ceu1.v" 9 9 30
  vips gaussblur "$tmp/ceu1.v" "$tmp/mapa.jpg[Q=92]" 3
  finish "$tmp/mapa.jpg" ceu mapa.jpg
fi
if [ $# = 0 ] || [[ " $* " == *" aneis "* ]]; then
  download "$originals/s-aneis.png" "$textures/8k_saturn_ring_alpha.png"
  vips crop "$originals/s-aneis.png" "$tmp/cut.v" 0 250 8192 1
  vips thumbnail_image "$tmp/cut.v" "$tmp/mapa.png" 4096 --height 1 --size force
  finish "$tmp/mapa.png" aneis mapa.png
fi
