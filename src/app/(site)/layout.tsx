import { CartProvider } from "@/components/cart/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getPublicMenu } from "@/lib/menu-store";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const menu = await getPublicMenu();
  return (
    <CartProvider initialMenu={menu}>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter showValueMeal={menu.some((product) => product.id === "babinda-smash-value-meal")} />
      </div>
    </CartProvider>
  );
}
