import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { failed: boolean };

/** 頁面的 chunk 載入失敗或 render 出錯時顯示訊息，不留下整頁空白 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Page failed to render:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="App-error">
        <p>頁面載入失敗，可能是網路中斷或網站剛更新。</p>
        <button type="button" onClick={() => window.location.reload()}>
          重新載入
        </button>
      </div>
    );
  }
}
