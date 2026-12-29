import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/schemas";

interface ProductCardProps {
  product: Product;
  eager?: boolean;
}

export function ProductCard({ product, eager = false }: ProductCardProps) {
  const coverImage = product.images[0];

  return (
    <article>
      <Link href={`/product/${product.slug}`} className="group block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-surface">
          {coverImage && (
            <Image
              src={coverImage}
              alt={product.name}
              fill
              loading={eager ? "eager" : "lazy"}
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 270px"
              className={`object-cover transition duration-500 group-hover:scale-[1.03] ${
                product.inStock ? "" : "opacity-75 grayscale-[20%]"
              }`}
            />
          )}
          {!product.inStock && (
            <span className="badge absolute left-2 top-2 bg-foreground/90 text-card">
              Sold out
            </span>
          )}
        </div>
        <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
          {product.category}
        </p>
        <h3 className="mt-1 font-serif text-lg leading-snug transition group-hover:text-accent-hover sm:text-xl">
          {product.name}
        </h3>
        <p className="mt-1 text-sm font-medium">{formatINR(product.price)}</p>
      </Link>
    </article>
  );
}
