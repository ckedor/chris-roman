import type { View } from './motion'

export type Place = View & { id: string; name: string; about?: string; image?: string }
export type Picture = {
  group: 'Roman' | 'Hubble' | 'Webb' | 'Buracos negros' | 'Sol' | 'Planetas' | 'Lua' | 'Luas' | 'Asteroides e cometas' | 'Globos 3D'
  id: string
  name: string
  about: string
  /** Como a imagem vem cortada: deep zoom (STScI, Artemis) ou Zoomify (ESA, ESO, LROC). Um globo é o mapa da superfície num arquivo só. */
  source: 'deepzoom' | 'zoomify' | 'globo'
  /** Pasta dos tiles na origem; o servidor sabe de que site é. As da Artemis estão em public/tiles; as dos planetas e das luas, scripts/planetas.sh põe em data/tiles, com os mapas dos globos. */
  tiles: string
  format: 'jpg' | 'png'
  width: number
  height: number
  /** Quantos quilômetros a largura da imagem cobre, onde isso faz sentido: num panorama ou num campo cheio de galáxias a distâncias diferentes, não faz. */
  across?: number
  /** Num globo, o lado que aparece ao abrir (x do mapa, e y se não for perto do equador) e o arquivo com a forma, se não é uma esfera. */
  face?: number
  tilt?: number
  shape?: string
  places: Place[]
}
/** Um lugar guardado leva junto a imagem de onde saiu. */
export type Saved = Place & { picture: string }

