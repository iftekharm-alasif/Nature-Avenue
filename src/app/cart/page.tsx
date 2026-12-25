
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingCart,
} from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function CartPage() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [clearCartDialogOpen, setClearCartDialogOpen] =
    useState(false);

  const subtotal = cartItems.reduce((total, item) => {
    const price =
      item.product.discountPrice ?? item.product.price;

    return total + price * item.quantity;
  }, 0);

  const deliveryCharge = cartItems.length > 0 ? 60 : 0;
  const total = subtotal + deliveryCharge;

  const handleRemove = () => {
    if (!selectedProduct) return;

    removeFromCart(selectedProduct.id);
    setDialogOpen(false);
    setSelectedProduct(null);
  };

  const handleClearCart = () => {
    clearCart();
    setClearCartDialogOpen(false);
  };

  if (cartItems.length === 0) {
    return (
      <main className="min-h-[70vh] bg-[#FAF8F2] px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E8E5DC]">
            <ShoppingBag size={42} className="text-[#1B4332]" />
          </div>

          <h1 className="mt-6 text-3xl font-bold text-[#1B4332]">
            Your Cart is Empty
          </h1>

          <p className="mt-3 text-gray-600">
            Looks like you haven't added anything to your cart yet.
            Explore our fresh grocery collection!
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#1B4332] px-7 py-3 font-semibold text-white transition hover:bg-[#285C45]"
          >
            <ShoppingCart size={19} />
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F2] px-4 py-12">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10">
          <Link
            href="/shop"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#1B4332] hover:text-[#285C45]"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <h1 className="text-3xl font-bold text-[#1B4332] md:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-gray-600">
            You have {cartItems.length} different product(s) in your cart.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* Cart Items */}
          <div className="space-y-5 lg:col-span-2">
            {cartItems.map((item) => {
              const product = item.product;
              const price =
                product.discountPrice ?? product.price;

              return (
                <div
                  key={product._id}
                  className="flex flex-col gap-5 rounded-2xl border border-[#E8E5DC] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  {/* Product Image */}
                  <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#F5F3ED] sm:w-32">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-contain p-3"
                        sizes="128px"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#A3B18A]">
                      {product.category}
                    </p>

                    <h2 className="mt-1 text-lg font-bold text-[#1B4332]">
                      {product.name}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {product.storeName}
                    </p>

                    <p className="mt-2 font-semibold text-[#1B4332]">
                      ৳{price}{" "}
                      <span className="text-sm font-normal text-gray-500">
                        / {product.unit}
                      </span>
                    </p>
                  </div>

                  {/* Quantity & Remove */}
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center overflow-hidden rounded-lg border border-[#E8E5DC]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="flex h-9 w-9 items-center justify-center text-[#1B4332] hover:bg-[#F5F3ED] disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-9 text-center text-sm font-semibold text-[#26352B]">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            product._id,
                            item.quantity + 1
                          )
                        }
                        disabled={item.quantity >= product.stock}
                        className="flex h-9 w-9 items-center justify-center text-[#1B4332] hover:bg-[#F5F3ED] disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="font-bold text-[#1B4332]">
                        ৳{price * item.quantity}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProduct({
                            id: product._id,
                            name: product.name,
                          });
                          setDialogOpen(true);
                        }}
                        className="text-red-500 transition hover:text-red-700"
                        aria-label={`Remove ${product.name}`}
                        title="Remove product"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => setClearCartDialogOpen(true)}
              className="text-sm font-semibold text-red-500 hover:text-red-700"
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-2xl border border-[#E8E5DC] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#1B4332]">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#26352B]">
                  ৳{subtotal}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Delivery Charge</span>
                <span className="font-semibold text-[#26352B]">
                  ৳{deliveryCharge}
                </span>
              </div>

              <div className="border-t border-[#E8E5DC] pt-4">
                <div className="flex justify-between text-base font-bold text-[#1B4332]">
                  <span>Total</span>
                  <span>৳{total}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                alert("Checkout functionality will be connected soon!")
              }
              className="mt-7 w-full rounded-lg bg-[#1B4332] px-5 py-3.5 font-semibold text-white transition hover:bg-[#285C45]"
            >
              Proceed to Checkout
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Secure and fresh grocery shopping with Nature Avenue.
            </p>
          </aside>
        </div>
      </div>

      {/* Remove Single Product Dialog */}
      <AlertDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <AlertDialogContent className="border-[#E8E5DC] bg-[#FAF8F2]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-[#1B4332]">
              Remove Product?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-gray-600">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-[#1B4332]">
                {selectedProduct?.name}
              </span>{" "}
              from your shopping cart?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#E8E5DC] text-[#1B4332] hover:bg-[#EAF0E5]">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleRemove}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Yes, Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Clear Cart Dialog */}
      <AlertDialog
        open={clearCartDialogOpen}
        onOpenChange={setClearCartDialogOpen}
      >
        <AlertDialogContent className="border-[#E8E5DC] bg-[#FAF8F2]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-[#1B4332]">
              Clear Entire Cart?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-gray-600">
              Are you sure you want to remove all products from your cart?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#E8E5DC] text-[#1B4332] hover:bg-[#EAF0E5]">
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleClearCart}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Yes, Clear Cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
