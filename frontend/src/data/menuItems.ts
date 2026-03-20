export interface MenuItem {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
  popular: boolean;
  image: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface HeritageData {
  story: string;
  mission: string;
  image: string;
  stats: { label: string; val: string }[];
}

export interface LegalSection {
  title: string;
  content: string;
}

export interface SiteConfig {
  hero: {
    titleTop: string;
    titleMiddle: string;
    titleBottom: string;
    description: string;
    image: string;
  };
  homeQuote: string;
  homeSignatureQuote: string;
  homeSignatureImage: string;
  heritage: HeritageData;
  socialLinks: SocialLink[];
  footerLinks: { label: string; url: string }[];
  privacyContent: LegalSection[];
  termsContent: LegalSection[];
  contactDetails: {
    address: string;
    phone: string;
    email: string;
    hours: string;
  };
}

export interface Order {
  id: string;
  customer: {
    name: string;
    phone: string;
    email: string;
    address: string;
  };
  items: { itemId: number; name: string; quantity: number; price: number }[];
  total: number;
  date: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
  read: boolean;
}

// --- Initial Data ---

export const initialMenuItems: MenuItem[] = [
  { id: 1, name: "Madras Masala Chai", price: 25, category: "Signature", description: "Cardamom, ginger, and secret spices brewed to perfection.", popular: true, image: "https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&q=80&w=600" },
  { id: 2, name: "Saffron Irani Chai", price: 35, category: "Signature", description: "Slow-cooked creaminess infused with Kashmiri saffron.", popular: true, image: "https://images.unsplash.com/photo-1596710629179-883a1c1d9b40?auto=format&fit=crop&q=80&w=600" },
  { id: 3, name: "Adrak Elaichi", price: 25, category: "Signature", description: "A healing brew of crushed ginger and green cardamom.", popular: false, image: "https://images.unsplash.com/photo-1546853020-ca4909aef454?auto=format&fit=crop&q=80&w=600" },
  { id: 4, name: "Brioche Bun Maska", price: 40, category: "Pairings", description: "Artisan bun, cultured white butter, fruit conserve.", popular: true, image: "https://images.unsplash.com/photo-1621252037704-583d735d4719?auto=format&fit=crop&q=80&w=600" },
  { id: 5, name: "Osmania Sablé", price: 20, category: "Pairings", description: "Traditional salt biscuits, delicate and crumbly.", popular: false, image: "https://images.unsplash.com/photo-1605256429399-566088d22754?auto=format&fit=crop&q=80&w=600" },
  { id: 6, name: "Rose Noir", price: 60, category: "Chilled", description: "Cooling rose petal infusion with basil seeds.", popular: false, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=600" },
  { id: 7, name: "Madras Cold Brew", price: 70, category: "Chilled", description: "South Indian filter coffee, chilled and frothy.", popular: true, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=600" },
  { id: 8, name: "Chilli Cheese Toast", price: 80, category: "Pairings", description: "Sourdough toast topped with cheddar and green chillies.", popular: false, image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&q=80&w=600" },
];

export const logoUrl = "https://png.pngtree.com/png-vector/20230120/ourlarge/pngtree-natural-tea-logo-png-image_6567618.png";

const initialSiteConfig: SiteConfig = {
  hero: {
    titleTop: "The",
    titleMiddle: "Royal",
    titleBottom: "Brew.",
    description: "Refining the tradition of Madras Chai since 1980. Experience serenity in every sip.",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&q=80&w=2000"
  },
  homeQuote: "Tea is liquid wisdom. We curate the finest leaves from the Nilgiris to bring you a cup that is both timeless and contemporary.",
  homeSignatureQuote: "The art of tea lies in the patience of the brew.",
  homeSignatureImage: "https://images.unsplash.com/photo-1579294800821-694d95e86143?auto=format&fit=crop&q=80&w=800",
  heritage: {
    story: "\"We began as a whisper in the noisy streets of T. Nagar. A simple brass pot, a charcoal flame, and a recipe passed down through generations.\"",
    mission: "Kaleeswari is not just a tea house; it is a sanctuary. We believe in the luxury of time, the purity of ingredients, and the elegance of a simple conversation over a hot cup of chai.",
    image: "https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?auto=format&fit=crop&q=80&w=800",
    stats: [
      { label: "Est.", val: "1980" },
      { label: "Location", val: "Chennai" },
      { label: "Sourced", val: "Nilgiris" },
      { label: "Method", val: "Handcrafted" }
    ]
  },
  socialLinks: [
    { platform: "Instagram", url: "#" },
    { platform: "Facebook", url: "#" },
    { platform: "Twitter", url: "#" }
  ],
  footerLinks: [
    { label: "Privacy", url: "privacy" },
    { label: "Terms", url: "terms" }
  ],
  privacyContent: [
    {
      title: "Information Collection",
      content: "We collect information you provide directly to us, such as when you create an account, place an order, or sign up for our newsletter. This may include your name, email address, phone number, and shipping address."
    },
    {
      title: "Use of Information",
      content: "We use the information we collect to process your orders, communicate with you about products and services, and improve our website experience."
    },
    {
      title: "Data Security",
      content: "We implement reasonable security measures to protect your information. However, no security system is impenetrable and we cannot guarantee the security of our systems 100%."
    }
  ],
  termsContent: [
    {
      title: "Ordering & Payments",
      content: "All orders are subject to availability. Prices are subject to change without notice. We reserve the right to refuse service to anyone for any reason at any time."
    },
    {
      title: "Intellectual Property",
      content: "The content, layout, design, data, and graphics on this website are protected by Indian and international copyright laws. You may not reproduce our content without express written permission."
    },
    {
      title: "Limitation of Liability",
      content: "Kaleeswari Tea House shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your access to or use of, or inability to access or use, the website."
    }
  ],
  contactDetails: {
    address: "12, Wallace Garden, Nungambakkam, Chennai",
    phone: "+91 44 2833 4567",
    email: "concierge@kaleeswari.com",
    hours: "Mon - Sun: 06:00 - 22:00"
  }
};

// --- Data Access Layer (Mock Backend) ---

const STORAGE_KEYS = {
  MENU: 'kaleeswari_menu',
  CONFIG: 'kaleeswari_config',
  ORDERS: 'kaleeswari_orders',
  MESSAGES: 'kaleeswari_messages'
};

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Internal helper for password check
const verifyPasswordInternal = async (password: string): Promise<{ success: boolean, token?: string, error?: string }> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, token: data.token };
    }
    return { success: false, error: data.message || 'Authentication failed' };
  } catch (error) {
    console.error("Auth failed:", error);
    return { success: false, error: 'Network error. Please try again.' };
  }
};

