import type { TextSplit } from "@/components/motion/reveal-text";

type TransitChapter = {
  id: string;
  start: number;
  label: string;
  title: string | readonly string[];
  split: TextSplit;
  body: string;
  note?: string;
};

export const transitChapters = [
  {
    id: "apresentacao",
    start: 0,
    label: "Apresentação",
    title: ["Da forma", "ao detalhe."],
    split: "lines",
    body: "A Transit Flip Top reúne aço inoxidável, acabamento verde militar e 473 ml em um perfil compacto.",
  },
  {
    id: "desmontagem",
    start: 0.13,
    label: "Desmontagem",
    title: ["A tampa", "se separa."],
    split: "lines",
    body: "A tampa sobe pelo eixo do encaixe e deixa a abertura da caneca à vista.",
  },
  {
    id: "vista-explodida",
    start: 0.285,
    label: "Vista explodida",
    title: ["Peças em", "perspectiva."],
    split: "lines",
    body: "A tampa ganha espaço acima do corpo. O aro metálico acompanha a abertura da caneca.",
  },
  {
    id: "identificacao",
    start: 0.43,
    label: "Identificação técnica",
    title: ["Tampa, aro", "e corpo."],
    split: "lines",
    body: "A aba Flip Top articula na tampa. O aro contorna a abertura do corpo de aço inoxidável.",
  },
  {
    id: "interior",
    start: 0.585,
    label: "Estrutura interna",
    title: ["Inside the", "Transit."],
    split: "lines",
    body: "Entre as paredes de aço inoxidável, o isolamento a vácuo reduz a transferência de calor.",
    note: "Corte ilustrativo, fora de escala.",
  },
  {
    id: "reconstrucao",
    start: 0.745,
    label: "Reconstrução",
    title: ["De volta", "ao encaixe."],
    split: "lines",
    body: "O corpo volta à posição inicial. A tampa se alinha à abertura e retorna à posição fechada.",
  },
  {
    id: "funcionamento",
    start: 0.9,
    label: "Funcionamento",
    title: ["Flip Top", "em ação."],
    split: "lines",
    body: "A aba articulada se levanta e libera o acesso à abertura de bebida.",
    note: "Movimento ilustrativo.",
  },
] as const satisfies readonly TransitChapter[];

export const insideLegend = ["Parede externa", "Isolamento a vácuo", "Parede interna"];

export const filmCallouts = [
  { id: "lid", label: "Tampa Flip Top" },
  { id: "rim", label: "Aro metálico" },
  { id: "body", label: "Corpo em aço" },
  { id: "liner", label: "Parede interna" },
  { id: "vacuum", label: "Isolamento a vácuo" },
] as const;
