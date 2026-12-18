import Image from "next/image";
import Link from "next/link";
import { formatINR, type Product } from "@/lib/schemas";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const coverImage = product.images[0];

  return (
    <article className="group flex flex-col">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface"
      >
        {coverImage ? (
          <Image
            src={coverImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition duration-500 group-hover:scale-[1.03] ${
              !product.inStock ? "opacity-75 grayscale-[20%]" : ""
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-muted">
            Zinnorraa
          </div>
        )}

        {!product.inStock && (
          <span className="absolute left-3 top-3 rounded-full bg-foreground/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-card">
            Sold out
          </span>
        )}
      </Link>

      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-1">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
            {product.category}
          </p>
          <h3 className="mt-1 font-serif text-xl leading-snug text-foreground">
            <Link
              href={`/product/${product.slug}`}
              className="transition group-hover:text-accent-hover"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-1 flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">
            {formatINR(product.price)}
          </p>
          {!product.inStock && (
            <span className="text-xs font-medium text-muted">Sold out</span>
          )}
        </div>
      </div>
    </article>
  );
}