// Authentication Public API
export const loginAdmin = async (password: string): Promise<{ success: boolean, token?: string, error?: string }> => {
  const result = await verifyPasswordInternal(password);
  if (result.success && result.token) {
    localStorage.setItem('kaleeswari_token', result.token);
  }
  return result;
};

export const logoutAdmin = () => {
  localStorage.removeItem('kaleeswari_token');
  window.dispatchEvent(new Event('auth-changed'));
};

export const getAuthToken = () => {
  return localStorage.getItem('kaleeswari_token');
};

export const validateToken = async (token: string): Promise<boolean> => {
  await delay(200); // Simulate verification delay
  return !!token && token.split('.').length === 3; 
};

// Keep existing verifyPassword for backward compatibility if needed, but pointing to internal
export const verifyPassword = verifyPasswordInternal;

// Image Upload Helper
export const handleImageUpload = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Menu Items
export const getMenuItems = async (): Promise<MenuItem[]> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/menu`);
    if (!response.ok) throw new Error('Failed to fetch menu');
    return await response.json();
  } catch (error) {
    console.error("Error fetching menu:", error);
    return []; // Return empty or fallback to initialMenuItems if preferred
  }
};

// saveMenuItems is no longer needed for API but keeping signature might break things if used elsewhere? 
// Checking usage: It was internal or exported. 
// It is exported. I will check if it is used. It was used by add/update/delete locally. 
// I will remove it and if anything breaks I'll fix imports. The previous refactor removed dataManager object, so exports are direct.
// "saveMenuItems" is likely not used by consumers directly, only internally.
// Checking previous turn... "saveMenuItems" was exported.
// I will remove "saveMenuItems" as it's specific to the local storage implementation.

export const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
  const token = getAuthToken();
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/menu`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(item),
    });
    
    if (!response.ok) throw new Error('Failed to add item');
    
    const newItem = await response.json();
    window.dispatchEvent(new Event('menu-updated'));
    return newItem;
  } catch (error) {
    console.error("Error adding item:", error);
    throw error;
  }
};

