import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit product · Admin" };

export default async function EditProductPage({ params }) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="font-display text-3xl">Product not found</h1>
        <p className="mt-3 text-[0.9rem] text-muted">
          It may have been deleted from the catalogue.
        </p>
        <Link href="/admin/products" className="btn btn-primary mt-7">
          Back to products
        </Link>
      </div>
    );
  }

  return <ProductForm product={product} />;
}
