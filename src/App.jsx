import { useEffect, useRef, useState } from "react";
import "./index.css";
import MarketCanvas from "./MarketCanvas";

const products = [
  { id: "tomato", name: "Tomatoes", emoji: "🍅", price: 100 },
  { id: "onion", name: "Onions", emoji: "🧅", price: 150 },
  { id: "pepper", name: "Peppers", emoji: "🌶️", price: 50 },
  { id: "rice", name: "Rice", emoji: "🍚", price: 500 },
  { id: "beans", name: "Beans", emoji: "🫘", price: 300 },
  { id: "yam", name: "Yams", emoji: "🍠", price: 400 },
];

const orders = [
  {
    customer: "Aunty Zainab",
    image: "/assets/characters/zainab.png",
    items: { tomato: 2, onion: 1, pepper: 1 },
    payment: 500,
  },
  {
    customer: "Mallam Musa",
    image: "/assets/characters/musa.png",
    items: { rice: 1, beans: 1 },
    payment: 1000,
  },
  {
    customer: "Aunty Fatima",
    image: "/assets/characters/fatima.png",
    items: { yam: 2, tomato: 1 },
    payment: 1000,
  },
  {
    customer: "Young Trader",
    image: "/assets/characters/young-trader.png",
    items: { onion: 2, pepper: 2, beans: 1 },
    payment: 1000,
  },
  {
    customer: "Uncle Ibrahim",
    image: "/assets/characters/ibrahim.png",
    items: { rice: 1, yam: 1, tomato: 2 },
    payment: 1500,
  },
];

