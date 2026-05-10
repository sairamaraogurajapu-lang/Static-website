import { useState } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import "./styles/Main.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("downloadHistory") || "[]");
    } catch {
      return [];
    }
  });

  const handleAuth = (tok, user) => {
    localStorage.setItem("token", tok);
    localStorage.setItem("username", user);
    setToken(tok);
    setUsername(user);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken("");
    setUsername("");
  };

  const addHistory = (entry) => {
    const updated = [entry, ...history].slice(0, 20); // keep last 20
    setHistory(updated);
    localStorage.setItem("downloadHistory", JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("downloadHistory");
  };

  if (token) {
    return (
      <Home
        token={token}
        username={username}
        onLogout={handleLogout}
        history={history}
        onAddHistory={addHistory}
        onClearHistory={clearHistory}
      />
    );
  }

  return <Login onAuth={handleAuth} />;
}

export default App;
