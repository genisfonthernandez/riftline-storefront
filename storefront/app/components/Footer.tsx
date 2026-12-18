import { Link } from "react-router";

import type { StorefrontShop } from "~/lib/storefront-shop";

import { PaymentMethodIcon } from "./PaymentMethodIcon";
import { BrandBackdrop } from "./BrandBackdrop";

const linkClass =
  "min-h-touch-target text-on-surface-secondary hover:text-on-surface focus-visible:outline-accent inline-flex items-center font-normal no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:transition-colors";

export function Footer({ shopInfo, legalLinks }: { shopInfo: StorefrontShop; legalLinks: { handle: string; title: string }[] }) {
  return (
    <footer className="rift-footer-backdrop max-w-page px-margin mx-auto w-full">
      <BrandBackdrop ambient />
      <div
        className={`border-border grid grid-cols-1 gap-8 border-t py-12 text-sm md:grid-cols-2 ${shopInfo.paymentMethods.length > 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
      >
        <div className="min-w-0 wrap-anywhere">
          <h2 className="rift-footer-mark">{shopInfo.name}<span>◈</span></h2><p className="rift-footer-line">Other worlds. Everyday wear.</p><p className="rift-footer-note">Original clothing for the stories you carry.</p>
        </div>
        <nav aria-labelledby="footer-customer-care-heading">
          <h2
            className="type-body-sm text-on-surface mb-4 font-medium"
            id="footer-customer-care-heading"
          >
            Explore RIFTLINE
          </h2>
          <ul role="list" className="flex flex-col gap-2">
            <li><Link to="/shop" className={linkClass}>Shop</Link></li>
            <li><Link to="/#about" className={linkClass}>About</Link></li>
            <li><Link to="/worlds/anime" className={linkClass}>Anime</Link></li><li><Link to="/worlds/gaming" className={linkClass}>Gaming</Link></li><li><Link to="/worlds/fantasy" className={linkClass}>Fantasy</Link></li>
            <li>
              <Link to="/search" className={linkClass}>
                Search
              </Link>
            </li>
            <li>
              <Link to="/account" className={linkClass}>
                Account
              </Link>
            </li>
            <li><Link to="/account" className={linkClass}>Returns &amp; cancellations</Link></li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-legal-heading">
          <h2 className="type-body-sm text-on-surface mb-4 font-medium" id="footer-legal-heading">Legal</h2>
          <ul role="list" className="flex flex-col gap-2">
            {legalLinks.map((policy) => (
              <li key={policy.handle}><Link to={`/policies/${policy.handle}`} className={linkClass}>{policy.title}</Link></li>
            ))}
          </ul>
        </nav>
        {shopInfo.paymentMethods.length > 0 ? (
          <div>
            <h2
              id="footer-payment-methods-heading"
              className="type-body-sm text-on-surface mb-4 font-medium"
            >
              Payment methods
            </h2>
            <ul
              role="list"
              aria-labelledby="footer-payment-methods-heading"
              className="flex flex-wrap items-center gap-2"
            >
              {shopInfo.paymentMethods.map((method) => (
                <li key={method} className="max-w-full">
                  <PaymentMethodIcon method={method} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