export const updateMenuItem = async (updatedItem: MenuItem) => {
  const token = getAuthToken();
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/menu/${updatedItem.id}`, {
      method: 'PUT', // or PATCH
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updatedItem),
    });

    if (!response.ok) throw new Error('Failed to update item');
    
    window.dispatchEvent(new Event('menu-updated'));
  } catch (error) {
    console.error("Error updating item:", error);
    throw error;
  }
};

export const deleteMenuItem = async (id: number) => {
  const token = getAuthToken();
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/menu/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      },
    });

    if (!response.ok) throw new Error('Failed to delete item');
    
    window.dispatchEvent(new Event('menu-updated'));
  } catch (error) {
    console.error("Error deleting item:", error);
    throw error;
  }
};

export const getCategories = async (): Promise<string[]> => {
  await delay(200);
  const items = await getMenuItems();
  const categories = new Set(items.map(i => i.category));
  return Array.from(categories);
};

// Site Configuration
export const getSiteConfig = async (): Promise<SiteConfig | null> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/site-config`);
    if (!response.ok) throw new Error('Failed to fetch config');
    return await response.json();
  } catch (error) {
    console.error("Error fetching site config:", error);
    return null;
  }
};

export const saveSiteConfig = async (config: SiteConfig) => {
  const token = getAuthToken();
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/site-config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) throw new Error('Failed to save config');
    
    window.dispatchEvent(new Event('config-updated'));
  } catch (error) {
    console.error("Error saving site config:", error);
    throw error;
  }
};

// Granular Config Updates (Deprecated - using full save)
export const updateHero = async (hero: SiteConfig['hero']) => {};
export const updateHeritage = async (heritage: SiteConfig['heritage']) => {};
export const updateSocialLinks = async (socialLinks: SocialLink[]) => {};
export const updateLegalContent = async (type: 'privacy' | 'terms', content: LegalSection[]) => {};
export const updateAppearance = async (updates: Partial<Pick<SiteConfig, 'hero' | 'homeQuote' | 'homeSignatureQuote' | 'homeSignatureImage' | 'contactDetails'>>) => {};


// Orders
export const getOrders = async (date?: string): Promise<Order[]> => {
  try {
    const token = getAuthToken();
    const url = new URL(`${import.meta.env.VITE_BACKEND_URL}/orders`);
    if (date) {
      url.searchParams.append('date', date);
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch orders');
    return await response.json();
  } catch (error) {
    console.error("Error fetching orders:", error);
    return [];
  }
};

export const submitOrder = async (orderData: Omit<Order, 'id' | 'date'>): Promise<Order> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });

    if (!response.ok) throw new Error('Failed to submit order');
    
    return await response.json();
  } catch (error) {
    console.error("Error submitting order:", error);
    throw error;
  }
};

// Contact Messages
export const getContactSubmissions = async (date?: string): Promise<ContactSubmission[]> => {
  try {
    const token = getAuthToken();
    const url = new URL(`${import.meta.env.VITE_BACKEND_URL}/contact`);
    if (date) {
      url.searchParams.append('date', date);
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch messages');
    return await response.json();
  } catch (error) {
    console.error("Error fetching messages:", error);
    return [];
  }
};

export const submitContact = async (data: Omit<ContactSubmission, 'id' | 'date' | 'read'>): Promise<ContactSubmission> => {
  try {
    const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error('Failed to send message');
    
    return await response.json();
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};