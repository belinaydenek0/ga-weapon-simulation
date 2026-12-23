# ga-weapon-simulation

PROJE DOSYA ŞEMASI

src/
│
├── algorithms/                # 🧠 ALGORİTMA KATMANI (Saf JavaScript - Görsel içermez)
│   ├── chromosome.js          # Kromozom üretimi ve bağımlılık onarımı (repairOrder)
│   ├── crossover.js           # Order Crossover (OX) çaprazlama mantığı
│   ├── fitness.js             # Maliyet ve Fitness hesaplama formülleri
│   ├── geneticAlgorithm.js    # GA motoru (Nesil döngüsü, elitizm, adımlar)
│   ├── mutation.js            # Swap ve Insert mutasyonları
│   └── selection.js           # Turnuva Seçilimi (Tournament Selection)
│
├── components/                # 🎨 GÖRSEL BİLEŞENLER
│   ├── Charts/                # Grafikler
│   │   ├── ComparisonChart.jsx# Model A vs B karşılaştırma bar grafiği
│   │   └── FitnessChart.jsx   # Canlı güncellenen nesil/fitness çizgi grafiği
│   └── Scene3D/               # 3D Sahne
│       ├── LabScene.jsx       # Ana 3D sahne kurulumu (Işıklar, kamera, grid)
│       ├── ModelPreview.jsx   # Dashboard'daki küçük dönen 3D modeller
│       ├── PartObject.jsx     # Sürükle-bırak, döndürme ve animasyon mantığı
│       └── TargetSlot.jsx     # Parçaların takılacağı holografik yuvalar
│
├── hooks/                     # ⚙️ ÖZEL REACT HOOK'LARI
│   └── useOptimizer.js        # GA'yı asenkron (requestAnimationFrame) çalıştıran motor
│
├── models/                    # 📦 VERİ KATMANI
│   ├── index.js               # Model yapılandırmaları ve tepsi yerleşim matematiği
│   ├── modelA.js              # Model A'nın 3D parça koordinatları (Kompakt)
│   ├── modelB.js              # Model B'nin 3D parça koordinatları (Detaylı)
│   └── taskFactory.js         # Görevleri (Task), bağımlılıkları ve maliyet matrisini üretir
│
├── pages/                     # 🖥️ EKRANLAR (Sayfalar)
│   ├── Comparison.jsx         # A vs B karşılaştırma ekranı (Çoklu çalıştırma)
│   ├── Dashboard.jsx          # Ana giriş ekranı, özet istatistikler
│   ├── Laboratory.jsx         # 3D etkileşimli laboratuvar ekranı
│   ├── OptimizationPage.jsx   # Montaj/Demontaj optimizasyon ekranı
│   └── Settings.jsx           # Parametre ayarları ve JSON dışa aktarma
│
├── state/                     # 🧠 BELLEK (State Yönetimi)
│   └── AppContext.jsx         # Global state (Parça durumları, ayarlar, sonuçlar)
│
├── utils/                     # 🛠️ YARDIMCI FONKSİYONLAR
│   └── random.js              # Seed'li rastgele sayı üreteci (mulberry32)
│
├── App.jsx                    # Ana yönlendirici (Router/Sayfa seçici)
├── main.jsx                   # React uygulamasının başlangıç noktası
└── styles.css                 # Tüm uygulamanın UI/UX tasarımı

UYGULAMA AMACI

Yapay Zeka dersi kapsamında yapılan bu ödevde Genetik Algoritma kullanılarak silah montajı-demontajı ve süre hesaplaması yapan bir uygulama geliştirildi.