const translations = {
  en: {
    welcome: "WELCOME TO THE MARKET!",
    adventure: "A Nigerian Market Adventure",
    showProducts: "Show products",
    hideProducts: "Hide products",
    modeLabel: "Choose how to play",
    modeQuick: "Quick Market",
    modeQuickDesc: "90 seconds · beat the clock",
    modeLearning: "Learning Mode",
    modeLearningDesc: "No timer · take your time",
    noLimit: "No time limit",
    learningNoRecord: "Learning Mode games do not count towards your personal best.",
    howTitle: "How to play",
    howSteps: [
      "Read the shopping list for each customer.",
      "Walk to the right stalls and press E or ACT to take items.",
      "Press Q or RETURN to put back a wrong item.",
      "Enter the total and the change, then hand over the order.",
    ],
    problem:
      "Many young Nigerians have few practical, engaging chances to build everyday money skills: working out prices, adding up a shopping bill and giving the right change. Kasuwa Rush lets students and children practise these skills in a lively market.",
    audience: "Made for students and children learning basic financial literacy.",
    bestLabel: "Best",
    newBest: "New personal best!",
    coach: "Read the shopping list, then walk to a stall and press E",
    tagline: "Buy Smart. Sell Fast. Beat the Rush!",
    intro: "Step into a lively Nigerian market! Serve customers, select fresh products, calculate prices and become a market champion.",
    shopSmart: "Shop smart",
    calculateFast: "Calculate fast",
    earnRewards: "Earn rewards",
    seconds: "seconds",
    madeInNigeria: "Made with ❤️ in Nigeria",
    play: "PLAY GAME",
    score: "Score",
    points: "Points",
    coins: "Coins",
    time: "Time",
    orders: "Orders",
    order: "Customer Order",
    add: "ADD",
    remove: "REMOVE",
    total: "Total",
    enterTotal: "Enter total amount",
    change: "Change",
    enterChange: "Enter change",
    complete: "COMPLETE ORDER",
    completed: "ORDER COMPLETED",
    playAgain: "PLAY AGAIN",
    home: "BACK TO HOME",
    progress: "Market progress",
    customersServed: "customers served",
    nextCustomer: "YOUR NEXT CUSTOMER",
    customerRequest: "Please help me buy these items!",
    shoppingList: "Shopping List",
    customerPays: "Customer pays",
    freshMarket: "FRESH FROM THE MARKET",
    chooseProducts: "Choose Your Products",
    items: "items",
    almostThere: "ALMOST THERE",
    checkout: "Checkout",
    basketTotal: "Your basket total",
    totalQuestion: "1. Enter the correct total",
    changeQuestion: "2. Calculate the customer's change",
    tip: "💡 Tip: Check the shopping list carefully before completing your order.",
    resultTagline: "YOUR MARKET REPORT",
    champion: "Market Champion!",
    goodEffort: "Good Effort!",
    wonMessage: "Amazing! You served every customer successfully.",
    lostMessage: "The market rush is over. Keep practising and try again!",
    pointsLabel: "Points",
    orderSuccess: "Excellent! Order completed! 🎉",
    basketError: "Check the products and quantities again!",
    totalError: "Your total is incorrect. Try calculating again!",
    changeError: "Your change is incorrect. Try again!",
    orderNumber: "Order",
    of: "of",
    marketHints: {
      pick: "E or ACT: take",
      back: "Q or RETURN: put back",
      none: "Nothing to put back here",
      hintTotal: "Show total",
      hintChange: "Show change",
      hintsUsed: "Hints used",
      yourBasket: "Your basket",
      basketEmpty: "Your basket is empty. Take items from the stalls!",
      removeOne: "Remove one",
      removed: "Removed",
      hand: "Press E or ACT to hand over the order",
      keys: "Move: WASD or arrows · E/ACT take · Q/RETURN put back",
    },
    products: {
      tomato: "Tomatoes",
      onion: "Onions",
      pepper: "Peppers",
      rice: "Rice",
      beans: "Beans",
      yam: "Yams",
    },
  },

  ha: {
    welcome: "BARKA DA ZUWA KASUWA!",
    adventure: "Kasadar Kasuwar Najeriya",
    showProducts: "Nuna kayayyaki",
    hideProducts: "Ɓoye kayayyaki",
    modeLabel: "Zaɓi yadda za ka yi wasa",
    modeQuick: "Kasuwa Mai Sauri",
    modeQuickDesc: "Daƙiƙa 90 · ka doke agogo",
    modeLearning: "Yanayin Koyo",
    modeLearningDesc: "Babu agogo · ɗauki lokacinka",
    noLimit: "Babu iyakacin lokaci",
    learningNoRecord: "Wasannin Yanayin Koyo ba sa ƙidaya a mafi kyawun maki.",
    howTitle: "Yadda ake wasa",
    howSteps: [
      "Karanta jerin kayan kowane abokin ciniki.",
      "Je shagunan da suka dace ka latsa E ko ACT don ɗaukar kaya.",
      "Latsa Q ko RETURN don mayar da kayan da ba daidai ba.",
      "Shigar da jimla da canji, sannan ka mika oda.",
    ],
    problem:
      "Matasa da yawa a Najeriya ba su da damar koyon kuɗi cikin nishaɗi da amfani: lissafin farashi, ƙara kuɗin siyayya da bayar da daidai canji. Kasuwa Rush yana ba ɗalibai da yara damar yin waɗannan aikace-aikacen a cikin kasuwa mai daɗi.",
    audience: "An yi wa ɗalibai da yara da ke koyon ilimin kuɗi na farko.",
    bestLabel: "Mafi kyau",
    newBest: "Sabon mafi kyau!",
    coach: "Karanta jerin kayan, sannan ka je shago ka latsa E",
    tagline: "Yi Siyayya Da Hikima. Yi Sauri. Ka Yi Nasara!",
    intro: "Shiga kasuwar Najeriya mai cike da armashi! Yi wa abokan ciniki hidima, zaɓi kayayyaki, lissafa farashi kuma zama gwarzon kasuwa.",
    shopSmart: "Yi siyayya da hikima",
    calculateFast: "Yi lissafi da sauri",
    earnRewards: "Sami lada",
    seconds: "daƙiƙa",
    madeInNigeria: "An ƙera shi da ❤️ a Najeriya",
    play: "FARA WASA",
    score: "Maki",
    points: "Maki",
    coins: "Tsabar kuɗi",
    time: "Lokaci",
    orders: "Oda",
    order: "Odar Abokin Ciniki",
    add: "ƘARA",
    remove: "RAGE",
    total: "Jimla",
    enterTotal: "Shigar da jimla",
    change: "Canji",
    enterChange: "Shigar da canji",
    complete: "KAMMALA ODA",
    completed: "AN KAMMALA ODA",
    playAgain: "SAKE WASA",
    home: "KOMA GIDA",
    progress: "Ci gaban kasuwa",
    customersServed: "abokan ciniki da aka yi wa hidima",
    nextCustomer: "ABOKIN CINIKI NA GABA",
    customerRequest: "Don Allah taimaka min in sayi waɗannan kayayyaki!",
    shoppingList: "Jerin Kayan Siyayya",
    customerPays: "Abokin ciniki ya biya",
    freshMarket: "SABON KAYAN KASUWA",
    chooseProducts: "Zaɓi Kayayyaki",
    items: "kaya",
    almostThere: "KUSAN KAMMALAWA",
    checkout: "Biyan Kuɗi",
    basketTotal: "Jimillar kuɗin kwando",
    totalQuestion: "1. Shigar da jimillar kuɗi",
    changeQuestion: "2. Lissafa kuɗin da za a mayar",
    tip: "💡 Shawara: Duba jerin kayan kafin kammala odarka.",
    resultTagline: "RAHOTON KASUWARKA",
    champion: "Gwarzon Kasuwa!",
    goodEffort: "Ka Yi Ƙoƙari!",
    wonMessage: "Madalla! Ka yi wa dukkan abokan ciniki hidima.",
    lostMessage: "Lokacin kasuwa ya ƙare. Ci gaba da atisaye ka sake gwadawa!",
    pointsLabel: "Maki",
    orderSuccess: "Madalla! An kammala oda! 🎉",
    basketError: "Duba kayayyaki da adadinsu da kyau!",
    totalError: "Jimillar kuɗin ba daidai ba ce. Sake lissafawa!",
    changeError: "Kuɗin da za a mayar ba daidai ba ne. Sake gwadawa!",
    orderNumber: "Oda",
    of: "cikin",
    marketHints: {
      pick: "E ko ACT: ɗauka",
      back: "Q ko RETURN: mayar",
      none: "Babu abin da za a mayar a nan",
      hintTotal: "Nuna jimla",
      hintChange: "Nuna canji",
      hintsUsed: "Alamomin da aka yi amfani da su",
      yourBasket: "Kwandon ku",
      basketEmpty: "Kwandon ku babu komai. Ɗauki kayayyaki daga shagunan!",
      removeOne: "Cire guda ɗaya",
      removed: "An cire",
      hand: "Latsa E ko ACT don mika odar",
      keys: "Motsi: WASD ko kibiyoyi · E/ACT ɗauka · Q/RETURN mayar",
    },
    products: {
      tomato: "Tumatur",
      onion: "Albasa",
      pepper: "Barkono",
      rice: "Shinkafa",
      beans: "Wake",
      yam: "Doya",
    },
  },
};

