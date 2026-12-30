import CheckoutPage from "@/components/checkout/CheckoutPage";
import { isRelayEnabled } from "@/lib/chronopost";

export const dynamic = "force-dynamic";

export default function CommandePage() {
  return <CheckoutPage relayEnabled={isRelayEnabled()} />;
}
