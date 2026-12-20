import { OrderTypeSelector, type OrderType } from "@live/components/common/OrderType";

interface Props {
  value: OrderType;
  onChange: (t: OrderType) => void;
  available?: OrderType[];
  className?: string;
}

/** Thin re-export so page code imports `QRTypeSelector` semantically. */
export function QRTypeSelector(props: Props) {
  return <OrderTypeSelector {...props} />;
}
