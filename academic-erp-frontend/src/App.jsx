
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import OAuthCallback from "./pages/OAuthCallback";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/oauth2/callback" element={<OAuthCallback />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
