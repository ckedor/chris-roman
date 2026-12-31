# chris-space

Imagens do Roman, do Hubble, do Webb, de buracos negros, do Sol, dos planetas,
das luas, de asteroides e cometas, com zoom até o pixel, e globos 3D de 14
astros. Tem também o sistema solar em 3D, com tamanhos, distâncias e cores de
verdade. Vite + React, com OpenSeadragon mostrando os tiles e three.js os globos. Roda
pelo painel: `make up p=chris-roman` (5270).

| Tecla | |
|---|---|
| setas ou `hjkl`, arrastar | andar |
| `+` `-`, roda do mouse | zoom |
| enter | menu, na categoria da imagem (setas, enter; tab troca de categoria) |
| backspace | voltar um nível: imagem, categoria, categorias |
| ctrl + b | menu lateral com os lugares da imagem |
| `i` | informações da imagem: câmera, data, distância, cores, crédito |
| espaço | voar ao próximo lugar (depois do último, próxima imagem) |
| ctrl + ↑ ↓ | outro lugar |
| ctrl + ← → | outra imagem |
| `1` a `9` | voar a um dos nove primeiros lugares |
| `0` | imagem inteira |
| `e` | escala: uma régua e algo conhecido no mesmo tamanho |
| `p` | passeio: tela cheia, sem menus, andando sozinho (qualquer tecla ou clique sai) |
| `s` | salvar a tela em PNG |
| `g` | guardar a vista como lugar (`x` apaga, com o menu lateral aberto) |

## Sistema solar

`#sistema`, ou o card do menu. Os planetas estão onde estão agora (elementos
orbitais do JPL, erro de até 0,13% em 2027), com o giro e a inclinação certos. O que
fica menor que um pixel ganha um ponto e o nome, com a distância até a câmera.

| Tecla | |
|---|---|
| `1` a `9` | voar a um planeta, de Mercúrio a Plutão; clicar num nome também |
| `0` | tudo, até a órbita de Plutão |
| espaço | próximo astro |
| setas, arrastar | girar em volta |
| `+` `-`, roda do mouse | zoom |
| `,` `.` | tempo mais devagar, mais rápido |
| `o` | órbitas |
| `e`, `i`, ctrl + b | escala, ficha, lista |
| enter | teclas |
| backspace | voltar às fotos |

O que não é real: a luz do Sol não enfraquece com a distância; o mar da Terra, as
nuvens (paradas) e as áreas que nenhuma sonda viu são pintados; as luas têm órbita
redonda, e as de Saturno, Urano, Netuno e Plutão não estão no ponto certo dela.

- `src/system.ts`: os números e as contas; `src/cosmos.ts`: a cena; `src/System.tsx`: a tela.
- `scripts/sistema.sh`: prepara os mapas, com a cor média acertada. Roda depois de `planetas.sh`.
- `public/globos/estrelas.json`: as 5 mil estrelas visíveis a olho nu (ascensão
  reta, declinação, magnitude e cor), de [d3-celestial](https://github.com/ofrohn/d3-celestial) (BSD).

## Em fila

`#fila`, ou o último card do menu. O Sol, os planetas e as luas parados num chão
quadriculado, em ordem e na mesma escala, com as luas na frente de cada planeta. As
teclas são as do sistema solar, sem o tempo e as órbitas. Os espaços entre eles não
são reais, e Saturno está um pouco menos inclinado, para os anéis não furarem o chão.

- `src/row.ts`: o lugar de cada um, o chão e as sombras. O resto é de `cosmos.ts` e `System.tsx`.

## Como funciona

- `vite.config.ts`: serve `/tiles`, buscando no site de cada telescópio o que
  ainda não está em `data/tiles` (fora do git, cresce conforme se navega), e
  grava os lugares guardados em `data/places.json`.
- `src/info.ts`: a ficha de cada imagem, que o `i` abre.
- `profiles/`: perfis de cor que o servidor anexa aos tiles de algumas imagens
  da ESA, publicados sem perfil. Imagem nova da ESA: comparar com a foto oficial.
- `public/tiles/`: as fotos da Artemis II, já cortadas.
- `scripts/planetas.sh`: baixa as fotos do sistema solar e corta em
  `data/tiles/planeta-*`; os mapas dos globos vão em `data/tiles/globo-*`. Preciso só num clone novo; os originais ficam em
  `~/.cache/chris-space`.
- `npm run tiles`: com o app rodando, baixa de uma vez os tiles de todos os
  lugares, para o voo chegar nítido.
- `src/stage.ts`: troca entre a foto (`sky.ts`) e o globo (`globe.ts`), que têm
  os mesmos comandos. `motion.ts` tem o que é igual nos dois: o voo (van Wijk e
  Nuij) e as teclas seguradas.
- `src/Scale.tsx`: a régua. Usa `across`, os km que a largura da imagem cobre.
- `public/globos/bennu.png`: a forma de Bennu, o raio de cada ponto em 16 bits
  (vermelho e verde), tirada do modelo a laser da NASA.
- `src/places.ts`: imagens e lugares. `x`, `y` (centro) e `w` (largura) são
  medidos em larguras da imagem (num globo, do mapa); miniaturas em `public/places/`.

Imagem nova: do STScI, o endereço está no `manifest.dzi` da página dela; do
Hubble e do Webb (ESA), no `ImageProperties.xml` da versão "Zoomable". Uma foto
comum se corta com
`vips dzsave foto.jpg id --tile-size 256 --overlap 1 --suffix '.jpg[Q=90]'`, e os
níveis de 8 para cima vão em `public/tiles/<id>/`.

Créditos: [Roman](https://science.nasa.gov/mission/roman-space-telescope/first-images/),
NASA, STScI, Caltech/IPAC; [Hubble](https://esahubble.org) e
[Webb](https://esawebb.org), NASA, ESA, CSA, STScI (créditos completos na página
de cada imagem); [polo norte da Lua](https://lroc.im-ldi.com/images/gigapan),
NASA/GSFC/Arizona State University; Artemis II, NASA. Planetas e luas: NASA/JPL (Photojournal), Johns Hopkins
APL, SSI, SwRI, MSSS, STScI; buracos negros, EHT Collaboration (ESO); Sol,
ESA e NASA/Solar Orbiter e NSO/AURA/NSF (telescópio Inouye); 67P e Lutetia,
ESA/Rosetta; Ceres, NASA/JPL-Caltech/UCLA; Bennu, NASA/Goddard/University of
Arizona; mapas dos globos, USGS, NASA, LPI, e Terra e Marte de
[Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0; mapa e Mancha Vermelha de Júpiter, Björn Jónsson.
