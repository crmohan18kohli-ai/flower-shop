import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';

// ============================================================================
// SHOP SETTINGS — Edit the WhatsApp number, delivery rate, or flower list below
// ============================================================================

// Shop WhatsApp number in international format (country code + number, no '+' or spaces)
const WA_NUMBER = '919363382720';

// Delivery charge per kilogram (in ₹)
const DELIVERY_RATE_PER_KG = 40;

// Weight step in grams for the cart − / + controls
const WEIGHT_STEP_GRAMS = 250;

// Weight choices shown in each flower card's dropdown
const WEIGHT_OPTIONS = [
  { label: '250 g', grams: 250 },
  { label: '500 g', grams: 500 },
  { label: '1 kg', grams: 1000 },
];

type TileTheme = 'pink' | 'yellow' | 'green';

interface Product {
  id: string;
  name: string;
  pricePerKg: number;
  emoji: string;
  tileTheme: TileTheme;
  description: string;
}

// Product catalog — edit flower names, prices (per kg), emojis, or descriptions here
const PRODUCTS: Product[] = [
  {
    id: 'red-rose',
    name: 'Red rose',
    pricePerKg: 100,
    emoji: '🌹',
    tileTheme: 'pink',
    description: 'Fresh, fragrant red roses handpicked daily for pooja, garlands, and gifting.',
  },
  {
    id: 'pink-rose',
    name: 'Pink rose',
    pricePerKg: 120,
    emoji: '🌸',
    tileTheme: 'pink',
    description: 'Soft pink blooms ideal for bouquets, home decor, and family celebrations.',
  },
  {
    id: 'yellow-flower',
    name: 'Yellow flower',
    pricePerKg: 80,
    emoji: '🌼',
    tileTheme: 'yellow',
    description: 'Bright golden petals suited for auspicious rituals, festivals, and doorways.',
  },
  {
    id: 'white-flower',
    name: 'White flower',
    pricePerKg: 100,
    emoji: '💮',
    tileTheme: 'green',
    description: 'Crisp, soothing white flowers fresh for daily prayers and temple offerings.',
  },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

interface CartItem {
  productId: string;
  grams: number;
}

/** Format a rupee amount using Indian numbering (e.g., ₹50, ₹1,200). */
function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

/** Format grams cleanly as "250 g", "500 g", "750 g", "1 kg", "1.25 kg", etc. */
function formatWeight(grams: number): string {
  if (grams < 1000) {
    return `${grams} g`;
  }
  const kg = Number((grams / 1000).toFixed(2));
  return `${kg} kg`;
}

/** Calculate line price for a given weight in grams. */
function calculateLinePrice(pricePerKg: number, grams: number): number {
  return (pricePerKg * grams) / 1000;
}

/** Return today's local date as YYYY-MM-DD for the date picker's min attribute. */
function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Return soft light/dark background classes for each product card tile. */
function getTileClasses(theme: TileTheme): string {
  switch (theme) {
    case 'pink':
      return 'bg-[#FDEBF1] dark:bg-[#331B24]';
    case 'yellow':
      return 'bg-[#FEF6DC] dark:bg-[#322914]';
    case 'green':
      return 'bg-[#E7F4EC] dark:bg-[#192F23]';
  }
}

// ============================================================================
// DECORATIVE HERO FLOWER SVG (overlapping rose petals + marigold gold center)
// ============================================================================

function HeroFlowerSvg({ className }: { className?: string }) {
  const outerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const midAngles = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5];
  const innerAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const stamenAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle botanical leaves tucked behind the bloom */}
      <ellipse
        cx="84"
        cy="238"
        rx="54"
        ry="24"
        transform="rotate(-38 84 238)"
        fill="#1E6042"
        opacity="0.9"
      />
      <ellipse
        cx="238"
        cy="88"
        rx="48"
        ry="21"
        transform="rotate(-38 238 88)"
        fill="#1E6042"
        opacity="0.85"
      />
      <ellipse
        cx="244"
        cy="232"
        rx="44"
        ry="19"
        transform="rotate(34 244 232)"
        fill="#1B563B"
        opacity="0.85"
      />

      {/* Outer ring of deep rose petals */}
      <g>
        {outerAngles.map((angle) => (
          <ellipse
            key={`outer-${angle}`}
            cx="160"
            cy="88"
            rx="34"
            ry="66"
            transform={`rotate(${angle} 160 160)`}
            fill="#C92A62"
            fillOpacity="0.92"
          />
        ))}
      </g>

      {/* Middle ring of vibrant pink overlapping petals */}
      <g>
        {midAngles.map((angle) => (
          <ellipse
            key={`mid-${angle}`}
            cx="160"
            cy="102"
            rx="28"
            ry="54"
            transform={`rotate(${angle} 160 160)`}
            fill="#E35084"
            fillOpacity="0.92"
          />
        ))}
      </g>

      {/* Inner ring of soft blush petals */}
      <g>
        {innerAngles.map((angle) => (
          <ellipse
            key={`inner-${angle}`}
            cx="160"
            cy="120"
            rx="20"
            ry="38"
            transform={`rotate(${angle} 160 160)`}
            fill="#F69BB9"
            fillOpacity="0.94"
          />
        ))}
      </g>

      {/* Warm marigold gold center */}
      <circle cx="160" cy="160" r="34" fill="#D9870B" />
      <circle cx="160" cy="160" r="27" fill="#F2A31B" />
      <circle cx="160" cy="160" r="16" fill="#FFCA57" />

      {/* Delicate stamen dots around the center */}
      <g>
        {stamenAngles.map((angle) => (
          <circle
            key={`stamen-${angle}`}
            cx="160"
            cy="126"
            r="2.6"
            transform={`rotate(${angle} 160 160)`}
            fill="#FFE394"
          />
        ))}
      </g>
    </svg>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  // Cart state stored in memory (array of { productId, grams })
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Selected weight in each product card's dropdown (defaults to 250 g)
  const [selectedWeights, setSelectedWeights] = useState<Record<string, number>>(() =>
    Object.fromEntries(PRODUCTS.map((product) => [product.id, 250]))
  );

  // Tracks which product cards recently showed "Added ✓"
  const [recentlyAdded, setRecentlyAdded] = useState<Record<string, boolean>>({});
  const addedTimersRef = useRef<Record<string, number>>({});

  // Checkout form fields inside the cart drawer
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [cardMessage, setCardMessage] = useState('');
  const [formError, setFormError] = useState('');

  // Refs for accessible focus management on the cart drawer
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const closeDrawerButtonRef = useRef<HTMLButtonElement>(null);
  const wasCartOpenRef = useRef(false);

  // Clean up any pending "Added ✓" timeouts if the component unmounts
  useEffect(() => {
    const timers = addedTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  // Close the cart drawer when pressing the Escape key and lock background scroll
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
      closeDrawerButtonRef.current?.focus();
    } else {
      document.body.style.overflow = '';
      if (wasCartOpenRef.current) {
        cartButtonRef.current?.focus();
      }
    }
    wasCartOpenRef.current = isCartOpen;

    if (!isCartOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsCartOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  // Add a flower with its selected weight; if already in cart, increase its weight
  function handleAddToCart(productId: string) {
    const gramsToAdd = selectedWeights[productId] ?? 250;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.productId === productId);
      if (existingIndex === -1) {
        return [...prevCart, { productId, grams: gramsToAdd }];
      }
      return prevCart.map((item, idx) =>
        idx === existingIndex ? { ...item, grams: item.grams + gramsToAdd } : item
      );
    });

    // Clear any "cart is empty" validation message once an item is added
    setFormError('');

    // Briefly show "Added ✓" on the clicked button
    setRecentlyAdded((prev) => ({ ...prev, [productId]: true }));
    if (addedTimersRef.current[productId]) {
      window.clearTimeout(addedTimersRef.current[productId]);
    }
    addedTimersRef.current[productId] = window.setTimeout(() => {
      setRecentlyAdded((prev) => ({ ...prev, [productId]: false }));
      delete addedTimersRef.current[productId];
    }, 1400);
  }

  // Change a cart item's weight in steps of 250 g; remove line when it reaches 0
  function handleAdjustWeight(productId: string, deltaGrams: number) {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.productId === productId
            ? { ...item, grams: item.grams + deltaGrams }
            : item
        )
        .filter((item) => item.grams > 0)
    );
  }

  // Build detailed cart items with product metadata and calculated prices
  const detailedCart = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) {
        return null;
      }
      const linePrice = calculateLinePrice(product.pricePerKg, item.grams);
      return {
        ...item,
        product,
        linePrice,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  // Order summary math
  const totalGrams = detailedCart.reduce((sum, item) => sum + item.grams, 0);
  const flowersSubtotal = detailedCart.reduce((sum, item) => sum + item.linePrice, 0);
  const deliveryCharge = Math.round((DELIVERY_RATE_PER_KG * totalGrams) / 1000);
  const grandTotal = flowersSubtotal + deliveryCharge;

  const todayMinDate = getTodayDateString();

  // Validate checkout form and open WhatsApp with the pre-filled order message
  function handleWhatsAppSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (detailedCart.length === 0) {
      setFormError('Your cart is empty. Please add some flowers before placing an order.');
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedPhone = customerPhone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    const trimmedAddress = customerAddress.trim();
    const trimmedDate = deliveryDate.trim();
    const trimmedCardMessage = cardMessage.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }

    if (phoneDigits.length < 10) {
      setFormError('Please enter a valid phone number with at least 10 digits.');
      return;
    }

    if (!trimmedAddress) {
      setFormError('Please enter your delivery address.');
      return;
    }

    setFormError('');

    // Format the WhatsApp message exactly as specified
    const itemLines = detailedCart.map(
      (item) =>
        `• ${item.product.name} – ${formatWeight(item.grams)} = ${formatPrice(item.linePrice)}`
    );

    const detailLines = [
      `Name: ${trimmedName}`,
      `Phone: ${trimmedPhone}`,
      `Address: ${trimmedAddress}`,
    ];

    if (trimmedDate) {
      detailLines.push(`Delivery date: ${trimmedDate}`);
    }

    if (trimmedCardMessage) {
      detailLines.push(`Card message: ${trimmedCardMessage}`);
    }

    const message = [
      'New order – AGRJ Flowers',
      '',
      ...itemLines,
      '',
      `Flowers: ${formatPrice(flowersSubtotal)}`,
      `Delivery: ${formatPrice(deliveryCharge)}`,
      `Total: ${formatPrice(grandTotal)}`,
      '',
      ...detailLines,
    ].join('\n');

    const whatsappUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp in a new browser tab
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#F7F9F5] text-[#16241C] dark:bg-[#0E1511] dark:text-[#ECF2EC]"
    >
      {/* ================================================================== */}
      {/* 1. STICKY TOP BAR                                                  */}
      {/* ================================================================== */}
      <header className="sticky top-0 z-30 border-b border-[#DFE6DC] bg-[#F7F9F5]/95 backdrop-blur-md dark:border-[#24322A] dark:bg-[#0E1511]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Logo on the left */}
          <a
            href="#top"
            className="font-serif text-xl font-semibold tracking-tight text-[#14452F] whitespace-nowrap shrink-0 dark:text-[#EAF3EC]"
          >
            AGRJ Flowers
          </a>

          {/* Navigation links (hidden on mobile) + Cart button on the right */}
          <div className="flex items-center gap-6 sm:gap-8">
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
              <a
                href="#shop"
                className="text-sm font-medium text-[#2F4438] hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:text-[#C5D4C8] dark:hover:text-white"
              >
                Shop
              </a>
              <a
                href="#how-to-order"
                className="text-sm font-medium text-[#2F4438] hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:text-[#C5D4C8] dark:hover:text-white"
              >
                How to order
              </a>
              <a
                href="#contact"
                className="text-sm font-medium text-[#2F4438] hover:text-[#14452F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:text-[#C5D4C8] dark:hover:text-white"
              >
                Contact
              </a>
            </nav>

            <button
              ref={cartButtonRef}
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Open cart, ${cart.length} ${cart.length === 1 ? 'item' : 'items'}`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#14452F] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1B593D] active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer dark:bg-[#1E6042] dark:hover:bg-[#267551]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Cart ({cart.length})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ================================================================ */}
        {/* 2. HERO SECTION (DEEP LEAF GREEN)                                */}
        {/* ================================================================ */}
        <section className="bg-[#14452F] text-white">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-between md:gap-12">
              {/* Decorative pink flower — shown above text and smaller on mobile, right side and larger on desktop */}
              <div className="order-1 flex justify-center md:order-2 md:shrink-0">
                <HeroFlowerSvg className="h-44 w-44 sm:h-52 sm:w-52 md:h-72 md:w-72 lg:h-80 lg:w-80 drop-shadow-[0_18px_36px_rgba(0,0,0,0.22)]" />
              </div>

              {/* Hero headline, intro text, and buttons */}
              <div className="order-2 max-w-xl text-center md:order-1 md:text-left">
                <h1 className="font-serif text-5xl font-semibold tracking-tight text-white [text-wrap:balance] sm:text-6xl lg:text-7xl leading-[1.06]">
                  AGRJ Flowers
                </h1>

                <p className="mt-5 text-base leading-relaxed text-[#E3EFE7] sm:text-lg">
                  Fresh roses and flowers from Srirangam, Trichy. Choose your flowers by the kilo,
                  send your order on WhatsApp, and we deliver.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 md:justify-start">
                  <a
                    href="#shop"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#F2A31B] px-6 py-3 text-base font-semibold text-[#13291D] transition-colors hover:bg-[#E09412] whitespace-nowrap shrink-0"
                  >
                    Order flowers
                  </a>

                  <a
                    href="#how-to-order"
                    className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-white/60 px-6 py-3 text-base font-semibold text-white transition-colors hover:border-white hover:bg-white/10 whitespace-nowrap shrink-0"
                  >
                    How it works
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 3. SHOP SECTION — "OUR FLOWERS"                                  */}
        {/* ================================================================ */}
        <section
          id="shop"
          className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#14452F] sm:text-4xl dark:text-[#EAF3EC]">
              Our flowers
            </h2>
            <p className="mt-2.5 text-base text-[#4A5E52] dark:text-[#B3C4B8]">
              Tap Add to choose your flowers. All prices are per kg.
            </p>
          </div>

          {/* Responsive product grid (auto-fill, min 220px) */}
          <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-6">
            {PRODUCTS.map((product) => {
              const selectedGrams = selectedWeights[product.id] ?? 250;
              const isAdded = Boolean(recentlyAdded[product.id]);

              return (
                <article
                  key={product.id}
                  className="flex flex-col rounded-2xl border border-[#E2E9DF] bg-white p-4 shadow-[0_2px_10px_rgba(20,69,47,0.04)] transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#24322A] dark:bg-[#151E19] dark:shadow-none"
                >
                  {/* Colored tile at the top with a large emoji */}
                  <div
                    className={`flex h-36 items-center justify-center rounded-xl ${getTileClasses(
                      product.tileTheme
                    )}`}
                  >
                    <span
                      role="img"
                      aria-label={product.name}
                      className="text-6xl leading-none select-none"
                    >
                      {product.emoji}
                    </span>
                  </div>

                  {/* Flower name, short description, and per-kg price */}
                  <div className="mt-4 flex flex-1 flex-col">
                    <h3 className="font-serif text-xl font-semibold text-[#16241C] dark:text-[#F1F6F2]">
                      {product.name}
                    </h3>

                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#4F6357] dark:text-[#AEBFB3]">
                      {product.description}
                    </p>

                    <p className="mt-4 text-lg font-semibold text-[#14452F] tabular-nums dark:text-[#7FD1A6]">
                      {formatPrice(product.pricePerKg)}/kg
                    </p>

                    {/* Weight selector and rose-pink Add button */}
                    <div className="mt-3.5 flex items-center gap-2.5">
                      <label htmlFor={`weight-${product.id}`} className="sr-only">
                        Select weight for {product.name}
                      </label>
                      <select
                        id={`weight-${product.id}`}
                        value={selectedGrams}
                        onChange={(e) =>
                          setSelectedWeights((prev) => ({
                            ...prev,
                            [product.id]: Number(e.target.value),
                          }))
                        }
                        className="min-h-[44px] flex-1 rounded-xl border border-[#D4DED1] bg-[#F7F9F5] px-3 py-2 text-sm font-medium text-[#16241C] tabular-nums transition-colors hover:border-[#A9BCA6] dark:border-[#304237] dark:bg-[#0E1511] dark:text-[#ECF2EC] dark:hover:border-[#4B6656]"
                      >
                        {WEIGHT_OPTIONS.map((option) => (
                          <option key={option.grams} value={option.grams}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product.id)}
                        className="min-h-[44px] min-w-[92px] rounded-xl bg-[#C92A62] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#AE2053] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isAdded ? 'Added ✓' : 'Add'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ================================================================ */}
        {/* 4. HOW TO ORDER SECTION (3 CARDS)                                */}
        {/* ================================================================ */}
        <section
          id="how-to-order"
          className="scroll-mt-20 border-t border-[#E4EBE1] bg-[#EFF4EC]/70 dark:border-[#1E2B24] dark:bg-[#121B16]"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#14452F] sm:text-4xl dark:text-[#EAF3EC]">
              How to order
            </h2>

            <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              <li className="rounded-2xl border border-[#E2E9DF] bg-white p-6 dark:border-[#24322A] dark:bg-[#151E19]">
                <span className="font-serif text-2xl font-semibold text-[#C92A62] tabular-nums dark:text-[#F06B98]">
                  01
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#16241C] dark:text-[#F1F6F2]">
                  Add flowers
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F6357] dark:text-[#AEBFB3]">
                  Pick the flowers you want, choose 250 g, 500 g, or 1 kg, and tap Add.
                </p>
              </li>

              <li className="rounded-2xl border border-[#E2E9DF] bg-white p-6 dark:border-[#24322A] dark:bg-[#151E19]">
                <span className="font-serif text-2xl font-semibold text-[#C92A62] tabular-nums dark:text-[#F06B98]">
                  02
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#16241C] dark:text-[#F1F6F2]">
                  Enter details
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F6357] dark:text-[#AEBFB3]">
                  Open your cart, adjust weights if needed, and fill in your name, phone, and
                  delivery address.
                </p>
              </li>

              <li className="rounded-2xl border border-[#E2E9DF] bg-white p-6 dark:border-[#24322A] dark:bg-[#151E19]">
                <span className="font-serif text-2xl font-semibold text-[#C92A62] tabular-nums dark:text-[#F06B98]">
                  03
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold text-[#16241C] dark:text-[#F1F6F2]">
                  Send on WhatsApp
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4F6357] dark:text-[#AEBFB3]">
                  Tap Send order on WhatsApp to open your ready-made order message and send it
                  straight to us.
                </p>
              </li>
            </ol>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 5. CONTACT SECTION (DEEP LEAF GREEN)                             */}
        {/* ================================================================ */}
        <section id="contact" className="scroll-mt-20 bg-[#14452F] text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Visit or call us
              </h2>
              <p className="mt-3.5 text-base leading-relaxed text-[#E3EFE7] sm:text-lg">
                Fresh flowers every day. Call or WhatsApp us for bulk and function orders.
              </p>

              <div className="mt-7 space-y-2 text-base sm:text-lg">
                <p>
                  <a
                    href={`tel:+${WA_NUMBER}`}
                    className="inline-flex min-h-[44px] items-center font-semibold text-[#F2A31B] underline decoration-[#F2A31B]/60 underline-offset-4 transition-colors hover:text-[#FFBF4D] tabular-nums"
                  >
                    Phone / WhatsApp: +91 93633 82720
                  </a>
                </p>
                <p className="text-[#E3EFE7]">Srirangam, Trichy</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================== */}
      {/* 6. FOOTER                                                          */}
      {/* ================================================================== */}
      <footer className="border-t border-[#DFE6DC] bg-[#F7F9F5] py-6 text-center text-sm text-[#4F6357] dark:border-[#24322A] dark:bg-[#0E1511] dark:text-[#9DB0A2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">© 2026 AGRJ Flowers</div>
      </footer>

      {/* ================================================================== */}
      {/* SLIDE-IN CART & CHECKOUT DRAWER                                    */}
      {/* ================================================================== */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          {/* Dark overlay — clicking it closes the drawer */}
          <div
            className="animate-overlay-in fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setIsCartOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-[#F7F9F5] text-[#16241C] shadow-2xl dark:bg-[#121B16] dark:text-[#ECF2EC]">
            {/* Drawer header */}
            <div className="flex items-center justify-between border-b border-[#DFE6DC] px-5 py-4 dark:border-[#24322A]">
              <h2
                id="cart-drawer-title"
                className="font-serif text-2xl font-semibold text-[#14452F] dark:text-[#EAF3EC]"
              >
                Your order
              </h2>
              <button
                ref={closeDrawerButtonRef}
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#2F4438] transition-colors hover:bg-[#E6EDE3] cursor-pointer dark:text-[#C5D4C8] dark:hover:bg-[#1E2B24]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable drawer content: cart lines, summary, and checkout form */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {/* Cart items or empty state */}
              {detailedCart.length === 0 ? (
                <p className="rounded-xl border border-[#DFE6DC] bg-white p-5 text-center text-sm leading-relaxed text-[#4F6357] dark:border-[#24322A] dark:bg-[#17221C] dark:text-[#AEBFB3]">
                  Your cart is empty. Add some flowers to start your order.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E9DF] rounded-2xl border border-[#E2E9DF] bg-white dark:divide-[#24322A] dark:border-[#24322A] dark:bg-[#17221C]">
                  {detailedCart.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center justify-between gap-3 p-4"
                    >
                      <div className="min-w-0">
                        <p className="font-serif text-base font-semibold text-[#16241C] dark:text-[#F1F6F2]">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 text-sm text-[#4F6357] tabular-nums dark:text-[#AEBFB3]">
                          {formatPrice(item.product.pricePerKg)} per kg ={' '}
                          <span className="font-semibold text-[#14452F] dark:text-[#7FD1A6]">
                            {formatPrice(item.linePrice)}
                          </span>
                        </p>
                      </div>

                      {/* Weight stepper (− / + in 250 g steps) */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleAdjustWeight(item.productId, -WEIGHT_STEP_GRAMS)}
                          aria-label={`Decrease ${item.product.name} weight by 250 g`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4DED1] bg-[#F7F9F5] text-[#16241C] transition-colors hover:bg-[#E7EFE4] cursor-pointer dark:border-[#304237] dark:bg-[#0E1511] dark:text-[#ECF2EC] dark:hover:bg-[#1D2B23]"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <span className="min-w-[60px] text-center text-sm font-semibold tabular-nums text-[#16241C] dark:text-[#F1F6F2]">
                          {formatWeight(item.grams)}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleAdjustWeight(item.productId, WEIGHT_STEP_GRAMS)}
                          aria-label={`Increase ${item.product.name} weight by 250 g`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D4DED1] bg-[#F7F9F5] text-[#16241C] transition-colors hover:bg-[#E7EFE4] cursor-pointer dark:border-[#304237] dark:bg-[#0E1511] dark:text-[#ECF2EC] dark:hover:bg-[#1D2B23]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Order summary rows */}
              <div className="mt-5 rounded-2xl border border-[#E2E9DF] bg-white p-4 dark:border-[#24322A] dark:bg-[#17221C]">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-[#4F6357] dark:text-[#AEBFB3]">
                    <dt>Flowers</dt>
                    <dd className="font-medium text-[#16241C] tabular-nums dark:text-[#ECF2EC]">
                      {formatPrice(flowersSubtotal)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between text-[#4F6357] dark:text-[#AEBFB3]">
                    <dt>Delivery (₹{DELIVERY_RATE_PER_KG} per kg)</dt>
                    <dd className="font-medium text-[#16241C] tabular-nums dark:text-[#ECF2EC]">
                      {formatPrice(deliveryCharge)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E2E9DF] pt-2.5 text-base font-semibold text-[#14452F] dark:border-[#24322A] dark:text-[#EAF3EC]">
                    <dt>Total</dt>
                    <dd className="tabular-nums">{formatPrice(grandTotal)}</dd>
                  </div>
                </dl>
              </div>

              {/* Checkout form */}
              <form onSubmit={handleWhatsAppSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-sm font-medium text-[#16241C] dark:text-[#ECF2EC]"
                  >
                    Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Your full name"
                    className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[#D4DED1] bg-white px-3.5 py-2.5 text-sm text-[#16241C] placeholder:text-[#7F9386] dark:border-[#304237] dark:bg-[#17221C] dark:text-[#ECF2EC] dark:placeholder:text-[#788D7F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-medium text-[#16241C] dark:text-[#ECF2EC]"
                  >
                    Phone number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[#D4DED1] bg-white px-3.5 py-2.5 text-sm text-[#16241C] placeholder:text-[#7F9386] tabular-nums dark:border-[#304237] dark:bg-[#17221C] dark:text-[#ECF2EC] dark:placeholder:text-[#788D7F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-[#16241C] dark:text-[#ECF2EC]"
                  >
                    Delivery address
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    required
                    value={customerAddress}
                    onChange={(e) => {
                      setCustomerAddress(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Door no., street, landmark, Srirangam / Trichy"
                    className="mt-1.5 block w-full rounded-xl border border-[#D4DED1] bg-white px-3.5 py-2.5 text-sm text-[#16241C] placeholder:text-[#7F9386] dark:border-[#304237] dark:bg-[#17221C] dark:text-[#ECF2EC] dark:placeholder:text-[#788D7F]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-date"
                    className="block text-sm font-medium text-[#16241C] dark:text-[#ECF2EC]"
                  >
                    Delivery date
                  </label>
                  <input
                    id="checkout-date"
                    type="date"
                    min={todayMinDate}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[#D4DED1] bg-white px-3.5 py-2.5 text-sm text-[#16241C] tabular-nums dark:border-[#304237] dark:bg-[#17221C] dark:text-[#ECF2EC]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-card-message"
                    className="block text-sm font-medium text-[#16241C] dark:text-[#ECF2EC]"
                  >
                    Message on the card (optional)
                  </label>
                  <input
                    id="checkout-card-message"
                    type="text"
                    value={cardMessage}
                    onChange={(e) => setCardMessage(e.target.value)}
                    placeholder="e.g., Happy Birthday!"
                    className="mt-1.5 block min-h-[44px] w-full rounded-xl border border-[#D4DED1] bg-white px-3.5 py-2.5 text-sm text-[#16241C] placeholder:text-[#7F9386] dark:border-[#304237] dark:bg-[#17221C] dark:text-[#ECF2EC] dark:placeholder:text-[#788D7F]"
                  />
                </div>

                {/* Inline validation error message */}
                {formError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#E5B4C4] bg-[#FDF1F5] px-3.5 py-2.5 text-sm font-medium text-[#9E1C4A] dark:border-[#5D293B] dark:bg-[#2F1620] dark:text-[#F8A5C0]"
                  >
                    {formError}
                  </p>
                )}

                {/* Big green WhatsApp submit button */}
                <button
                  type="submit"
                  className="mt-2 flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#1F7A4C] px-5 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#18623D] active:scale-[0.99] cursor-pointer dark:bg-[#228B56] dark:hover:bg-[#1C7448]"
                >
                  Send order on WhatsApp
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
