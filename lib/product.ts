type ProductPhoto = {
  id: "frente" | "perfil" | "tampa";
  src: `/${string}`;
  alt: string;
  caption: string;
};

export type HeroProduct = {
  brand: string;
  name: string;
  title: readonly [string, string];
  model: string;
  capacity: string;
  color: string;
  photos: readonly [ProductPhoto, ...ProductPhoto[]];
};

type TechnicalProduct = HeroProduct & {
  material: string;
  dimensions: string;
  weight: string;
  features: readonly string[];
};

export const transit = {
  brand: "Stanley",
  name: "Transit Flip Top Mug",
  title: ["Transit", "Flip Top"],
  model: "100000104857",
  capacity: "473 ml",
  color: "Verde militar",
  material: "Aço inoxidável",
  dimensions: "22,6 × 6,8 cm",
  weight: "Aprox. 350 g",
  features: [
    "Para bebidas quentes e frias",
    "Isolamento a vácuo",
    "Design à prova de vazamentos",
    "Livre de BPA",
    "Pode ir à lava-louças",
  ],
  photos: [
    { id: "frente", src: "/produto/frente.webp", alt: "Vista frontal da caneca verde com o logotipo Stanley", caption: "Vista frontal" },
    { id: "perfil", src: "/produto/perfil.webp", alt: "Vista em ângulo da caneca Stanley com a tampa fechada", caption: "Vista em ângulo" },
    { id: "tampa", src: "/produto/tampa.webp", alt: "Detalhe da tampa Flip Top e do anel metálico", caption: "Tampa Flip Top" },
  ],
} as const satisfies TechnicalProduct;
