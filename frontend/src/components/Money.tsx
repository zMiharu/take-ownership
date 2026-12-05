import { formatMoney } from '../money';

export default function Money({ vnd }: { vnd: number }) {
  return <span className="money">{formatMoney(vnd)}</span>;
}
