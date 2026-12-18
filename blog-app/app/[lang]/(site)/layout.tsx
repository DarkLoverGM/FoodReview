import { ViewTransition } from "react";
import Header from "@/app/components/site/Header";
import Footer from "@/app/components/site/Footer";
import StoreHydrator from "@/app/store/StoreHydrator";
import RealtimeProvider from "@/app/components/providers/RealtimeProvider";
import Banner from "@/app/components/Banner/Banner";
import MobileDishPicker from "@/app/components/Banner/MobileDishPicker";

// Shared shell for the Tastewave pages (from stitch_foodiespot_community_blog/).
// This is a Server Component: there is no `window` here, so the mobile/desktop split is done
// with CSS breakpoints (both variants render; Tailwind hides the one that doesn't apply).
//
// <ViewTransition>: when an AUTH_OPEN link leaves the site, its exit snapshot is held in place
// (.auth-under in globals.css) so the auth screen drops in over this page, not over a blank one.
// Without it React renders the root live, where Next has already hidden this layout.
export default function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <ViewTransition exit={{ "auth-open": "auth-under", default: "none" }} default="none">
      <StoreHydrator />
      {/* Live comments, notifications and session sync over Socket.IO */}
      <RealtimeProvider>
        <Header />
        <main className="w-full flex-1 pt-20">
          <div className="grid md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_450px]">
            <div className="min-w-0">{children}</div>
            {/* Desktop/tablet: full sidebar (ad, trending, picker) */}
            <aside className="hidden px-4 pb-6 md:block md:px-8 md:pl-0">
              <Banner />
            </aside>
          </div>
          {/* Mobile: the dish picker becomes a floating button that opens it full-screen */}
          <div className="md:hidden">
            <MobileDishPicker />
          </div>
        </main>
        <Footer />
      </RealtimeProvider>
    </ViewTransition>
  );
}
