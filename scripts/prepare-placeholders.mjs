import fs from "node:fs/promises";
const products = JSON.parse(
  await fs.readFile("src/data/products.json", "utf8"),
);
await fs.mkdir("public/products", { recursive: true });
for (const [i, p] of products.entries()) {
  const color = ["#e4ece6", "#e4eaf1", "#eee7e0", "#e8e4ed"][i % 4];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000"><rect width="800" height="1000" fill="${color}"/><g fill="none" stroke="#8b9b91" stroke-width="3"><rect x="240" y="350" width="320" height="310" rx="12"/><path d="M320 350v-65a80 80 0 0 1 160 0v65"/><path d="M260 375h280"/></g><text x="400" y="755" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" fill="#52675b">Ảnh sản phẩm đang cập nhật</text><text x="400" y="805" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#52675b">${p.name.replace(/&/g, "&amp;")}</text></svg>`;
  await fs.writeFile(`public/products/${p.id}-placeholder.svg`, svg);
  p.images = [`/products/${p.id}-placeholder.svg`];
  p.imageStatus = "pending-official-source";
}
await fs.writeFile("src/data/products.json", JSON.stringify(products, null, 2));
