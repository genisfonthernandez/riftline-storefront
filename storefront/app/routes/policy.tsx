import { gql, type StorefrontApi } from "@shopify/hydrogen";
import { Link } from "react-router";

import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/policy";

const POLICIES_QUERY = gql(`
  query LegalPolicies {
    shop {
      privacyPolicy { handle title body }
      refundPolicy { handle title body }
      shippingPolicy { handle title body }
      termsOfService { handle title body }
      contactInformation { handle title body }
      legalNotice { handle title body }
    }
  }
`);

type Policy = NonNullable<StorefrontApi.ResultOf<typeof POLICIES_QUERY>["shop"]["privacyPolicy"]>;

export function meta({ data }: Route.MetaArgs) {
  return [{ title: data?.policy ? `${data.policy.title} | RIFTLINE` : "Policy | RIFTLINE" }];
}

export async function loader({ context, params }: Route.LoaderArgs) {
  const storefrontClient = context.get(storefrontClientContext);
  const result = await storefrontClient.graphql(POLICIES_QUERY);
  if (!result.data?.shop) throw new Response("Policies unavailable", { status: 503 });

  const shop = result.data.shop;
  const policies: (Policy | null | undefined)[] = [
    shop.privacyPolicy,
    shop.refundPolicy,
    shop.shippingPolicy,
    shop.termsOfService,
    shop.contactInformation,
    shop.legalNotice,
  ];
  const policy = policies.find((item) => item?.handle === params.handle);
  if (!policy) throw new Response("Not Found", { status: 404 });
  return { policy };
}

export default function PolicyPage({ loaderData }: Route.ComponentProps) {
  const { policy } = loaderData;
  return (
    <main id="main-content" className="max-w-page px-margin mx-auto w-full flex-1 py-12">
      <Link to="/" className="text-on-surface-secondary hover:text-on-surface text-sm">← Back to shop</Link>
      <article className="mx-auto mt-8 max-w-3xl">
        <h1 className="type-display text-on-surface mb-8">{policy.title}</h1>
        <div className="rift-policy-copy text-on-surface-secondary" dangerouslySetInnerHTML={{ __html: policy.body }} />
      </article>
    </main>
  );
}