const HINT_COST = 10;
const BEST_KEY = "kasuwa-rush-best";

function shuffleOrders(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function readBest() {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY)) || { points: 0, stars: 0 };
  } catch {
    return { points: 0, stars: 0 };
  }
}

function playSound(type) {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  const audio = new AudioContextClass();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  const sounds = {
    click: { frequency: 500, duration: 0.08 },
    success: { frequency: 850, duration: 0.2 },
    error: { frequency: 200, duration: 0.25 },
    finish: { frequency: 1000, duration: 0.4 },
  };

  const sound = sounds[type] || sounds.click;

  oscillator.frequency.value = sound.frequency;
  oscillator.type = "sine";

  gain.gain.setValueAtTime(0.12, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audio.currentTime + sound.duration
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + sound.duration);
  oscillator.onended = () => audio.close();
}

function App() {
    
  const [started, setStarted] = useState(false);
  const [language, setLanguage] = useState("en");
  const [orderIndex, setOrderIndex] = useState(0);
  const [gameOrders, setGameOrders] = useState(orders);
  const [gameMode, setGameMode] = useState("quick");
  const [showProducts, setShowProducts] = useState(false);
  const [cart, setCart] = useState({});
  const [totalAnswer, setTotalAnswer] = useState("");
  const [changeAnswer, setChangeAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [completedOrders, setCompletedOrders] = useState(0);
  const [coins, setCoins] = useState(0);
  const [time, setTime] = useState(90);
  const [message, setMessage] = useState("");
  const [finished, setFinished] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealed, setRevealed] = useState({});
  const [rewardEvent, setRewardEvent] = useState(null);
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);

  // Start each screen at the top of the page
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [started, finished]);

  // When a game ends, save a new personal best
  useEffect(() => {
    if (!finished || gameMode === "learning") return;
    const stars =
      completedOrders === orders.length ? (hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1) : 0;
    if (score > best.points || stars > best.stars) {
      const record = { points: Math.max(score, best.points), stars: Math.max(stars, best.stars) };
      setBest(record);
      setNewBest(true);
      try {
        window.localStorage.setItem(BEST_KEY, JSON.stringify(record));
      } catch {
        // Storage can be blocked; the game still works without it.
      }
    }
  }, [finished]);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (!flash) return undefined;
    const timer = window.setTimeout(() => setFlash(null), 1600);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const musicRef = useRef(null);
  const ambienceRef = useRef(null);

  const t = translations[language];
  const currentOrder = gameOrders[orderIndex];

  const total = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);

  const orderTotal = Object.entries(currentOrder.items).reduce(
    (sum, [id, quantity]) => {
      const product = products.find((item) => item.id === id);
      return sum + product.price * quantity;
    },
    0
  );

  const expectedChange = currentOrder.payment - orderTotal;
  const progressPercent = (completedOrders / orders.length) * 100;

  // Background music and market ambience
  useEffect(() => {
    const tracks = [musicRef.current, ambienceRef.current];

    if (started && !finished && musicEnabled) {
      tracks.forEach((audio, index) => {
        if (!audio) return;

        audio.volume = index === 0 ? 0.22 : 0.12;
        audio.loop = true;

        const playPromise = audio.play();

        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // The browser may require another user interaction.
          });
        }
      });
    } else {
      tracks.forEach((audio) => {
        if (audio) audio.pause();
      });
    }

    return () => {
      tracks.forEach((audio) => {
        if (audio) audio.pause();
      });
    };
  }, [started, finished, musicEnabled]);

  function toggleMusic() {
    setMusicEnabled((previous) => !previous);
    playSound("click");
  }

  useEffect(() => {
    if (!started || finished || isProcessing || time <= 0) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setTime((previous) => (gameMode === "learning" ? previous : previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [started, finished, isProcessing, time, gameMode]);

  useEffect(() => {
    if (started && time === 0 && gameMode !== "learning") {
      setFinished(true);
      setIsProcessing(false);
    }
  }, [started, time]);

  function startGame() {
    setNewBest(false);
    setGameOrders(shuffleOrders(orders));
    setHintsUsed(0);
    setRevealed({});
    setRewardEvent(null);
    setStarted(true);
    setFinished(false);
    setIsProcessing(false);
    setOrderIndex(0);
    setCart({});
    setScore(0);
    setCompletedOrders(0);
    setCoins(0);
    setTime(gameMode === "learning" ? 0 : 90);
    setMessage("");
    setTotalAnswer("");
    setChangeAnswer("");
  }

  function revealHint(kind) {
    const key = `${orderIndex}-${kind}`;
    if (isProcessing || finished || revealed[key]) return;
    playSound("click");
    if (kind === "total") setTotalAnswer(String(orderTotal));
    else setChangeAnswer(String(expectedChange));
    setRevealed((previous) => ({ ...previous, [key]: true }));
    setHintsUsed((previous) => previous + 1);
  }

  function goHome() {
    setStarted(false);
    setFinished(false);
    setIsProcessing(false);
    setMessage("");
  }

  function addProduct(id) {
    if (isProcessing) return;

    setCart((previous) => ({
      ...previous,
      [id]: (previous[id] || 0) + 1,
    }));

    setMessage("");
  }

  function removeProduct(id) {
    if (!isProcessing && (cart[id] || 0) > 0) {
      setFlash({ id, key: Date.now() });
    }
    if (isProcessing) return;

    setCart((previous) => {
      const updated = { ...previous };

      updated[id] = Math.max(0, (updated[id] || 0) - 1);

      if (updated[id] === 0) delete updated[id];

      return updated;
    });

    setMessage("");
  }

  function submitOrder() {
    const hintsOnOrder =
      (revealed[`${orderIndex}-total`] ? 1 : 0) + (revealed[`${orderIndex}-change`] ? 1 : 0);
    const orderPoints = Math.max(10, 50 - HINT_COST * hintsOnOrder);
    if (isProcessing) return;

    const correctBasket =
      Object.keys(currentOrder.items).every(
        (id) => (cart[id] || 0) === currentOrder.items[id]
      ) &&
      Object.keys(cart).every(
        (id) => (currentOrder.items[id] || 0) === cart[id]
      );

    if (!correctBasket) {
      playSound("error");
      setMessage(t.basketError);
      return;
    }

    if (Number(totalAnswer) !== orderTotal || totalAnswer.trim() === "") {
      playSound("error");
      setMessage(t.totalError);
      return;
    }

    if (
      Number(changeAnswer) !== expectedChange ||
      changeAnswer.trim() === ""
    ) {
      playSound("error");
      setMessage(t.changeError);
      return;
    }

    setIsProcessing(true);
    setScore((previous) => previous + orderPoints);
    setCoins((previous) => previous + 20);
    setCompletedOrders((previous) => previous + 1);
    setMessage(t.orderSuccess);
    setRewardEvent({ key: Date.now(), text: "+50 ⭐  +20 🪙" });

    playSound("success");

    if (orderIndex === orders.length - 1) {
      setFinished(true);
      setIsProcessing(false);
      playSound("finish");
    } else {
      window.setTimeout(() => {
        playSound("click");
        setOrderIndex((previous) => previous + 1);
        setCart({});
        setTotalAnswer("");
        setChangeAnswer("");
        setMessage("");
        setIsProcessing(false);
      }, 1200);
    }
  }

  // HOME SCREEN
  if (!started) {
    return (
      <>
        <audio
          ref={musicRef}
          src="/assets/audio/market-music.mp3"
          loop
          preload="auto"
        />

        <audio
          ref={ambienceRef}
          src="/assets/audio/market-ambience.mp3"
          loop
          preload="auto"
        />

        <main className="app">
          <nav className="navbar">
            <h2>🛍️ Kasuwa Rush</h2>
            <span>🇳🇬 {t.adventure}</span>
          </nav>

          <section className="hero">
            <div className="hero-content">
              <p className="tagline">{t.welcome}</p>

              <h1>
                KASUWA <span>RUSH!</span>
              </h1>

              <p className="description">{t.tagline}</p>
              <p className="intro">{t.intro}</p>

              <div className="welcome-features">
                <span>🛒 {t.shopSmart}</span>
                <span>🧮 {t.calculateFast}</span>
                <span>🏆 {t.earnRewards}</span>
              </div>

              <div className="mode-picker" role="radiogroup" aria-label={t.modeLabel}>
                {[
                  ["quick", t.modeQuick, t.modeQuickDesc],
                  ["learning", t.modeLearning, t.modeLearningDesc],
                ].map(([key, label, desc]) => (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={gameMode === key}
                    className={`mode-option${gameMode === key ? " selected" : ""}`}
                    onClick={() => {
                      playSound("click");
                      setGameMode(key);
                    }}
                  >
                    <strong>{label}</strong>
                    <span>{desc}</span>
                  </button>
                ))}
              </div>

              <button
                className="play-button"
                onClick={() => {
                  playSound("click");
                  startGame();
                }}
              >
                {t.play} 🎮
              </button>

              <button
                type="button"
                onClick={toggleMusic}
                style={{
                  marginLeft: "10px",
                  padding: "13px 16px",
                  borderRadius: "12px",
                  border: "2px solid #633b27",
                  background: "#fffaf0",
                  color: "#633b27",
                  fontWeight: "800",
                  cursor: "pointer",
                }}
              >
                {musicEnabled ? "🔊 Music On" : "🔇 Music Off"}
              </button>
            <div className="how-card">
                <strong>{t.howTitle}</strong>
                <ol>
                  {t.howSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <p className="problem-text">{t.problem}</p>
                <p className="problem-text">{t.audience}</p>
              </div>

              </div>

            

            <div className="market-art">
              <div
                className="language-switch"
                aria-label="Choose language"
              >
                <button
                  className={language === "en" ? "active" : ""}
                  onClick={() => setLanguage("en")}
                  aria-pressed={language === "en"}
                >
                  English
                </button>

                <button
                  className={language === "ha" ? "active" : ""}
                  onClick={() => setLanguage("ha")}
                  aria-pressed={language === "ha"}
                >
                  Hausa
                </button>
              </div>

              <img
                src="/assets/market/kasuwa-market.png"
                alt="Colourful illustrated Northern Nigerian market"
              />
            </div>
          </section>

          <footer>© 2026 Kasuwa Rush · {t.madeInNigeria}</footer>
        </main>
      </>
    );
  }

  // RESULTS SCREEN
  if (finished) {
    const won = completedOrders === orders.length;
    const stars = won ? (hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1) : 0;

    return (
      <>
        <audio
          ref={musicRef}
          src="/assets/audio/market-music.mp3"
          loop
          preload="auto"
        />

        <audio
          ref={ambienceRef}
          src="/assets/audio/market-ambience.mp3"
          loop
          preload="auto"
        />

        <main className="game-page results-page">
        {won && (
          <div className="confetti-layer" aria-hidden="true">
            {Array.from({ length: 40 }, (_, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${(i * 37) % 100}%`,
                  animationDelay: `${((i * 0.13) % 2).toFixed(2)}s`,
                  background: ["#008751", "#ffffff", "#e8112d", "#ffd166", "#2ec4b6"][i % 5],
                }}
              />
            ))}
          </div>
        )}
          <section className="result-card">
            <div className="result-emoji">
              {won ? "🏆" : "🛍️"}
            </div>

            <p className="result-tagline">{t.resultTagline}</p>

            <h1>{won ? t.champion : t.goodEffort}</h1>

            <div className="result-stars" aria-label={`${stars} of 3 stars`}>
              <span>{"★".repeat(stars)}</span>
              <span className="star-empty">{"★".repeat(3 - stars)}</span>
            </div>
            <p className="result-hints">
              {t.marketHints.hintsUsed}: {hintsUsed}
            </p>

            <p>{won ? t.wonMessage : t.lostMessage}</p>
            {gameMode === "learning" ? (
              <p className="result-best">{t.learningNoRecord}</p>
            ) : (
              <p className="result-best">
                {newBest ? `🏅 ${t.newBest} ` : ""}
                {t.bestLabel}: {best.points} {t.pointsLabel} · {"★".repeat(best.stars)}
              </p>
            )}

            <div className="result-stats">
              <div>
                <span>⭐</span>
                <strong>{score}</strong>
                <small>{t.pointsLabel}</small>
              </div>

              <div>
                <span>🪙</span>
                <strong>{coins}</strong>
                <small>{t.coins}</small>
              </div>

              <div>
                <span>🛒</span>
                <strong>{completedOrders}/5</strong>
                <small>{t.orders}</small>
              </div>
            </div>

            <div className="result-progress">
              <div style={{ width: `${progressPercent}%` }} />
            </div>

            <button
              className="play-button result-play"
              onClick={() => {
                playSound("click");
                startGame();
              }}
            >
              {t.playAgain} 🔄
            </button>

            <button className="back-button" onClick={goHome}>
              {t.home}
            </button>
          </section>
        </main>
      </>
    );
  }

  // GAME SCREEN
  return (
    <>
      <audio
        ref={musicRef}
        src="/assets/audio/market-music.mp3"
        loop
        preload="auto"
      />

      <audio
        ref={ambienceRef}
        src="/assets/audio/market-ambience.mp3"
        loop
        preload="auto"
      />

      <main className="game-page">
        <header className="game-header">
          <h2>🛍️ Kasuwa Rush</h2>

          <div className="header-stat">
            ⭐ {score} {t.points}
          </div>

          <div className="header-stat">
            🪙 {coins} {t.coins}
          </div>

          <div
            className={`timer ${gameMode !== "learning" && time <= 20 ? "timer-warning" : ""}`}
          >
            ⏱️ {gameMode === "learning" ? t.noLimit : `${time} ${t.seconds}`}
          </div>

          <button
            type="button"
            onClick={toggleMusic}
            style={{
              padding: "10px 13px",
              border: "1px solid #ffffff66",
              borderRadius: "12px",
              background: "#ffffff1c",
              color: "white",
              fontWeight: "800",
              cursor: "pointer",
            }}
          >
            {musicEnabled ? "🔊 Music On" : "🔇 Music Off"}
          </button>
        </header>

        <section className="game-content">
          <div className="progress-panel">
            <div className="progress-label">
              <strong>{t.progress}</strong>
              <span>
                {completedOrders} {t.of} 5 {t.customersServed}
              </span>
            </div>

            <div className="progress-track">
              <div style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <div className="game-layout">
            <div className="game-main">
              <div className="customer-card">
                <div className="customer-emoji">
                  {currentOrder.image ? (
                    <img
                      src={currentOrder.image}
                      alt={currentOrder.customer}
                    />
                  ) : (
                    currentOrder.emoji
                  )}
                </div>

                <div>
                  <span className="eyebrow">{t.nextCustomer}</span>
                  <h2>{currentOrder.customer}</h2>
                  <p>{t.customerRequest}</p>
                </div>
              </div>

              <section className="order-card">
                <div className="card-heading">
                  <h3>🛒 {t.shoppingList}</h3>
                  <span>
                    {t.orderNumber} {orderIndex + 1}/5
                  </span>
                </div>

                <div className="shopping-items">
                  {Object.entries(currentOrder.items).map(
                    ([id, quantity]) => {
                      const product = products.find(
                        (item) => item.id === id
                      );

                      return (
                        <div className="shopping-item" key={id}>
                          <span>
                            {product.emoji} {t.products[product.id]}
                          </span>

                          <strong>× {quantity}</strong>
                        </div>
                      );
                    }
                  )}
                </div>

                <div className="payment-row">
                  <span>{t.customerPays}</span>
                  <strong>
                    ₦{currentOrder.payment.toLocaleString()}
                  </strong>
                </div>
              </section>

              <MarketCanvas
                products={products.map((product) => ({
                  ...product,
                  label: t.products[product.id],
                }))}
                activeIndex={orders.indexOf(currentOrder)}
                customerName={currentOrder.customer}
                paused={isProcessing || finished}
                message={message}
                hints={t.marketHints}
                counts={cart}
                rewardEvent={rewardEvent}
                coachText={t.coach}
                onReturnProduct={(id) => {
                  playSound("click");
                  removeProduct(id);
                }}
                onPickProduct={(id) => {
                  playSound("click");
                  addProduct(id);
                }}
                onHandOver={() => {
                  playSound("click");
                  submitOrder();
                }}
              />

              <button
                type="button"
                className="products-toggle"
                aria-expanded={showProducts}
                aria-controls="product-picker"
                onClick={() => {
                  playSound("click");
                  setShowProducts((previous) => !previous);
                }}
              >
                {showProducts
                  ? `▲ ${t.hideProducts}`
                  : `🛒 ${t.showProducts} (${products.length}) · 🧺 ${Object.values(cart).reduce(
                      (sum, quantity) => sum + quantity,
                      0
                    )} ${t.items}`}
              </button>

              {showProducts && (
              <>

              <div className="section-title" id="product-picker">
                <div>
                  <span className="eyebrow">{t.freshMarket}</span>
                  <h2>{t.chooseProducts}</h2>
                </div>

                <span className="basket-count">
                  🧺{" "}
                  {Object.values(cart).reduce(
                    (sum, quantity) => sum + quantity,
                    0
                  )}{" "}
                  {t.items}
                </span>
              </div>

              <div className="product-grid">
                {products.map((product) => (
                  <div
                    className={`product-card${
                      flash && flash.id === product.id ? " just-removed" : ""
                    }`}
                    key={product.id}
                  >
                    <div className="product-emoji">
                      {product.emoji}
                    </div>

                    <h3>{t.products[product.id]}</h3>

                    <p>₦{product.price.toLocaleString()}</p>

                    <div className="quantity-controls">
                      <button
                        onClick={() => removeProduct(product.id)}
                        disabled={
                          isProcessing || !cart[product.id]
                        }
                        aria-label={`${t.remove} ${t.products[product.id]}`}
                      >
                        −
                      </button>

                      <strong>{cart[product.id] || 0}</strong>

                      <button
                        onClick={() => addProduct(product.id)}
                        disabled={isProcessing}
                        aria-label={`${t.add} ${t.products[product.id]}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              </>
              )}
            </div>

            <aside className="checkout-card">
              <div className="checkout-heading">
                <span>💰</span>

                <div>
                  <span className="eyebrow">{t.almostThere}</span>
                  <h2>{t.checkout}</h2>
                </div>
              </div>

              <div className="basket-list">
                <div className="basket-list-title">🧺 {t.marketHints.yourBasket}</div>
                {Object.keys(cart).length === 0 && (
                  <p className="basket-empty">{t.marketHints.basketEmpty}</p>
                )}
                {products
                  .filter((product) => (cart[product.id] || 0) > 0)
                  .map((product) => (
                    <div className="basket-row" key={product.id}>
                      <span>
                        {product.emoji} {t.products[product.id]}
                      </span>
                      <strong>× {cart[product.id]}</strong>
                      <span>₦{(product.price * cart[product.id]).toLocaleString()}</span>
                      <button
                        type="button"
                        className="basket-remove"
                        onClick={() => {
                          playSound("click");
                          removeProduct(product.id);
                        }}
                        disabled={isProcessing}
                        aria-label={`${t.marketHints.removeOne} ${t.products[product.id]}`}
                      >
                        −1
                      </button>
                    </div>
                  ))}
                {flash && (
                  <div className="basket-toast" role="status">
                    ✓ {t.marketHints.removed}: {t.products[flash.id]} (−1)
                  </div>
                )}
              </div>

              <div className="basket-total">
                <span>{t.basketTotal}</span>
                <strong>₦{total.toLocaleString()}</strong>
              </div>

              <div className="hint-row">
                <button
                  type="button"
                  className="hint-button"
                  onClick={() => revealHint("total")}
                  disabled={isProcessing || !!revealed[`${orderIndex}-total`]}
                >
                  💡 {t.marketHints.hintTotal} (−{HINT_COST})
                </button>
                <button
                  type="button"
                  className="hint-button"
                  onClick={() => revealHint("change")}
                  disabled={isProcessing || !!revealed[`${orderIndex}-change`]}
                >
                  💡 {t.marketHints.hintChange} (−{HINT_COST})
                </button>
              </div>

              <label htmlFor="total-answer">
                {t.totalQuestion}
              </label>

              <input
                id="total-answer"
                type="number"
                min="0"
                value={totalAnswer}
                onChange={(event) =>
                  setTotalAnswer(event.target.value)
                }
                placeholder={t.enterTotal}
                disabled={isProcessing}
              />

              <label htmlFor="change-answer">
                {t.changeQuestion}
              </label>

              <input
                id="change-answer"
                type="number"
                min="0"
                value={changeAnswer}
                onChange={(event) =>
                  setChangeAnswer(event.target.value)
                }
                placeholder={t.enterChange}
                disabled={isProcessing}
              />

              <button
                className="play-button checkout-button"
                onClick={() => {
                  playSound("click");
                  submitOrder();
                }}
                disabled={isProcessing}
              >
                {isProcessing
                  ? `${t.completed} ✓`
                  : t.complete}
              </button>

              {message && (
                <p className="game-message" role="status">
                  {message}
                </p>
              )}

              <div className="checkout-tip">{t.tip}</div>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;