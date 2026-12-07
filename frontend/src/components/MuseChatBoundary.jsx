import { Component } from "react";

export default class MuseChatBoundary extends Component {
  state = { hasError: false, errorMessage: "" };

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || "Unknown chat display error" };
  }

  componentDidCatch(error) {
    console.error("Muse AI UI error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed bottom-5 right-5 z-[100] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-[#E7D8D2] bg-white px-4 py-3 text-sm text-[#403635] shadow-xl sm:bottom-7 sm:right-7" role="alert">
          <div className="min-w-0">
            <span className="font-semibold">Muse AI ran into a display issue.</span>
            <p className="mt-1 break-words text-xs text-[#8A484D]">{import.meta.env.DEV ? this.state.errorMessage : "Refresh the page and try again."}</p>
          </div>
          <button type="button" onClick={() => this.setState({ hasError: false, errorMessage: "" })} className="shrink-0 font-semibold text-[#B25B60] underline">Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}
