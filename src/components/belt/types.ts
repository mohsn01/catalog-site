export type BeltProduct = {
  id: string;
  slug: string;
  title: string;
  price: number;
  specs: string | null;
  images: { path: string }[];
};
