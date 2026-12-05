import raw from "@/data/products.json";
export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  material: string;
  price: number;
  images: string[];
  imageStatus?: string;
  previousImages?: string[];
  source: string;
  description: string;
  size: string;
  featured: boolean;
  uses: string[];
};
export const products = raw as Product[];
export const categories: Record<string, string> = {
  tote: "Túi tote",
  crossbody: "Túi đeo chéo",
  laptop: "Túi laptop",
  accessory: "Ví & phụ kiện",
};
export const materials: Record<string, string> = {
  "nylon-ep": "Nylon ép",
  "nylon-det": "Nylon dệt",
  banner: "Banner tái sử dụng",
};
export const money = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);
export const care =
  "Làm sạch nhẹ bằng tay, tránh nước nóng, máy sấy và chất tẩy mạnh. Để khô tự nhiên ở nơi thoáng mát.";
export const customModels = [
  {
    id: "tote",
    name: "Tote đa dụng",
    image: "tote-true-colors-bird",
    preview: "/editorial/custom-tote.webp",
    materials: ["nylon-ep", "banner"],
    base: 350000,
  },
  {
    id: "pouch",
    name: "Ví phụ kiện",
    image: "wave-pouch",
    preview: "/editorial/custom-pouch.webp",
    materials: ["nylon-ep", "nylon-det"],
    base: 180000,
  },
];
export function customPreviewImage(
  model: string,
  material: string,
  color: string,
) {
  const design = customModels.find((item) => item.id === model);
  if (
    !design ||
    !design.materials.includes(material) ||
    !["ocean", "earth", "mono"].includes(color)
  ) {
    return design?.preview || customModels[0].preview;
  }
  return "/editorial/custom-" + model + "-" + material + "-" + color + ".webp";
}
export function customPrice(model: string, material: string) {
  const m = customModels.find((x) => x.id === model);
  if (!m || !m.materials.includes(material))
    throw Error("Cấu hình vật liệu không phù hợp.");
  return (
    m.base +
    (material === "nylon-det" ? 50000 : material === "banner" ? 30000 : 0)
  );
}
