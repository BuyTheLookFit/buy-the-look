export interface Product {
  id: string;
  name: string;
  brand: string;
  price: string;
  imageUrl: string;
  productUrl: string;
  platform: "myntra" | "ajio" | "nykaa" | "amazon" | "other";
  category?: string;
}

export interface Look {
  id: string;
  creatorName: string;
  title: string;
  description?: string;
  outfitImageUrl: string;
  products: Product[];
  createdAt: string;
  slug: string;
}

export interface ScrapedProduct {
  name: string;
  brand: string;
  price: string;
  imageUrl: string;
  platform: Product["platform"];
}
