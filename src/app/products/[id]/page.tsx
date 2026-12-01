import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/products";
import AddToCartButton from "@/components/add-to-cart-button";
import UiIcon from "@/components/ui-icon";

type Props = {
  params: Promise<{ id: string }>;
};

export default function ProductDetailsPage({ params }: Props) {
  return (
    <Suspense
      fallback={<ProductDetailsSkeleton />}
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}

function ProductDetailsSkeleton() {
  return (
    <section
      className="section container"
      aria-busy="true"
      aria-label="Loading product details"
    >
      <span className="skeleton skeleton-back-link" />
      <div className="details-layout">
        <div className="skeleton details-image details-skeleton-image" />
        <div className="details-info details-skeleton-info">
          <span className="skeleton skeleton-line skeleton-detail-brand" />
          <span className="skeleton skeleton-line skeleton-detail-title" />
          <span className="skeleton skeleton-line skeleton-detail-number" />
          <span className="skeleton skeleton-line skeleton-detail-price" />
          <div className="details-skeleton-table">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index}>
                <span className="skeleton skeleton-line skeleton-detail-label" />
                <span className="skeleton skeleton-line skeleton-detail-value" />
              </div>
            ))}
          </div>
          <span className="skeleton skeleton-detail-button" />
        </div>
      </div>
    </section>
  );
}

async function ProductDetailsContent({ params }: Props) {
  const { id } = await params;

  const product = await getProduct(id);

  if (!product) notFound();

  const formatPrice = (price: number | null) =>
    price != null
      ? `₱${Number(price).toLocaleString("en-PH", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "Price on request";

  return (
    <section className="section container">
      <Link href="/products" className="back-link">
        <UiIcon name="arrow-right" size={15} />
        Back to Products
      </Link>

      <div className="details-layout">
        <div className="details-image">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.product_name ?? "Product"}
            />
          ) : (
            <span>No image available</span>
          )}
        </div>

        <div className="details-info">
          <p className="eyebrow">{product.brand || "CTRLA"}</p>
          <h1>{product.product_name || "Unnamed Product"}</h1>

          <p className="product-number">
            <UiIcon name="tag" size={14} />
            Item No. {product.item_number}
          </p>

          <div className="details-prices">
            <p className="details-price">
              <span>Selling price</span>
              <strong>{formatPrice(product.selling_price)}</strong>
            </p>
            <p className="details-online-price">
              <span>Price online</span>
              <strong>{formatPrice(product.online_price)}</strong>
            </p>
          </div>

          <div className="details-table">
            <div>
              <span><UiIcon name="tag" size={15} /> Brand</span>
              <strong>{product.brand || "—"}</strong>
            </div>
            <div>
              <span><UiIcon name="box" size={15} /> Unit</span>
              <strong>{product.unit || "—"}</strong>
            </div>
            <div>
              <span><UiIcon name="box" size={15} /> Stock</span>
              <strong>
                {product.quantity != null && product.quantity <= 0
                  ? "No stock available"
                  : product.quantity ?? "—"}
              </strong>
            </div>
          </div>

          <Link
            href={`/inquiries?item=${encodeURIComponent(product.item_number)}`}
            className="button button-dark inquiry-button"
          >
            <UiIcon name="mail" size={16} />
            Inquire About This Product
          </Link>
          <AddToCartButton
            product={{
              itemNumber: product.item_number,
              name: product.product_name ?? "",
              brand: product.brand ?? "",
              sellingPrice: product.selling_price,
            }}
          />
        </div>
      </div>
    </section>
  );
}