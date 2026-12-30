import CheckoutPage from "@/components/checkout/CheckoutPage";
import { isRelayEnabled } from "@/lib/chronopost";

export const dynamic = "force-dynamic";

export default async function CommandePage() {
  return <CheckoutPage relayEnabled={await isRelayEnabled()} />;
}