// Roman: posições tiradas dos recortes da NASA, casados com os mosaicos. Polo
// norte da Lua: as que a própria LROC marca. O resto foi marcado a olho.
export const PICTURES: Picture[] = [
  {
    group: 'Roman', id: 'centro', name: 'Via Láctea', about: 'O centro da galáxia, com 300 milhões de estrelas',
    source: 'deepzoom', tiles: 'STScI-01M8S7KHFSSGZG3Y26GBBRKDS8', format: 'jpg', width: 97501, height: 107819, across: 1.279e16,
    places: [
      { id: 'nucleo', name: 'Núcleo', about: 'Aqui fica o buraco negro central, que não aparece', x: 0.3953, y: 0.6898, w: 0.0877 },
      { id: 'olhos', name: 'Olhos', about: 'Estrelas nascendo em duas nuvens de gás', x: 0.6005, y: 0.4164, w: 0.0349 },
      { id: 'berco', name: 'Berço na poeira', about: 'Estrelas nascendo dentro de um fio de poeira', x: 0.3176, y: 0.5809, w: 0.0276 },
      { id: 'nebulosa-azul', name: 'Nebulosa azul', about: 'Nebulosa planetária: gás solto por uma estrela no fim da vida', x: 0.1949, y: 0.3781, w: 0.0156 },
      { id: 'nebulosa-fantasma', name: 'Nebulosa fantasma', about: 'Outra nebulosa planetária, menor', x: 0.062, y: 0.4663, w: 0.0069 },
    ],
  },
  {
    group: 'Roman', id: 'orion', name: 'Órion', about: 'Berçário de estrelas a 1.400 anos-luz',
    source: 'deepzoom', tiles: 'STScI-01M8PTVR3M16AVNEX6S6D1HV45', format: 'jpg', width: 55320, height: 57844, across: 3.973e14,
    places: [
      { id: 'grande-abismo', name: 'Grande abismo', about: 'Cavidade aberta pelo vento das estrelas do centro', x: 0.5302, y: 0.5762, w: 0.6847 },
      { id: 'pequeno-abismo', name: 'Pequeno abismo', about: 'Outra cavidade, cheia de radiação das estrelas de dentro', x: 0.6977, y: 0.2039, w: 0.3133 },
      { id: 'jatos', name: 'Jatos', about: 'Estrelas recém-formadas soltando jatos na poeira', x: 0.6166, y: 0.3424, w: 0.2757 },
      { id: 'hops-99', name: 'HOPS 99', about: 'Protoestrela escondida, com o jato à mostra', x: 0.7663, y: 0.3374, w: 0.0852 },
      { id: 'galaxia-inedita', name: 'Galáxia inédita', about: 'Espiral atrás da nebulosa, em nenhum catálogo até agora', x: 0.214, y: 0.4121, w: 0.0256 },
    ],
  },
  {
    group: 'Roman', id: 'carina', name: 'Carina', about: 'Nebulosa a 7.600 anos-luz, com milhões de estrelas',
    source: 'deepzoom', tiles: 'STScI-01M8T3MQVVB82KNJ2RBHKEM0ND', format: 'jpg', width: 45680, height: 28406, across: 1.75e15,
    places: [
      { id: 'penhascos', name: 'Penhascos cósmicos', about: 'A borda da bolha Gum 31, que o Webb fotografou em 2022', x: 0.489, y: 0.4415, w: 0.084 },
      { id: 'caixinha-de-joias', name: 'Caixinha de joias', about: 'NGC 3293, aglomerado jovem de supergigantes azuis', x: 0.7853, y: 0.4909, w: 0.1316 },
      { id: 'jato', name: 'Estrela com jato', about: 'Estrelas jovens numa trança de poeira', x: 0.6091, y: 0.3409, w: 0.0324 },
      { id: 'caverna', name: 'Caverna', about: 'Estrelas novas cavando o gás em volta', x: 0.6918, y: 0.2578, w: 0.1152 },
      { id: 'nebulosa-planetaria', name: 'Nebulosa planetária', about: 'Vista em detalhe pela primeira vez', x: 0.2192, y: 0.4442, w: 0.0555 },
      { id: 'galaxia-ao-fundo', name: 'Galáxia ao fundo', about: 'Uma galáxia vista através da poeira', x: 0.9475, y: 0.5558, w: 0.0223 },
    ],
  },
  {
    group: 'Roman', id: 'magalhaes', name: 'Nuvem de Magalhães', about: 'A barra da galáxia anã que orbita a nossa, com 10 milhões de estrelas',
    source: 'deepzoom', tiles: 'STScI-01M84PD57MCHYM3B4JF4878WPS', format: 'jpg', width: 52205, height: 31171, across: 4.295e16,
    places: [
      { id: 's', name: 'O S', about: 'N119, nebulosa onde nascem estrelas', x: 0.6896, y: 0.4249, w: 0.2064 },
      { id: 'interrogacao', name: 'Interrogação', about: 'N120C, nebulosa de emissão', x: 0.4155, y: 0.4362, w: 0.1187 },
      { id: 'bolha', name: 'Bolha', about: 'N127A, nebulosa quase invisível de longe', x: 0.3915, y: 0.2995, w: 0.027 },
      { id: 'ngc-1916', name: 'NGC 1916', about: 'Aglomerado de estrelas', x: 0.5816, y: 0.4391, w: 0.0505 },
      { id: 'duas-galaxias', name: 'Duas galáxias', about: 'Muito além da Nuvem, vistas através dela', x: 0.3018, y: 0.3872, w: 0.0666 },
    ],
  },
  {
    group: 'Roman', id: 'fornax', name: 'Fornax A', about: 'Galáxia em plena fusão, a 65 milhões de anos-luz',
    source: 'deepzoom', tiles: 'STScI-01M89HW1PJ88FH3T7X9EATNR95', format: 'png', width: 30237, height: 19976, across: 9.934e18,
    places: [
      { id: 'coracao', name: 'Coração de Fornax A', about: 'Fios de poeira deixados pela fusão', x: 0.4683, y: 0.3016, w: 0.045 },
      { id: 'ngc-1317', name: 'NGC 1317', about: 'A vizinha ainda intacta, com um anel de estrelas jovens', x: 0.3677, y: 0.248, w: 0.035 },
      { id: 'galaxia-desfeita', name: 'Galáxia desfeita', about: 'O que sobrou de uma anã despedaçada pela fusão', x: 0.8995, y: 0.413, w: 0.12 },
      { id: 'dupla', name: 'Dupla em colisão', about: 'Duas galáxias distantes se puxando', x: 0.0766, y: 0.5152, w: 0.019 },
      { id: 'lente', name: 'Lente gravitacional', about: 'Os arcos azuis são uma galáxia mais distante, entortada pela gravidade', x: 0.2005, y: 0.595, w: 0.012 },
      { id: 'ana', name: 'Galáxia anã', about: 'Tão rala que se vê através dela', x: 0.1623, y: 0.3259, w: 0.0465 },
    ],
  },
  {
    group: 'Roman', id: 'abell', name: 'Abell 3128', about: 'Aglomerado de galáxias a 800 milhões de anos-luz',
    source: 'deepzoom', tiles: 'STScI-01M8G3A09A2C9YBP30DJNDAQNK', format: 'jpg', width: 31000, height: 21000, across: 1.249e20,
    places: [
      { id: 'lente', name: 'Lente gravitacional', about: 'O arco azul é uma galáxia mais distante, entortada pela gravidade desta', x: 0.3602, y: 0.3614, w: 0.0288 },
      { id: 'agua-viva', name: 'Água-viva', about: 'Galáxia perdendo gás ao cair no aglomerado', x: 0.4394, y: 0.2751, w: 0.0322 },
      { id: 'pirulito', name: 'Pirulito', about: 'Uma galáxia pequena sendo despedaçada pela maior', x: 0.171, y: 0.5377, w: 0.0198 },
      { id: 'ponto-e-traco', name: 'Ponto e traço', about: 'Uma galáxia com anel e outra vista de perfil', x: 0.3992, y: 0.1354, w: 0.0485 },
      { id: 'espirais-de-frente', name: 'Espirais de frente', about: 'Uma com barra e anel, outra de braços abertos', x: 0.6055, y: 0.525, w: 0.0472 },
      { id: 'espirais-gemeas', name: 'Espirais gêmeas', about: 'Duas espirais quase iguais, lado a lado', x: 0.7483, y: 0.3535, w: 0.0774 },
      { id: 'fiapos', name: 'Fiapos', about: 'Fusão soltando fios de estrelas', x: 0.4823, y: 0.139, w: 0.0613 },
      { id: 'gigantes', name: 'Gigantes do aglomerado', about: 'Com sinais de encontros antigos nas bordas', x: 0.4822, y: 0.4338, w: 0.065 },
    ],
  },
  {
    group: 'Hubble', id: 'andromeda', name: 'Andrômeda', about: 'A galáxia vizinha, com mais de 100 milhões de estrelas visíveis',
    source: 'zoomify', tiles: 'heic1502a', format: 'jpg', width: 69536, height: 22230, across: 3.992e17,
    places: [
      { id: 'nucleo', name: 'Núcleo', about: 'O centro da galáxia, denso demais para separar as estrelas', x: 0.04, y: 0.28, w: 0.08 },
      { id: 'mar-de-estrelas', name: 'Mar de estrelas', about: 'De perto, a névoa é feita de estrelas', x: 0.767, y: 0.123, w: 0.012 },
      { id: 'estrelas-azuis', name: 'Estrelas azuis', about: 'Aglomerados jovens num dos braços', x: 0.41, y: 0.06, w: 0.13 },
      { id: 'poeira', name: 'Poeira', about: 'Nuvens escuras na frente do brilho do centro', x: 0.24, y: 0.2147, w: 0.09 },
      { id: 'anel', name: 'Anel de poeira', about: 'A borda da região central', x: 0.505, y: 0.233, w: 0.16 },
    ],
  },
  {
    group: 'Hubble', id: 'hubble-carina', name: 'Carina', about: 'Panorama de 48 fotos, a 7.500 anos-luz',
    source: 'zoomify', tiles: 'heic0707a', format: 'jpg', width: 29566, height: 14321, across: 5.08e14,
    places: [
      { id: 'eta-carinae', name: 'Eta Carinae', about: 'Estrela gigante e instável, dentro das nuvens que ela soltou', x: 0.2207, y: 0.2413, w: 0.06 },
      { id: 'fechadura', name: 'Buraco da fechadura', about: 'A nebulosa escura ao lado de Eta Carinae', x: 0.37, y: 0.247, w: 0.14 },
      { id: 'nuvem-corroida', name: 'Nuvem corroída', about: 'Pedaço de nuvem que a radiação está desmanchando', x: 0.37, y: 0.33, w: 0.04 },
      { id: 'lagarta', name: 'Lagarta', about: 'Glóbulo de poeira', x: 0.194, y: 0.4, w: 0.025 },
      { id: 'pilares', name: 'Pilares', about: 'Poeira densa que resiste à radiação', x: 0.595, y: 0.4, w: 0.1 },
      { id: 'aglomerado', name: 'Aglomerado jovem', about: 'Estrelas recém-saídas da nuvem', x: 0.697, y: 0.29, w: 0.07 },
    ],
  },
  {
    group: 'Hubble', id: 'hubble-orion', name: 'Órion', about: 'A mesma nebulosa do Roman, em luz visível, com mais de 3.000 estrelas',
    source: 'zoomify', tiles: 'heic0601a', format: 'jpg', width: 18000, height: 18000, across: 1.154e14,
    places: [
      { id: 'trapezio', name: 'Trapézio', about: 'As quatro estrelas que iluminam a nebulosa', x: 0.4427, y: 0.4473, w: 0.05 },
      { id: 'm43', name: 'M43', about: 'Uma Órion em miniatura, esculpida por uma estrela só', x: 0.318, y: 0.2045, w: 0.25 },
      { id: 'ondas', name: 'Ondas de choque', about: 'Arcos onde o vento das estrelas bate no gás', x: 0.82, y: 0.46, w: 0.3 },
    ],
  },
  {
    group: 'Hubble', id: 'campo-profundo', name: 'Campo ultraprofundo', about: 'Quase 10 mil galáxias num pedacinho de céu que parecia vazio',
    source: 'zoomify', tiles: 'heic0611b', format: 'jpg', width: 6200, height: 6200,
    places: [
      { id: 'espiral-dourada', name: 'Espiral dourada', about: 'Uma das maiores do campo', x: 0.7827, y: 0.791, w: 0.07 },
      { id: 'espiral-branca', name: 'Espiral de frente', about: 'Com os braços bem abertos', x: 0.1218, y: 0.3236, w: 0.05 },
      { id: 'trio', name: 'Trio', about: 'Três galáxias, cada uma num ângulo', x: 0.22, y: 0.82, w: 0.14 },
      { id: 'fio', name: 'Fio', about: 'Uma espiral vista de perfil', x: 0.7227, y: 0.9227, w: 0.07 },
      { id: 'irregular', name: 'Irregular', about: 'Uma galáxia sem forma definida', x: 0.4636, y: 0.7655, w: 0.06 },
    ],
  },
  {
    group: 'Webb', id: 'webb-penhascos', name: 'Penhascos cósmicos', about: 'O mesmo penhasco de Carina que está no Roman, em infravermelho',
    source: 'zoomify', tiles: 'weic2205a', format: 'jpg', width: 14575, height: 8441, across: 1.523e14,
    places: [
      { id: 'picos', name: 'Picos', about: 'A crista da nuvem, corroída pela radiação de cima', x: 0.45, y: 0.23, w: 0.2 },
      { id: 'pilar', name: 'Pilar', about: 'Um trecho mais denso, que resistiu', x: 0.193, y: 0.175, w: 0.09 },
      { id: 'jato-dourado', name: 'Jato dourado', about: 'Uma estrela nascendo dentro da nuvem', x: 0.62, y: 0.28, w: 0.09 },
    ],
  },
  {
    group: 'Webb', id: 'webb-pilares', name: 'Pilares da Criação', about: 'Colunas de gás e poeira onde nascem estrelas',
    source: 'zoomify', tiles: 'weic2216b', format: 'jpg', width: 8423, height: 14589, across: 7.531e13,
    places: [
      { id: 'pilar-maior', name: 'Pilar maior', about: 'A coluna mais alta', x: 0.69, y: 0.425, w: 0.55 },
      { id: 'ponta-vermelha', name: 'Ponta vermelha', about: 'O vermelho vem de jatos de estrelas ainda se formando', x: 0.874, y: 0.595, w: 0.15 },
      { id: 'terceiro', name: 'Terceiro pilar', about: 'O menor dos três', x: 0.858, y: 0.78, w: 0.16 },
      { id: 'brasa', name: 'Brasa', about: 'Mais jatos, na ponta da nuvem de baixo', x: 0.252, y: 1.2756, w: 0.2 },
    ],
  },
  {
    group: 'Webb', id: 'rho', name: 'Rho Ophiuchi', about: 'O berçário de estrelas mais próximo da Terra, a 390 anos-luz',
    source: 'zoomify', tiles: 'weic2316a', format: 'jpg', width: 12778, height: 11968, across: 7.133e12,
    places: [
      { id: 's1', name: 'Caverna', about: 'A estrela S1 cavou esta caverna de poeira com o próprio vento', x: 0.535, y: 0.6, w: 0.36 },
      { id: 'jatos', name: 'Jatos', about: 'Hidrogênio aceso por jatos de estrelas recém-nascidas', x: 0.83, y: 0.66, w: 0.3 },
      { id: 'vla', name: 'Estrela encoberta', about: 'Uma estrela jovem que ainda mal rompeu a poeira', x: 0.55, y: 0.14, w: 0.24 },
    ],
  },
  {
    group: 'Webb', id: 'tarantula', name: 'Tarântula', about: 'A maior fábrica de estrelas da vizinhança',
    source: 'zoomify', tiles: 'weic2212a', format: 'jpg', width: 14557, height: 8418, across: 3.217e15,
    places: [
      { id: 'aglomerado', name: 'Aglomerado', about: 'Estrelas de grande massa, que abriram a cavidade com a própria radiação', x: 0.57, y: 0.31, w: 0.16 },
      { id: 'borda', name: 'Borda da cavidade', about: 'Colunas densas que resistem ao vento e apontam para o aglomerado', x: 0.41, y: 0.24, w: 0.18 },
      { id: 'bolha', name: 'Bolha', about: 'Uma estrela jovem começa a sair da nuvem onde nasceu', x: 0.58, y: 0.14, w: 0.15 },
    ],
  },
  {
    group: 'Webb', id: 'anel-do-sul', name: 'Anel do Sul', about: 'A morte de uma estrela, em camadas',
    source: 'zoomify', tiles: 'weic2207b', format: 'jpg', width: 4833, height: 4501, across: 1.665e13,
    places: [
      { id: 'par', name: 'O par de estrelas', about: 'A mais brilhante só ajuda; quem soltou o gás é a fraquinha ao lado', x: 0.5, y: 0.435, w: 0.12 },
      { id: 'camadas', name: 'Camadas', about: 'Cada casca foi expulsa numa época diferente', x: 0.62, y: 0.62, w: 0.26 },
    ],
  },
  {
    group: 'Webb', id: 'anel', name: 'Nebulosa do Anel', about: 'O mesmo anel em dois infravermelhos, metade e metade',
    source: 'zoomify', tiles: 'weic2320a', format: 'jpg', width: 4097, height: 3428, across: 1.419e13,
    places: [
      { id: 'emenda', name: 'Emenda', about: 'NIRCam à esquerda e MIRI à direita', x: 0.5, y: 0.4, w: 0.3 },
      { id: 'globulos', name: 'Glóbulos', about: 'São uns 20 mil nós de gás denso, cada um com a massa da Terra', x: 0.3, y: 0.24, w: 0.18 },
      { id: 'raios', name: 'Raios', about: 'Riscos para fora do anel, na sombra dos glóbulos', x: 0.8, y: 0.15, w: 0.3 },
    ],
  },
  {
    group: 'Webb', id: 'caranguejo', name: 'Caranguejo', about: 'Restos da estrela que explodiu em 1054',
    source: 'deepzoom', tiles: 'planeta-caranguejo', format: 'jpg', width: 10509, height: 9151, across: 9.745e13,
    places: [
      { id: 'pulsar', name: 'Pulsar', about: 'O que sobrou do núcleo gira 30 vezes por segundo e acende a nuvem', x: 0.53, y: 0.42, w: 0.2 },
      { id: 'filamentos', name: 'Filamentos', about: 'Gás da estrela, em gaiola', x: 0.27, y: 0.42, w: 0.22 },
      { id: 'poeira', name: 'Poeira', about: 'O amarelo e o verde marcam onde há poeira', x: 0.45, y: 0.72, w: 0.24 },
    ],
  },
  {
    group: 'Webb', id: 'cabeca-de-cavalo', name: 'Cabeça de Cavalo', about: 'Só o topo da crina, com galáxias ao fundo',
    source: 'zoomify', tiles: 'weic2411a', format: 'jpg', width: 4159, height: 4187, across: 7.625e12,
    places: [
      { id: 'crina', name: 'Crina', about: 'A luz de uma estrela quente vai desfazendo a borda da nuvem', x: 0.45, y: 0.7, w: 0.36 },
      { id: 'galaxias', name: 'Galáxias ao fundo', about: 'Muito além da nebulosa', x: 0.865, y: 0.44, w: 0.15 },
    ],
  },
  {
    group: 'Webb', id: 'hh-49-50', name: 'Tornado cósmico', about: 'Jato de uma estrela em formação, com uma galáxia na ponta por acaso',
    source: 'zoomify', tiles: 'weic2506a', format: 'jpg', width: 4152, height: 5044, across: 3.728e12,
    places: [
      { id: 'ponta', name: 'Galáxia na ponta', about: 'Uma espiral distante, alinhada por coincidência', x: 0.235, y: 0.3, w: 0.16 },
      { id: 'arcos', name: 'Arcos', about: 'O jato empurra o gás como a proa de um barco', x: 0.4, y: 0.55, w: 0.36 },
    ],
  },
  {
    group: 'Webb', id: 'galaxia-fantasma', name: 'Galáxia Fantasma', about: 'O coração da M74, só gás e poeira',
    source: 'zoomify', tiles: 'potm2208a', format: 'jpg', width: 1977, height: 1130, across: 3.223e17,
    places: [
      { id: 'nucleo', name: 'Núcleo', about: 'Sem gás no meio, dá para ver o aglomerado central de estrelas', x: 0.49, y: 0.29, w: 0.24 },
    ],
  },
  {
    group: 'Webb', id: 'sombreiro', name: 'Sombreiro', about: 'A galáxia vista de lado, com o anel de poeira à mostra',
    source: 'zoomify', tiles: 'weic2427a', format: 'jpg', width: 3898, height: 1303, across: 5.96e17,
    places: [
      { id: 'nucleo', name: 'Núcleo', about: 'Aqui há um buraco negro de 9 bilhões de sóis', x: 0.495, y: 0.17, w: 0.2 },
      { id: 'anel', name: 'Anel', about: 'A poeira se junta em blocos, onde nascem estrelas', x: 0.2, y: 0.11, w: 0.24 },
    ],
  },
  {
    group: 'Webb', id: 'roda-de-carro', name: 'Roda de Carro', about: 'Duas galáxias bateram e a onda ainda se espalha',
    source: 'zoomify', tiles: 'weic2211a', format: 'jpg', width: 4685, height: 4312, across: 3.217e18,
    places: [
      { id: 'cubo', name: 'Centro', about: 'O ponto da batida, com o anel de dentro', x: 0.59, y: 0.5, w: 0.24 },
      { id: 'aro', name: 'Aro', about: 'Na frente da onda nascem estrelas novas', x: 0.83, y: 0.55, w: 0.22 },
      { id: 'companheiras', name: 'Companheiras', about: 'Duas galáxias do mesmo grupo', x: 0.19, y: 0.36, w: 0.32 },
    ],
  },
  {
    group: 'Webb', id: 'quinteto', name: 'Quinteto de Stephan', about: 'Quatro galáxias se puxando, e uma que só passa na frente',
    source: 'zoomify', tiles: 'weic2208a', format: 'jpg', width: 12654, height: 12132, across: 5.061e18,
    places: [
      { id: 'choque', name: 'Onda de choque', about: 'Uma galáxia atravessa o grupo e o gás se acende', x: 0.62, y: 0.42, w: 0.28 },
      { id: 'colisao', name: 'Colisão', about: 'Duas galáxias se fundindo', x: 0.57, y: 0.5, w: 0.24 },
      { id: 'intrusa', name: 'A intrusa', about: 'Está sete vezes mais perto; dá para ver estrelas dela', x: 0.34, y: 0.41, w: 0.28 },
      { id: 'de-cima', name: 'NGC 7319', about: 'Tem um buraco negro ativo, de 24 milhões de sóis', x: 0.56, y: 0.26, w: 0.26 },
    ],
  },
  {
    group: 'Webb', id: 'primeiro-campo', name: 'Primeiro campo profundo', about: 'Milhares de galáxias num grão de areia com o braço esticado',
    source: 'zoomify', tiles: 'weic2209a', format: 'jpg', width: 4537, height: 4630,
    places: [
      { id: 'aglomerado', name: 'A lente', about: 'A massa deste aglomerado entorta a luz do que está atrás', x: 0.5, y: 0.52, w: 0.28 },
      { id: 'arcos', name: 'Arcos', about: 'Galáxias de trás, esticadas pela gravidade', x: 0.68, y: 0.46, w: 0.16 },
    ],
  },
  {
    group: 'Buracos negros', id: 'm87', name: 'M87*', about: 'A primeira foto de um buraco negro',
    source: 'zoomify', tiles: 'eso1907a', format: 'jpg', width: 7416, height: 4320, across: 8.1e11,
    places: [
      { id: 'sombra', name: 'Sombra', about: 'A luz que passaria por aqui caiu no buraco negro', x: 0.499, y: 0.27, w: 0.26 },
    ],
  },
  {
    group: 'Buracos negros', id: 'm87-polarizada', name: 'M87* polarizado', about: 'O mesmo buraco negro, com as linhas do campo magnético',
    source: 'zoomify', tiles: 'eso2105a', format: 'jpg', width: 3414, height: 3447, across: 3.36e11,
    places: [],
  },
  {
    group: 'Buracos negros', id: 'sagitario', name: 'Sagitário A*', about: 'O buraco negro do centro da nossa galáxia',
    source: 'zoomify', tiles: 'eso2208-eht-mwa', format: 'jpg', width: 4076, height: 4076, across: 1.78e08,
    places: [],
  },
  {
    group: 'Buracos negros', id: 'sagitario-polarizado', name: 'Sagitário A* polarizado', about: 'O campo magnético em espiral em volta do nosso',
    source: 'zoomify', tiles: 'eso2406a', format: 'jpg', width: 3600, height: 3600, across: 1.6e08,
    places: [],
  },
  {
    group: 'Sol', id: 'sol', name: 'Sol', about: 'A coroa a um milhão de graus, pela Solar Orbiter',
    source: 'deepzoom', tiles: 'planeta-sol-coroa', format: 'jpg', width: 9148, height: 9112, across: 1.604e06,
    places: [
      { id: 'arcos', name: 'Arcos', about: 'Gás preso nos arcos do campo magnético, acima de uma região ativa', x: 0.3, y: 0.28, w: 0.24 },
      { id: 'regiao-ativa', name: 'Região ativa', about: 'Outro grupo de arcos, no sul', x: 0.77, y: 0.6, w: 0.24 },
      { id: 'borda', name: 'Borda', about: 'A coroa se estendendo para fora', x: 0.115, y: 0.29, w: 0.16 },
      { id: 'terra', name: 'A Terra, na escala', about: 'Posta na foto pela ESA, para comparar', x: 0.845, y: 0.115, w: 0.05 },
    ],
  },
  {
    group: 'Sol', id: 'sol-visivel', name: 'Superfície do Sol', about: 'O disco em luz visível, com as manchas',
    source: 'deepzoom', tiles: 'planeta-sol-visivel', format: 'jpg', width: 9600, height: 9600, across: 1.678e06,
    places: [
      { id: 'mancha', name: 'Mancha', about: 'Mais fria que o resto, porque o campo magnético segura o calor', x: 0.468, y: 0.608, w: 0.07 },
      { id: 'par', name: 'Par de manchas', about: 'Costumam vir em pares, com polos magnéticos opostos', x: 0.345, y: 0.652, w: 0.07 },
      { id: 'norte', name: 'Mancha do norte', about: 'Com a penumbra em volta', x: 0.323, y: 0.297, w: 0.06 },
    ],
  },
  {
    group: 'Sol', id: 'sol-mancha', name: 'Mancha solar', about: 'De perto, pelo maior telescópio solar do mundo',
    source: 'deepzoom', tiles: 'planeta-sol-mancha', format: 'jpg', width: 3900, height: 3900, across: 3.072e04,
    places: [
      { id: 'umbra', name: 'Umbra', about: 'A parte escura ainda passa dos 3.000 °C; só parece preta pelo contraste', x: 0.5, y: 0.51, w: 0.3 },
      { id: 'penumbra', name: 'Penumbra', about: 'Fios de gás seguindo o campo magnético', x: 0.4, y: 0.26, w: 0.32 },
      { id: 'graos', name: 'Grânulos', about: 'Fora da mancha, o gás continua fervendo', x: 0.8, y: 0.75, w: 0.3 },
    ],
  },
  {
    group: 'Sol', id: 'sol-granulos', name: 'Grânulos', about: 'A superfície fervendo; cada célula é maior que a França',
    source: 'deepzoom', tiles: 'planeta-sol-granulos', format: 'jpg', width: 7320, height: 7320, across: 3.65e04,
    places: [
      { id: 'celula', name: 'Células', about: 'O gás quente sobe no meio de cada uma, esfria e desce pelas bordas escuras', x: 0.52, y: 0.47, w: 0.16 },
      { id: 'pontos', name: 'Pontos brilhantes', about: 'Marcas do campo magnético, que levam energia para a coroa', x: 0.5, y: 0.9, w: 0.2 },
    ],
  },
  {
    group: 'Sol', id: 'sol-regiao', name: 'Mar de grânulos', about: '82 mil km de superfície, com 18 km de detalhe',
    source: 'deepzoom', tiles: 'planeta-sol-regiao', format: 'jpg', width: 10000, height: 10000, across: 8.25e04,
    places: [
      { id: 'rede', name: 'Rede magnética', about: 'Pontos claros onde o campo magnético se junta, entre as células', x: 0.55, y: 0.46, w: 0.16 },
      { id: 'poro', name: 'Poro', about: 'Uma mancha pequena, que não chegou a crescer', x: 0.38, y: 0.737, w: 0.05 },
    ],
  },
  {
    group: 'Lua', id: 'polo-norte', name: 'Polo norte', about: '681 gigapixels da sonda LRO, com 2 metros por pixel',
    source: 'zoomify', tiles: 'lnpm_v2', format: 'jpg', width: 931070, height: 931070, across: 1862,
    places: [
      { id: 'polo', name: 'Polo norte', about: 'Há crateras aqui onde o Sol nunca bate no fundo', x: 0.5, y: 0.5, w: 0.16 },
      { id: 'karpinskiy', name: 'Karpinskiy', about: 'Fraturas no chão da cratera', x: 0.56152, y: 0.23151, w: 0.07324 },
      { id: 'pedra-rolando', name: 'Pedra que rolou', about: 'O rastro na montanha central da cratera Hayn', x: 0.91728, y: 0.54497, w: 0.00114 },
      { id: 'cratera-nova', name: 'Cratera nova', about: 'Com o material espalhado em volta ainda claro', x: 0.68666, y: 0.06297, w: 0.00229 },
      { id: 'rocha-derretida', name: 'Rocha derretida', about: 'Poça que o impacto derreteu e já endureceu', x: 0.88804, y: 0.20967, w: 0.00114 },
      { id: 'canais', name: 'Canais', about: 'Por onde escorreu a rocha derretida da cratera Anaxágoras', x: 0.44539, y: 0.76326, w: 0.00229 },
      { id: 'deslizamento', name: 'Deslizamento', about: 'Entulho no pé da parede da cratera Dugan J', x: 0.95138, y: 0.3533, w: 0.00114 },
      { id: 'vulcao', name: 'Vulcão', about: 'Complexo vulcânico Compton-Belkovich, raro por ser rico em sílica', x: 0.97179, y: 0.41855, w: 0.01831 },
      { id: 'dobra', name: 'Dobra no mar', about: 'Crista enrugada no Mar do Frio', x: 0.36354, y: 0.93781, w: 0.01831 },
    ],
  },
  {
    group: 'Lua', id: 'terra-se-pondo', name: 'Terra se pondo', about: 'Fotografada pela tripulação da Artemis II, em 6 de abril de 2026',
    source: 'deepzoom', tiles: 'art002e009288', format: 'jpg', width: 5568, height: 3712,
    places: [
      { id: 'terra', name: 'Terra', about: 'Sumindo atrás da Lua', x: 0.47, y: 0.355, w: 0.38 },
    ],
  },
  {
    group: 'Lua', id: 'lua-e-terra', name: 'Lua e Terra', about: 'O mesmo momento com a Lua de perto; a cratera grande é a Ohm',
    source: 'deepzoom', tiles: 'art002e009289', format: 'jpg', width: 5568, height: 3712,
    places: [
      { id: 'terra', name: 'Terra', about: 'Antes de se pôr', x: 0.47, y: 0.11, w: 0.25 },
    ],
  },
  {
    group: 'Lua', id: 'eclipse', name: 'Eclipse', about: 'A Lua cobrindo o Sol por quase 54 minutos, vista da Artemis II',
    source: 'deepzoom', tiles: 'art002e009301', format: 'jpg', width: 8256, height: 5504,
    places: [],
  },
  {
    group: 'Lua', id: 'orientale', name: 'Orientale', about: 'Bacia de impacto de quase 1.000 km, na Artemis II',
    source: 'deepzoom', tiles: 'art002e012090', format: 'jpg', width: 5568, height: 3712,
    places: [],
  },
  {
    group: 'Planetas', id: 'mercurio', name: 'Mercúrio', about: 'O lado que nenhuma sonda tinha visto, até a MESSENGER passar em 2008',
    source: 'deepzoom', tiles: 'planeta-mercurio-messenger', format: 'jpg', width: 4575, height: 4575, across: 5000,
    places: [
      { id: 'caloris', name: 'Caloris', about: 'Uma das maiores bacias de impacto do Sistema Solar, com 1.500 km', x: 0.6, y: 0.2, w: 0.42 },
      { id: 'raios', name: 'Cratera com raios', about: 'Material claro que um impacto recente espalhou', x: 0.785, y: 0.765, w: 0.24 },
      { id: 'sombra', name: 'Fim do dia', about: 'Com o Sol baixo, a sombra destaca o relevo', x: 0.2, y: 0.45, w: 0.26 },
    ],
  },
  {
    group: 'Planetas', id: 'mercurio-cores', name: 'Mercúrio em cores', about: 'Cores realçadas para separar os tipos de rocha; ao olho, seria cinza',
    source: 'deepzoom', tiles: 'planeta-mercurio-cores', format: 'jpg', width: 1920, height: 1080, across: 9311,
    places: [
      { id: 'caloris', name: 'Caloris', about: 'O bege é lava que encheu a bacia', x: 0.58, y: 0.14, w: 0.22 },
    ],
  },
  {
    group: 'Planetas', id: 'mercurio-mapa', name: 'Mercúrio aberto', about: 'O planeta inteiro num mapa, com cores realçadas, pela MESSENGER',
    source: 'deepzoom', tiles: 'planeta-mercurio-mapa', format: 'jpg', width: 23040, height: 11520, across: 1.533e04,
    places: [
      { id: 'caloris', name: 'Caloris', about: 'A bacia de 1.500 km, cheia de lava', x: 0.944, y: 0.165, w: 0.11 },
      { id: 'rachmaninoff', name: 'Rachmaninoff', about: 'Bacia com lava recente no meio; o amarelo ao lado é de uma explosão vulcânica', x: 0.667, y: 0.165, w: 0.07 },
      { id: 'hokusai', name: 'Hokusai', about: 'Os raios desta cratera cruzam meio planeta', x: 0.547, y: 0.092, w: 0.12 },
      { id: 'debussy', name: 'Debussy', about: 'O impacto jogou material claro para todo lado', x: 0.535, y: 0.344, w: 0.12 },
      { id: 'rembrandt', name: 'Rembrandt', about: 'Bacia de 700 km', x: 0.744, y: 0.342, w: 0.08 },
    ],
  },
  {
    group: 'Planetas', id: 'venus', name: 'Vênus', about: 'As nuvens de ácido sulfúrico, pela Mariner 10 em 1974, com contraste realçado',
    source: 'deepzoom', tiles: 'planeta-venus-mariner', format: 'jpg', width: 1095, height: 1096, across: 1.414e04,
    places: [],
  },
  {
    group: 'Planetas', id: 'venus-radar', name: 'Vênus sem nuvens', about: 'A superfície pelo radar da Magellan; a cor é a altitude, do azul (baixo) ao rosa (alto)',
    source: 'deepzoom', tiles: 'planeta-venus-radar', format: 'jpg', width: 4064, height: 4064, across: 1.21e04,
    places: [
      { id: 'maat', name: 'Maat Mons', about: 'O vulcão mais alto de Vênus, com cerca de 8 km', x: 0.626, y: 0.495, w: 0.14 },
      { id: 'artemis', name: 'Corona Ártemis', about: 'Um anel de fraturas com mais de 2.000 km', x: 0.21, y: 0.775, w: 0.3 },
      { id: 'latona', name: 'Corona Latona', about: 'Outro anel, à beira de um vale profundo', x: 0.427, y: 0.675, w: 0.16 },
      { id: 'tetis', name: 'Tétis', about: 'Planalto na ponta de Afrodite, o maior continente de Vênus', x: 0.12, y: 0.58, w: 0.24 },
    ],
  },
  {
    group: 'Planetas', id: 'terra', name: 'Terra', about: 'A Bolinha Azul, da Apollo 17, em 7 de dezembro de 1972',
    source: 'deepzoom', tiles: 'planeta-terra-apollo', format: 'jpg', width: 4579, height: 4579, across: 1.908e04,
    places: [
      { id: 'madagascar', name: 'Madagascar', about: 'Quase sem nuvens', x: 0.56, y: 0.455, w: 0.12 },
      { id: 'arabia', name: 'Mar Vermelho', about: 'Entre a África e a Arábia', x: 0.54, y: 0.24, w: 0.2 },
      { id: 'tempestades', name: 'Tempestades', about: 'Ciclones no oceano em volta da Antártida', x: 0.33, y: 0.64, w: 0.28 },
      { id: 'antartida', name: 'Antártida', about: 'No verão, com o Sol o dia inteiro', x: 0.54, y: 0.78, w: 0.4 },
    ],
  },
  {
    group: 'Planetas', id: 'terra-noite', name: 'Terra à noite', about: 'Iluminada só pela Lua, na Artemis II, em 2 de abril de 2026; o sul está para cima',
    source: 'deepzoom', tiles: 'planeta-terra-artemis', format: 'jpg', width: 5568, height: 3712, across: 2.436e04,
    places: [
      { id: 'saara', name: 'Saara', about: 'Com as luzes das cidades na costa', x: 0.33, y: 0.36, w: 0.24 },
      { id: 'aurora', name: 'Aurora', about: 'O verde na borda da atmosfera', x: 0.6, y: 0.045, w: 0.18 },
      { id: 'venus', name: 'Vênus', about: 'O ponto brilhante, na luz que a poeira entre os planetas reflete', x: 0.7, y: 0.6, w: 0.16 },
    ],
  },
  {
    group: 'Planetas', id: 'marte', name: 'Marte', about: 'Mil fotos das sondas Viking juntas numa só',
    source: 'deepzoom', tiles: 'planeta-marte-globo', format: 'jpg', width: 6787, height: 6787, across: 6779,
    places: [
      { id: 'marineris', name: 'Valles Marineris', about: 'Um cânion de 4.000 km, quase dez vezes o Grand Canyon', x: 0.4, y: 0.735, w: 0.56 },
      { id: 'polo', name: 'Polo norte', about: 'A calota de gelo, em espiral', x: 0.51, y: 0.045, w: 0.26 },
      { id: 'kasei', name: 'Kasei Valles', about: 'Canais abertos por enchentes gigantes, bilhões de anos atrás', x: 0.47, y: 0.44, w: 0.24 },
    ],
  },
  {
    group: 'Planetas', id: 'marte-chao', name: 'Marte, do chão', about: 'Mais de mil fotos do robô Curiosity, no fim de 2019',
    source: 'deepzoom', tiles: 'planeta-marte-panorama', format: 'jpg', width: 88797, height: 22958,
    places: [
      { id: 'rover', name: 'Curiosity', about: 'As costas do robô, com o gerador nuclear no meio', x: 0.7135, y: 0.112, w: 0.17 },
      { id: 'roda', name: 'Roda', about: 'Gasta por anos de pedra', x: 0.548, y: 0.237, w: 0.11 },
      { id: 'sharp', name: 'Monte Sharp', about: 'A montanha de 5 km no centro da cratera', x: 0.811, y: 0.03, w: 0.2 },
      { id: 'borda', name: 'Borda da cratera', about: 'A parede da cratera Gale, no horizonte', x: 0.306, y: 0.046, w: 0.18 },
      { id: 'areia', name: 'Areia escura', about: 'Ondas de areia no fundo do vale', x: 0.281, y: 0.105, w: 0.12 },
      { id: 'chao', name: 'Chão rachado', about: 'Lajes de pedra a poucos metros do robô', x: 0.055, y: 0.125, w: 0.09 },
      { id: 'rastros', name: 'Rastros', about: 'O caminho por onde ele veio', x: 0.636, y: 0.072, w: 0.045 },
    ],
  },
  {
    group: 'Planetas', id: 'jupiter', name: 'Júpiter', about: 'O retrato da Cassini, em dezembro de 2000, perto do que o olho veria',
    source: 'deepzoom', tiles: 'planeta-jupiter-cassini', format: 'jpg', width: 1920, height: 2400, across: 1.162e05,
    places: [
      { id: 'mancha', name: 'Grande Mancha Vermelha', about: 'Uma tempestade maior que a Terra', x: 0.51, y: 0.835, w: 0.42 },
      { id: 'turbulencia', name: 'Turbulência', about: 'As nuvens claras são tempestades com raios', x: 0.27, y: 0.775, w: 0.3 },
      { id: 'ovais', name: 'Ovais brancas', about: 'Tempestades menores, que duram anos', x: 0.35, y: 0.985, w: 0.3 },
    ],
  },
  {
    group: 'Planetas', id: 'jupiter-mapa', name: 'Júpiter aberto', about: 'O planeta inteiro num mapa, da Cassini e da Juno, montado por Björn Jónsson',
    source: 'deepzoom', tiles: 'planeta-jupiter-mapa', format: 'jpg', width: 14400, height: 7200, across: 4.492e05,
    places: [
      { id: 'mancha', name: 'Grande Mancha Vermelha', about: 'Com a esteira de turbulência à esquerda', x: 0.84, y: 0.312, w: 0.13 },
      { id: 'plumas', name: 'Plumas', about: 'Os vãos escuros entre as nuvens, perto do equador', x: 0.35, y: 0.245, w: 0.16 },
      { id: 'ovais', name: 'Colar de pérolas', about: 'Ovais brancas em fila', x: 0.75, y: 0.36, w: 0.14 },
      { id: 'norte', name: 'Rumo ao polo', about: 'As faixas somem e sobram redemoinhos', x: 0.4, y: 0.04, w: 0.16 },
    ],
  },
  {
    group: 'Planetas', id: 'mancha-vermelha', name: 'Mancha Vermelha', about: 'De perto, pela Juno, a 14 mil km das nuvens, em cor natural',
    source: 'deepzoom', tiles: 'planeta-jupiter-mancha', format: 'jpg', width: 1620, height: 1440,
    places: [],
  },
  {
    group: 'Planetas', id: 'saturno', name: 'Saturno', about: 'Cor natural, pela Cassini, em julho de 2008',
    source: 'deepzoom', tiles: 'planeta-saturno-cassini', format: 'jpg', width: 4613, height: 2233, across: 3.23e05,
    places: [
      { id: 'globo', name: 'Globo', about: 'Com os anéis quase de perfil', x: 0.5, y: 0.25, w: 0.42 },
      { id: 'aneis', name: 'Anéis', about: 'O vão escuro é a Divisão de Cassini', x: 0.2, y: 0.25, w: 0.26 },
      { id: 'tita', name: 'Titã', about: 'A maior lua, maior que Mercúrio', x: 0.085, y: 0.42, w: 0.09 },
    ],
  },
  {
    group: 'Planetas', id: 'saturno-eclipse', name: 'Saturno contra o Sol', about: 'A Cassini na sombra do planeta, em 19 de julho de 2013',
    source: 'deepzoom', tiles: 'planeta-saturno-eclipse', format: 'jpg', width: 9000, height: 3500, across: 6.516e05,
    places: [
      { id: 'terra', name: 'Terra', about: 'O pontinho azul somos nós, a 1,4 bilhão de km', x: 0.6141, y: 0.2811, w: 0.06 },
      { id: 'aneis', name: 'Anéis', about: 'Com o Sol por trás, a poeira aparece', x: 0.64, y: 0.205, w: 0.2 },
      { id: 'encelado', name: 'Encélado', about: 'A lua que solta os jatos de gelo do anel azul', x: 0.1531, y: 0.2265, w: 0.06 },
      { id: 'globo', name: 'Noite em Saturno', about: 'Iluminada pela luz que os anéis refletem', x: 0.5, y: 0.21, w: 0.24 },
    ],
  },
  {
    group: 'Planetas', id: 'urano', name: 'Urano', about: 'Pela Voyager 2, em 1986, a única sonda que já passou lá',
    source: 'deepzoom', tiles: 'planeta-urano-voyager', format: 'jpg', width: 1720, height: 1720, across: 6.35e04,
    places: [],
  },
  {
    group: 'Planetas', id: 'urano-webb', name: 'Urano no Webb', about: 'Em infravermelho, com galáxias ao fundo',
    source: 'deepzoom', tiles: 'planeta-urano-webb', format: 'jpg', width: 3771, height: 3189, across: 1.65e06,
    places: [
      { id: 'aneis', name: 'Anéis', about: 'Finos e escuros demais para a luz visível', x: 0.55, y: 0.511, w: 0.13 },
    ],
  },
  {
    group: 'Planetas', id: 'netuno', name: 'Netuno', about: 'Pela Voyager 2, em 1989; o azul real é mais claro',
    source: 'deepzoom', tiles: 'planeta-netuno-voyager', format: 'jpg', width: 2188, height: 2185, across: 5.97e04,
    places: [
      { id: 'mancha', name: 'Grande Mancha Escura', about: 'Uma tempestade do tamanho da Terra, que já sumiu', x: 0.53, y: 0.45, w: 0.42 },
      { id: 'scooter', name: 'Scooter', about: 'A nuvem veloz e, abaixo, a mancha escura menor', x: 0.18, y: 0.72, w: 0.26 },
    ],
  },
  {
    group: 'Planetas', id: 'netuno-webb', name: 'Netuno no Webb', about: 'Em infravermelho, com os anéis e algumas luas',
    source: 'deepzoom', tiles: 'planeta-netuno-webb', format: 'jpg', width: 1680, height: 1120, across: 2.7e05,
    places: [
      { id: 'aneis', name: 'Anéis', about: 'A melhor vista deles desde a Voyager 2', x: 0.5, y: 0.33, w: 0.52 },
    ],
  },
  {
    group: 'Planetas', id: 'plutao', name: 'Plutão', about: 'Pela New Horizons, em 2015, a única visita; cores realçadas',
    source: 'deepzoom', tiles: 'planeta-plutao', format: 'jpg', width: 5000, height: 5000, across: 2780,
    places: [
      { id: 'coracao', name: 'Coração', about: 'Sputnik Planitia, uma geleira de nitrogênio com mil quilômetros', x: 0.56, y: 0.5, w: 0.42 },
      { id: 'montanhas', name: 'Montanhas', about: 'Blocos de gelo de água, na beira da geleira', x: 0.47, y: 0.64, w: 0.16 },
      { id: 'cthulhu', name: 'Cthulhu', about: 'Região escura, tingida de vermelho por compostos orgânicos', x: 0.26, y: 0.69, w: 0.34 },
    ],
  },
  {
    group: 'Luas', id: 'fobos', name: 'Fobos', about: 'Lua de Marte, com só 22 km, pela sonda MRO',
    source: 'deepzoom', tiles: 'planeta-fobos', format: 'jpg', width: 3374, height: 3300, across: 22.9,
    places: [
      { id: 'stickney', name: 'Stickney', about: 'A cratera que quase quebrou a lua; o azulado é terreno mais novo', x: 0.82, y: 0.58, w: 0.36 },
      { id: 'sulcos', name: 'Sulcos', about: 'Ainda se discute de onde vieram', x: 0.66, y: 0.38, w: 0.24 },
    ],
  },
  {
    group: 'Luas', id: 'io', name: 'Io', about: 'Lua de Júpiter com centenas de vulcões ativos, pela Galileo',
    source: 'deepzoom', tiles: 'planeta-io', format: 'jpg', width: 2796, height: 2796, across: 3657,
    places: [
      { id: 'prometeu', name: 'Prometeu', about: 'Vulcão ativo, com o anel que a pluma deposita em volta', x: 0.35, y: 0.51, w: 0.18 },
      { id: 'culann', name: 'Culann', about: 'Outro vulcão; o vermelho é enxofre', x: 0.31, y: 0.67, w: 0.18 },
    ],
  },
  {
    group: 'Luas', id: 'europa', name: 'Europa', about: 'Lua de Júpiter com um oceano debaixo do gelo, em cor natural, pela Galileo',
    source: 'deepzoom', tiles: 'planeta-europa', format: 'jpg', width: 2300, height: 1700, across: 3368,
    places: [
      { id: 'rachaduras', name: 'Rachaduras', about: 'Linhas de milhares de quilômetros na crosta de gelo', x: 0.72, y: 0.3, w: 0.32 },
      { id: 'teia', name: 'Teia', about: 'Gelo quebrado e congelado de novo', x: 0.42, y: 0.25, w: 0.26 },
    ],
  },
  {
    group: 'Luas', id: 'ganimedes', name: 'Ganimedes', about: 'A maior lua do Sistema Solar, pela Juno, em 2021',
    source: 'deepzoom', tiles: 'planeta-ganimedes', format: 'jpg', width: 1625, height: 2524, across: 3946,
    places: [
      { id: 'tros', name: 'Tros', about: 'Cratera que espalhou gelo claro em raios', x: 0.68, y: 1.19, w: 0.55 },
      { id: 'sulcos', name: 'Sulcos', about: 'Faixas de crosta esticada', x: 0.32, y: 0.94, w: 0.4 },
    ],
  },
  {
    group: 'Luas', id: 'tita', name: 'Titã', about: 'Lua de Saturno em seis ângulos, em infravermelho, que atravessa a névoa; pela Cassini',
    source: 'deepzoom', tiles: 'planeta-tita', format: 'jpg', width: 5448, height: 3686, across: 1.98e04,
    places: [
      { id: 'dunas', name: 'Dunas', about: 'O marrom são campos de dunas, em volta do equador', x: 0.202, y: 0.19, w: 0.32 },
      { id: 'outro-lado', name: 'Outro lado', about: 'O terreno muda bastante de uma face para a outra', x: 0.202, y: 0.485, w: 0.32 },
    ],
  },
  {
    group: 'Luas', id: 'encelado', name: 'Encélado', about: 'Lua de Saturno que solta jatos de água, em cores realçadas, pela Cassini',
    source: 'deepzoom', tiles: 'planeta-encelado', format: 'jpg', width: 3237, height: 3812, across: 435,
    places: [
      { id: 'listras', name: 'Listras de tigre', about: 'As fendas de onde saem os jatos', x: 0.56, y: 0.97, w: 0.5 },
      { id: 'crateras', name: 'Crateras', about: 'O lado velho da superfície, amolecido', x: 0.66, y: 0.38, w: 0.32 },
    ],
  },
  {
    group: 'Luas', id: 'japeto', name: 'Jápeto', about: 'Lua de Saturno com um lado claro e outro escuro, em cores realçadas, pela Cassini',
    source: 'deepzoom', tiles: 'planeta-japeto', format: 'jpg', width: 4100, height: 4100, across: 1718,
    places: [
      { id: 'fronteira', name: 'Fronteira', about: 'Onde o escuro invade o gelo claro', x: 0.7, y: 0.4, w: 0.3 },
      { id: 'bacia', name: 'Bacia', about: 'Marca de um impacto, com 450 km', x: 0.43, y: 0.73, w: 0.38 },
    ],
  },
  {
    group: 'Luas', id: 'mimas', name: 'Mimas', about: 'Lua de Saturno, a "Estrela da Morte", pela Cassini',
    source: 'deepzoom', tiles: 'planeta-mimas', format: 'jpg', width: 2000, height: 2000, across: 501,
    places: [
      { id: 'herschel', name: 'Herschel', about: 'Cratera de 130 km numa lua de 396 km', x: 0.72, y: 0.435, w: 0.42 },
    ],
  },
  {
    group: 'Luas', id: 'tritao', name: 'Tritão', about: 'Lua de Netuno, pela Voyager 2, em 1989; gira ao contrário do planeta',
    source: 'deepzoom', tiles: 'planeta-tritao', format: 'jpg', width: 4500, height: 3500,
    places: [
      { id: 'polo', name: 'Calota polar', about: 'Os riscos escuros são poeira de gêiseres de nitrogênio', x: 0.58, y: 0.65, w: 0.36 },
      { id: 'melao', name: 'Casca de melão', about: 'Terreno enrugado que só existe aqui', x: 0.3, y: 0.24, w: 0.32 },
    ],
  },
  {
    group: 'Luas', id: 'caronte', name: 'Caronte', about: 'Lua com metade do tamanho de Plutão, pela New Horizons; cores realçadas',
    source: 'deepzoom', tiles: 'planeta-caronte', format: 'jpg', width: 2000, height: 2000, across: 1515,
    places: [
      { id: 'mordor', name: 'Mordor', about: 'A mancha no polo é gás que escapou de Plutão', x: 0.5, y: 0.15, w: 0.42 },
      { id: 'canions', name: 'Cânions', about: 'Uma rachadura que cruza a lua inteira', x: 0.48, y: 0.58, w: 0.5 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'cometa', name: 'Cometa 67P', about: 'O cometa em que uma sonda pousou, pela Rosetta',
    source: 'deepzoom', tiles: 'planeta-cometa-67p', format: 'jpg', width: 1024, height: 768, across: 5.43,
    places: [
      { id: 'pescoco', name: 'Pescoço', about: 'A parte lisa entre os dois lados, de onde saía mais gás', x: 0.55, y: 0.37, w: 0.32 },
      { id: 'lobo-maior', name: 'Lado maior', about: 'Eram dois cometas, que se juntaram devagar', x: 0.3, y: 0.24, w: 0.38 },
      { id: 'lobo-menor', name: 'Lado menor', about: 'O módulo Philae pousou deste lado', x: 0.79, y: 0.42, w: 0.36 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'cometa-jatos', name: 'Jatos do 67P', about: 'O cometa acordando perto do Sol',
    source: 'deepzoom', tiles: 'planeta-cometa-jatos', format: 'jpg', width: 1024, height: 1024, across: 13.4,
    places: [
      { id: 'nucleo', name: 'Núcleo', about: 'Gelo vira gás e leva a poeira junto', x: 0.59, y: 0.56, w: 0.46 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'bennu', name: 'Bennu', about: 'O asteroide inteiro num mapa, com 5 cm por pixel',
    source: 'deepzoom', tiles: 'planeta-bennu', format: 'jpg', width: 31417, height: 15709, across: 1.571,
    places: [
      { id: 'nightingale', name: 'Nightingale', about: 'Onde a sonda colheu a amostra que trouxe para a Terra', x: 0.1194, y: 0.0944, w: 0.03 },
      { id: 'pedra', name: 'A maior pedra', about: 'Benben, com 58 m', x: 0.353, y: 0.379, w: 0.05 },
      { id: 'cratera', name: 'Cratera', about: 'Os impactos aqui fazem buracos rasos, porque o chão é solto', x: 0.905, y: 0.36, w: 0.09 },
      { id: 'equador', name: 'Cinturão', about: 'O giro rápido empurra o material para o equador', x: 0.37, y: 0.25, w: 0.12 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'lutetia', name: 'Lutetia', about: 'Asteroide de 120 km, pela Rosetta',
    source: 'deepzoom', tiles: 'planeta-lutetia', format: 'jpg', width: 2103, height: 2078, across: 126,
    places: [
      { id: 'sombra', name: 'Entre luz e sombra', about: 'Crateras fundas na beira da noite', x: 0.5, y: 0.5, w: 0.3 },
      { id: 'norte', name: 'Norte', about: 'Coberto por uma camada de pó', x: 0.5, y: 0.15, w: 0.4 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'ceres', name: 'Ceres', about: 'O maior corpo do cinturão de asteroides, pela Dawn',
    source: 'deepzoom', tiles: 'planeta-ceres', format: 'jpg', width: 13000, height: 13000, across: 946,
    places: [
      { id: 'occator', name: 'Occator', about: 'As manchas claras são sal deixado por água que subiu do fundo', x: 0.5, y: 0.497, w: 0.13 },
      { id: 'kerwan', name: 'Crateras', about: 'Quase não há crateras gigantes: o gelo do chão foi desmanchando as antigas', x: 0.25, y: 0.25, w: 0.2 },
      { id: 'sul', name: 'Polo sul', about: 'Urvara e Yalode, as maiores bacias', x: 0.58, y: 0.93, w: 0.3 },
    ],
  },
  {
    group: 'Asteroides e cometas', id: 'occator', name: 'Occator', about: 'A cratera das luzes de Ceres',
    source: 'deepzoom', tiles: 'planeta-occator', format: 'jpg', width: 7702, height: 7702, across: 269.6,
    places: [
      { id: 'cerealia', name: 'Cerealia', about: 'Um domo de sal no fundo da cratera', x: 0.525, y: 0.5, w: 0.1 },
      { id: 'vinalia', name: 'Vinalia', about: 'Sal mais espalhado e mais fino', x: 0.61, y: 0.485, w: 0.1 },
      { id: 'beirada', name: 'Beirada', about: 'Paredes que desmoronaram em degraus', x: 0.37, y: 0.42, w: 0.14 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-mercurio', name: 'Mercúrio', about: 'Em cores realçadas, pela MESSENGER',
    source: 'globo', tiles: 'globo-mercurio', format: 'jpg', width: 8192, height: 4096, across: 1.533e04, face: 0.6,
    places: [
      { id: 'caloris', name: 'Caloris', about: 'A bacia de 1.500 km, cheia de lava', x: 0.944, y: 0.165, w: 0.16 },
      { id: 'debussy', name: 'Debussy', about: 'O impacto jogou material claro para todo lado', x: 0.535, y: 0.344, w: 0.16 },
      { id: 'hokusai', name: 'Hokusai', about: 'Os raios desta cratera cruzam meio planeta', x: 0.547, y: 0.092, w: 0.18 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-venus', name: 'Vênus', about: 'Sem as nuvens, pelo radar da Magellan',
    source: 'globo', tiles: 'globo-venus', format: 'jpg', width: 8192, height: 4096, across: 3.802e04, face: 0.5,
    places: [
      { id: 'maxwell', name: 'Montes Maxwell', about: 'Mais altos que o Everest, com 11 km', x: 0.5083, y: 0.0694, w: 0.12 },
      { id: 'aphrodite', name: 'Aphrodite', about: 'Um planalto do tamanho da África', x: 0.7778, y: 0.2722, w: 0.3 },
      { id: 'maat', name: 'Maat Mons', about: 'Vulcão que mudou de forma em 1991, sinal de erupção', x: 0.0406, y: 0.2486, w: 0.1 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-terra', name: 'Terra', about: 'Sem nuvens',
    source: 'globo', tiles: 'globo-terra', format: 'jpg', width: 8192, height: 4096, across: 4.003e04, face: 0.3611,
    places: [
      { id: 'amazonia', name: 'Amazônia', x: 0.3306, y: 0.2611, w: 0.14 },
      { id: 'saara', name: 'Saara', x: 0.5278, y: 0.1889, w: 0.18 },
      { id: 'himalaia', name: 'Himalaia', about: 'A muralha entre a Índia e o Tibete', x: 0.7389, y: 0.1667, w: 0.12 },
      { id: 'andes', name: 'Andes', about: 'A cordilheira mais longa do mundo', x: 0.3083, y: 0.3194, w: 0.16 },
      { id: 'groenlandia', name: 'Groenlândia', x: 0.3889, y: 0.05, w: 0.14 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-lua', name: 'Lua', about: 'Os dois lados, pela LRO',
    source: 'globo', tiles: 'globo-lua', format: 'jpg', width: 8192, height: 4096, across: 1.092e04, face: 0.5,
    places: [
      { id: 'tycho', name: 'Tycho', about: 'A cratera dos raios, que se vê a olho nu', x: 0.4689, y: 0.3703, w: 0.1 },
      { id: 'copernico', name: 'Copérnico', about: '93 km, com terraços', x: 0.4442, y: 0.2233, w: 0.07 },
      { id: 'tranquilidade', name: 'Mar da Tranquilidade', about: 'Onde a Apollo 11 pousou', x: 0.5861, y: 0.2264, w: 0.13 },
      { id: 'orientale', name: 'Orientale', about: 'Alvo de três anéis, na beirada do lado visível', x: 0.2422, y: 0.3039, w: 0.14 },
      { id: 'oculto', name: 'Lado oculto', about: 'Quase sem mares; a crosta é mais grossa', x: 0.0, y: 0.25, w: 0.3 },
      { id: 'tsiolkovsky', name: 'Tsiolkovsky', about: 'Fundo escuro de lava, raro deste lado', x: 0.8586, y: 0.3067, w: 0.08 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-marte', name: 'Marte', about: 'O planeta vermelho inteiro',
    source: 'globo', tiles: 'globo-marte', format: 'jpg', width: 8192, height: 4096, across: 2.134e04, face: 0.32,
    places: [
      { id: 'olimpo', name: 'Monte Olimpo', about: 'O maior vulcão conhecido, com 22 km de altura', x: 0.1283, y: 0.1982, w: 0.08 },
      { id: 'valles', name: 'Valles Marineris', about: 'Um cânion do comprimento do Brasil', x: 0.3111, y: 0.2806, w: 0.2 },
      { id: 'tharsis', name: 'Três vulcões', about: 'Ascraeus, Pavonis e Arsia, em fila', x: 0.1889, y: 0.2472, w: 0.12 },
      { id: 'hellas', name: 'Hellas', about: 'Bacia de impacto de 2.300 km e 7 km de fundo', x: 0.6944, y: 0.3667, w: 0.16 },
      { id: 'syrtis', name: 'Syrtis Major', about: 'A primeira marca vista em outro planeta, em 1659', x: 0.6931, y: 0.2267, w: 0.14 },
      { id: 'gale', name: 'Cratera Gale', about: 'Onde o Curiosity anda desde 2012', x: 0.8828, y: 0.265, w: 0.04 },
      { id: 'polo', name: 'Polo norte', about: 'Gelo de água, com gelo seco no inverno', x: 0.5, y: 0.0111, w: 0.12 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-jupiter', name: 'Júpiter', about: 'Cor natural, da Cassini e da Juno',
    source: 'globo', tiles: 'globo-jupiter', format: 'jpg', width: 8192, height: 4096, across: 4.492e05, face: 0.8,
    places: [
      { id: 'mancha', name: 'Grande Mancha Vermelha', about: 'Com a esteira de turbulência à esquerda', x: 0.84, y: 0.312, w: 0.13 },
      { id: 'plumas', name: 'Plumas', about: 'Os vãos escuros entre as nuvens, perto do equador', x: 0.35, y: 0.245, w: 0.16 },
      { id: 'norte', name: 'Rumo ao polo', about: 'As faixas somem e sobram redemoinhos', x: 0.4, y: 0.05, w: 0.16 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-io', name: 'Io', about: 'O mundo com mais vulcões, pela Galileo e pela Voyager',
    source: 'globo', tiles: 'globo-io', format: 'jpg', width: 8192, height: 4096, across: 11445, face: 0.76,
    places: [
      { id: 'pele', name: 'Pele', about: 'O anel vermelho é enxofre que o vulcão joga a 300 km de altura', x: 0.795, y: 0.302, w: 0.16 },
      { id: 'loki', name: 'Loki', about: 'O maior lago de lava conhecido, com 200 km', x: 0.64, y: 0.214, w: 0.08 },
      { id: 'prometeu', name: 'Prometeu', about: 'Um vulcão que não para desde que foi descoberto', x: 0.072, y: 0.254, w: 0.09 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-europa', name: 'Europa', about: 'Gelo por cima, oceano por baixo',
    source: 'globo', tiles: 'globo-europa', format: 'jpg', width: 8192, height: 4096, across: 9807, face: 0.36,
    places: [
      { id: 'linhas', name: 'Linhas', about: 'Rachaduras de milhares de quilômetros no gelo', x: 0.42, y: 0.16, w: 0.22 },
      { id: 'conamara', name: 'Conamara', about: 'Placas de gelo que quebraram, giraram e congelaram de novo', x: 0.242, y: 0.223, w: 0.08 },
      { id: 'pwyll', name: 'Pwyll', about: 'Cratera jovem, de raios claros', x: 0.247, y: 0.319, w: 0.14 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-encelado', name: 'Encélado', about: 'A lua de Saturno que solta água no espaço',
    source: 'globo', tiles: 'globo-encelado', format: 'jpg', width: 8192, height: 4096, across: 1583, face: 0.3,
    places: [
      { id: 'tigre', name: 'Listras de tigre', about: 'Rachaduras de onde saem os jatos de água, no polo sul', x: 0.55, y: 0.485, w: 0.24 },
      { id: 'boneco', name: 'Boneco de neve', about: 'Três crateras encostadas', x: 0.44, y: 0.125, w: 0.09 },
      { id: 'fraturas', name: 'Fraturas', about: 'O gelo se quebra e se refaz', x: 0.22, y: 0.2, w: 0.2 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-dione', name: 'Dione', about: 'Lua de Saturno, com penhascos de gelo',
    source: 'globo', tiles: 'globo-dione', format: 'jpg', width: 8192, height: 4096, across: 3527, face: 0.3,
    places: [
      { id: 'penhascos', name: 'Penhascos', about: 'De longe pareciam fumaça; são paredes de gelo de centenas de metros', x: 0.17, y: 0.24, w: 0.26 },
      { id: 'claro', name: 'Lado claro', about: 'Pintado pelo gelo que Encélado solta', x: 0.8, y: 0.16, w: 0.26 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-japeto', name: 'Jápeto', about: 'Metade carvão, metade neve',
    source: 'globo', tiles: 'globo-japeto', format: 'jpg', width: 8192, height: 4096, across: 4615, face: 0.44,
    places: [
      { id: 'fronteira', name: 'Fronteira', about: 'Onde o escuro invade o gelo claro', x: 0.4, y: 0.24, w: 0.24 },
      { id: 'bacia', name: 'Bacia', about: 'Marca de um impacto', x: 0.27, y: 0.375, w: 0.22 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-tritao', name: 'Tritão', about: 'Lua de Netuno, vista uma vez só; o norte estava no escuro',
    source: 'globo', tiles: 'globo-tritao', format: 'jpg', width: 8192, height: 4096, across: 8504, face: 0.47, tilt: 0.3,
    places: [
      { id: 'calota', name: 'Calota polar', about: 'Nitrogênio congelado, com riscos escuros de gêiseres', x: 0.48, y: 0.35, w: 0.2 },
      { id: 'melao', name: 'Casca de melão', about: 'Terreno enrugado que só existe aqui', x: 0.42, y: 0.18, w: 0.16 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-plutao', name: 'Plutão', about: 'Com o coração; o sul estava na noite',
    source: 'globo', tiles: 'globo-plutao', format: 'jpg', width: 5926, height: 2963, across: 7468, face: 0.49,
    places: [
      { id: 'coracao', name: 'Sputnik', about: 'Geleira de nitrogênio, a metade esquerda do coração', x: 0.485, y: 0.18, w: 0.17 },
      { id: 'escuro', name: 'Mancha escura', about: 'Coberta de compostos que a luz do Sol escureceu', x: 0.32, y: 0.26, w: 0.22 },
    ],
  },
  {
    group: 'Globos 3D', id: 'globo-bennu', name: 'Bennu', about: 'Com a forma de verdade, medida a laser',
    source: 'globo', tiles: 'globo-bennu', format: 'jpg', width: 8192, height: 4096, across: 1.571, face: 0.35, shape: '/globos/bennu.png',
    places: [
      { id: 'nightingale', name: 'Nightingale', about: 'Onde a sonda colheu a amostra que trouxe para a Terra', x: 0.1194, y: 0.0944, w: 0.12 },
      { id: 'pedra', name: 'A maior pedra', about: 'Benben, com 58 m', x: 0.353, y: 0.379, w: 0.12 },
      { id: 'cratera', name: 'Cratera', about: 'Os impactos aqui fazem buracos rasos, porque o chão é solto', x: 0.905, y: 0.36, w: 0.12 },
      { id: 'equador', name: 'Cinturão', about: 'O giro rápido empurra o material para o equador', x: 0.37, y: 0.25, w: 0.12 },
    ],
  },
]

/** Largura da vista que mostra a imagem inteira; um globo fica com uma folga em volta. */
export const wholeWidth = (p: Picture | null, aspect: number) => (p?.source === 'globo' ? 0.324 * Math.max(1, aspect) : Math.max(1, p ? (p.height / p.width) * aspect : 1))

/** Níveis de zoom de uma imagem cortada; no `max` ela está em tamanho real. */
export function levels(p: Picture) {
  const size = Math.max(p.width, p.height)
  return p.source === 'deepzoom' ? { min: 8, max: Math.ceil(Math.log2(size)) } : { min: 0, max: Math.ceil(Math.log2(size / 256)) }
}

export function tileUrl(p: Picture, level: number, column: number, row: number) {
  if (p.source === 'deepzoom') return `/tiles/${p.tiles}/${level}/${column}_${row}.${p.format}`
  // O Zoomify guarda os tiles em pastas de 256, contados desde o nível mais baixo.
  const { max } = levels(p)
  const across = (size: number, level: number) => Math.ceil(size / 2 ** (max - level) / 256)
  let before = row * across(p.width, level) + column
  for (let l = 0; l < level; l++) before += across(p.width, l) * across(p.height, l)
  return `/tiles/${p.tiles}/TileGroup${Math.floor(before / 256)}/${level}-${column}-${row}.jpg`
}

export async function loadSaved(): Promise<Saved[]> {
  const res = await fetch('/api/places')
  if (!res.ok) throw new Error(`lugares guardados: ${res.status}`)
  return res.json()
}

/** Relê antes de gravar: outra janela pode ter mudado a lista. */
export async function changeSaved(change: (list: Saved[]) => Saved[]) {
  const list = change(await loadSaved())
  const res = await fetch('/api/places', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(list) })
  if (!res.ok) throw new Error(`lugares guardados: ${res.status}`)
  return list
}
