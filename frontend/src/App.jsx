import { useState } from 'react';
import Sidebar from './components/Sidebar';
import DesignStudio from './pages/DesignStudio';
import Converter from './pages/Converter';
import AIAssistant from './pages/AIAssistant';
import ImageGenerator from './pages/ImageGenerator';
import Collection from './pages/Collection';
import './App.css';

function App() {
  // Sitenin sağ tarafında hangi sayfanın görüneceğini tutan yerel hafıza
  const [activePage, setActivePage] = useState('studio');

  return (
    <div className="app-container">
      {/* Sol Menü: hangi sayfada olduğumuzu ve değiştirme fonksiyonunu gönderiyoruz */}
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      {/* Ana Ekran: Menüden yapılan seçime göre sayfa değiştiriyoruz */}
      <main className="main-content">
        {activePage === 'studio' && <DesignStudio />}
        {activePage === 'convert' && <Converter />}
        {activePage === 'assistant' && <AIAssistant />}
        {activePage === 'generate' && <ImageGenerator />}
        {activePage === 'collection' && <Collection />}
      </main>
    </div>
  );
}

export default App;
