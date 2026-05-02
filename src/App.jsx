import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import MovieDetail from './pages/MovieDetail.jsx';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movie/:id" element={<MovieDetail />} />
        </Routes>
        <footer className="footer">
          <a
            className="footer__link"
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
          >
            Data provided by TMDB
          </a>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
