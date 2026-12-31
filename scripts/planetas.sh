#!/usr/bin/env bash
# Baixa as fotos do sistema solar e corta em tiles, em data/tiles/planeta-<nome>;
# e os mapas dos globos, inteiros, em data/tiles/globo-<nome>/mapa.jpg.
# Pula o que já está cortado; um download interrompido continua de onde parou.
#   scripts/planetas.sh [nome...]     (sem nome, todas; pede vips e curl)
set -euo pipefail
cd "$(dirname "$0")/.."
originals=~/.cache/chris-space
mkdir -p "$originals" data/tiles

nasa=https://assets.science.nasa.gov/content/dam/science
pia() { echo "$nasa/psd/photojournal/pia/pia${1:0:2}/pia${1:0:5}/PIA$1.${2:-tif}"; }
webb=$nasa/missions/webb/science
images=https://images-assets.nasa.gov/image
esa=https://media.esa.int/legacy/web/images/esa_multimedia/images
noirlab=https://storage.noirlab.edu/media/archives/images/large
usgs=https://planetarymaps.usgs.gov/mosaic
textures=https://www.solarsystemscope.com/textures/download

# nome | endereço | recorte (esquerda topo largura altura), se houver
list="
mercurio-messenger|$(pia 13840)
mercurio-cores|$(pia 16853)
mercurio-mapa|$usgs/Mercury_MESSENGER_MDIS_Basemap_EnhancedColor_Mosaic_Global_665m.tif
venus-mariner|$(pia 23791)|1150 0 1095 1096
venus-radar|$(pia 00159)
terra-apollo|$images/as17-148-22727/as17-148-22727~orig.jpg
terra-artemis|$images/art002e000192/art002e000192~orig.jpg
marte-globo|$(pia 00407)
marte-panorama|$(pia 23623_hires)
jupiter-cassini|$(pia 04866)
jupiter-mapa|https://planetary.s3.amazonaws.com/web/assets/pictures/20180511_jupiter_map_css_plus_juno_bj.jpg
jupiter-mancha|$(pia 21775)
saturno-cassini|$(pia 11141)
saturno-eclipse|$(pia 17172)
urano-voyager|$(pia 18182)
urano-webb|$webb/2023/12/STScI-01HHFQ09W5PKSA6EBKJMW51R5M.png
netuno-voyager|$(pia 01492)
netuno-webb|$webb/2022/09/STScI-01GCVNDSA55PFHD0JP3JSEKAZ1.png
plutao|$(pia 19952)
caronte|$(pia 19968)
fobos|$(pia 10368)
io|$(pia 02308)
europa|$(pia 19048)
ganimedes|$(pia 24681)
tita|$(pia 21923)
encelado|$(pia 06254)
japeto|$nasa/psd/photojournal/pia/pia08/pia08384/PIA08384.jpg
mimas|$(pia 12570)
tritao|$(pia 00317)
sol-coroa|$esa/2022/03/the_sun_in_high_resolution/24010613-1-eng-GB/The_Sun_in_high_resolution.jpg
sol-visivel|$esa/2024/11/phi_s_view_of_the_sun_in_visible_light/26451845-1-eng-GB/PHI_s_view_of_the_Sun_in_visible_light.jpg
sol-mancha|$noirlab/NSO-DKIST-spot450_full1-CC.jpg
sol-granulos|$noirlab/NSO-DKIST-firstlight-full.jpg
sol-regiao|$noirlab/NSO-DKIST-Gband1_yellow-CC.jpg
cometa-67p|$esa/2014/08/comet_on_3_august_2014/14707891-1-eng-GB/Comet_on_3_August_2014.png
cometa-jatos|$esa/2015/07/comet_on_7_july_2015_navcam/15518062-1-eng-GB/Comet_on_7_July_2015_NavCam.jpg
bennu|$nasa/cds/svs/a000000/a005000/a005069/Bennu_global_FB34_FB56_ShapeV28_GndControl_MinnaertPhase30_PAN_8bit.tif
lutetia|$esa/2010/07/lutetia_at_closest_approach/9980345-2-eng-GB/Lutetia_at_Closest_approach.jpg
ceres|$(pia 21906 jpg)
occator|$(pia 20350 jpg)
caranguejo|https://cdn.esawebb.org/archives/images/large/weic2326a.jpg
"

# Mapas da superfície inteira, para os globos. Os de Mercúrio, Júpiter e Bennu são os de cima.
globes="
mercurio|mercurio-mapa.tif
venus|g-venus.tif|$usgs/Venus_Magellan_C3-MDIR_Colorized_Global_Mosaic_4641m.tif
terra|g-terra.jpg|$textures/8k_earth_daymap.jpg
lua|g-lua.tif|https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_16bit_srgb_8k.tif
marte|g-marte.jpg|$textures/8k_mars.jpg
jupiter|jupiter-mapa.jpg
io|g-io.tif|$usgs/Io_GalileoSSI-Voyager_Global_Mosaic_ClrMerge_1km.tif
europa|g-europa.tif|$usgs/Europa_Voyager_GalileoSSI_global_mosaic_500m.tif
encelado|g-encelado.jpg|$(pia 18435 jpg)
dione|g-dione.jpg|$(pia 18434 jpg)
japeto|g-japeto.jpg|$(pia 18436 jpg)
tritao|g-tritao.tif|$usgs/Triton_Voyager2_ClrMosaic_GlobalFill_600m.tif
plutao|g-plutao.jpg|$(pia 11707 jpg)
bennu|bennu.tif
"

# Baixa para o arquivo dado, se ainda não está lá.
download() {
  [ ! -s "$1" ] || return 0
  curl -fL --retry 10 --retry-all-errors -C - -o "$1.part" "$2"
  mv "$1.part" "$1"
}

while IFS='|' read -r name url crop; do
  [ -n "$name" ] || continue
  [ $# = 0 ] || [[ " $* " == *" $name "* ]] || continue
  tiles=data/tiles/planeta-$name
  [ ! -d "$tiles" ] || continue
  original=$originals/$name.${url##*.}
  download "$original" "$url"
  # Sem isto, o libtiff recusa as tiras muito grandes de alguns arquivos.
  source=$original
  [[ $original != *.tif ]] || source="$original[unlimited]"
  cut=$(mktemp -d data/tiles/.cortando-XXXXXX)
  if [ -n "${crop:-}" ]; then
    # shellcheck disable=SC2086
    vips crop "$source" "$cut/recorte.v" $crop
    source=$cut/recorte.v
  fi
  vips dzsave "$source" "$cut/t" --tile-size 256 --overlap 1 --suffix '.jpg[Q=90]'
  mv "$cut/t_files" "$tiles"
  rm -r "$cut"
  echo "$name: $(vipsheader "$source" 2>/dev/null || echo cortado)"
done <<<"$list"

while IFS='|' read -r name file url; do
  [ -n "$name" ] || continue
  [ $# = 0 ] || [[ " $* " == *" globo-$name "* ]] || continue
  map=data/tiles/globo-$name/mapa.jpg
  [ ! -s "$map" ] || continue
  original=$originals/$file
  download "$original" "${url:-}"
  mkdir -p "$(dirname "$map")"
  [[ $original != *.tif ]] || original="$original[unlimited]"
  # 8192 de largura é o que toda placa de vídeo aceita numa textura.
  vips thumbnail "$original" "$map.jpg[Q=90]" 8192 --size down
  mv "$map.jpg" "$map"
  echo "globo-$name"
done <<<"$globes"
