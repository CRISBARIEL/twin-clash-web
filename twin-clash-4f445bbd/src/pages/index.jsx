import Layout from "./Layout.jsx";

import Home from "./Home";

import WorldLevels from "./WorldLevels";

import Game from "./Game";

import Shop from "./Shop";

import Achievements from "./Achievements";

import Multiplayer from "./Multiplayer";

import MultiplayerLobby from "./MultiplayerLobby";

import MultiplayerGame from "./MultiplayerGame";

import MultiplayerResults from "./MultiplayerResults";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    WorldLevels: WorldLevels,
    
    Game: Game,
    
    Shop: Shop,
    
    Achievements: Achievements,
    
    Multiplayer: Multiplayer,
    
    MultiplayerLobby: MultiplayerLobby,
    
    MultiplayerGame: MultiplayerGame,
    
    MultiplayerResults: MultiplayerResults,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/WorldLevels" element={<WorldLevels />} />
                
                <Route path="/Game" element={<Game />} />
                
                <Route path="/Shop" element={<Shop />} />
                
                <Route path="/Achievements" element={<Achievements />} />
                
                <Route path="/Multiplayer" element={<Multiplayer />} />
                
                <Route path="/MultiplayerLobby" element={<MultiplayerLobby />} />
                
                <Route path="/MultiplayerGame" element={<MultiplayerGame />} />
                
                <Route path="/MultiplayerResults" element={<MultiplayerResults />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}