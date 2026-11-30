import type { TextSplit } from "@/components/motion/reveal-text";

type TransitChapter = {
  id: string;
  number: string;
  label: string;
  title: string | readonly string[];
  split: TextSplit;
  body: string;
  note?: string;
};

export const transitChapters = [
  {
    id: "aproximacao",
    number: "02",
    label: "Aproximação",
    title: "De perto.",
    split: "characters",
    body: "O acabamento verde militar, o logotipo Stanley e o anel metálico em detalhe.",
  },
  {
    id: "desmontagem",
    number: "03",
    label: "Desmontagem",
    title: ["A tampa", "se separa."],
    split: "lines",
    body: "A tampa Flip Top se afasta do corpo para revelar a relação entre as duas peças.",
    note: "Separação ilustrativa com geometria aproximada.",
  },
  {
    id: "interior",
    number: "04",
    label: "Estrutura interna",
    title: ["Inside the", "Transit."],
    split: "lines",
    body: "Entre as paredes de aço inoxidável, o vácuo reduz a transferência de calor.",
    note: "Corte conceitual fora de escala, sem validação técnica.",
  },
  {
    id: "termica",
    number: "05",
    label: "Experiência térmica",
    title: ["Quente.", "Frio."],
    split: "lines",
    body: "A Transit Flip Top é compatível com bebidas quentes e frias. A luz muda para representar os dois usos.",
    note: "Vapor e iluminação ilustrativos.",
  },
  {
    id: "reconstrucao",
    number: "06",
    label: "Reconstrução",
    title: "De volta à forma.",
    split: "words",
    body: "A tampa retorna ao corpo. A caneca de 473 ml volta à forma da abertura.",
  },
] as const satisfies readonly TransitChapter[];

export const insideLegend = ["Parede externa", "Isolamento a vácuo", "Parede interna"];
