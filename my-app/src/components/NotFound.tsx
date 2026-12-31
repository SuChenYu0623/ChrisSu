import { Link } from 'react-router';

type Props = {
  /** 找不到的是什麼，例如「相簿」；預設是「頁面」 */
  what?: string;
  to?: string;
  label?: string;
};

export function NotFound({ what = '頁面', to = '/', label = '回首頁' }: Props) {
  return (
    <div className="App-error">
      <p>找不到這個{what}。</p>
      <Link to={to}>{label}</Link>
    </div>
  );
}
