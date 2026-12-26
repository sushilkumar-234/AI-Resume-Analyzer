
import * as ReactErrorBoundaryRuntime from "react";

class ResumeAIErrorBoundary extends ReactErrorBoundaryRuntime.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ResumeAI Render Error]", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{padding:30,background:"#111827",color:"white",minHeight:"100vh"}}>
          <h2>ResumeAI Display Error</h2>
          <pre style={{whiteSpace:"pre-wrap",color:"#fca5a5"}}>
            {this.state.error.stack || this.state.error.message}
          </pre>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ResumeAIErrorBoundary><App /></ResumeAIErrorBoundary>
  </React.StrictMode>
);
