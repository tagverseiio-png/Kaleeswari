import { useState, useEffect } from 'react';
import { SectionHeading } from '../components/SectionHeading';
import { Button } from '../components/Button';
import {
  MenuItem, SiteConfig, Order, ContactSubmission, LegalSection,
  getMenuItems, getSiteConfig, getOrders, getContactSubmissions,
  updateMenuItem, addMenuItem, deleteMenuItem, saveSiteConfig,
  handleImageUpload
} from '../data/menuItems';
import { Trash2, Edit2, Plus, Save, X, LayoutGrid, FileText, Share2, Scale, Upload, Image as ImageIcon, LogOut, Inbox, ShoppingBag, MessageSquare, Minus, Settings, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AdminPage = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'menu' | 'heritage' | 'social' | 'legal' | 'inbox' | 'appearance'>('menu');
  const [inboxTab, setInboxTab] = useState<'orders' | 'concierge'>('orders');
  
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [config, setConfig] = useState<SiteConfig | null>(null); 
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactSubmission[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [activeDetail, setActiveDetail] = useState<{ type: 'order' | 'message', data: any } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);

  useEffect(() => {
    loadData();
    window.addEventListener('menu-updated', loadData);
    window.addEventListener('config-updated', loadData);
    return () => {
      window.removeEventListener('menu-updated', loadData);
      window.removeEventListener('config-updated', loadData);
    };
  }, []);

  useEffect(() => {
    fetchInboxData(selectedDate);
  }, [selectedDate]);

  const fetchInboxData = async (date: string) => {
    setIsOrdersLoading(true);
    try {
      const [fetchedOrders, fetchedMessages] = await Promise.all([
        getOrders(date),
        getContactSubmissions(date)
      ]);
      setOrders(fetchedOrders.reverse());
      setMessages(fetchedMessages.reverse());
    } catch (err) {
      showNotification('Failed to fetch inbox data');
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const loadData = async () => {
    const fetchedMenuItems = await getMenuItems();
    setMenuItems(fetchedMenuItems);
    const fetchedConfig = await getSiteConfig();
    setConfig(fetchedConfig);
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveItem = async () => {
    if (!editingItem?.name || !editingItem?.price || !editingItem?.category) return;
    
    // Store previous state for rollback
    const previousItems = [...menuItems];
    
    // Optimistic Update for editing
    if (editingItem.id) {
       setMenuItems(prev => prev.map(item => item.id === editingItem.id ? { ...item, ...editingItem } as MenuItem : item));
       setIsModalOpen(false); // Close modal immediately for better UX
    } else {
       setIsSaving(true); // Only show syncing for new items
    }

    try {
      if (editingItem.id) {
        await updateMenuItem(editingItem as MenuItem);
        showNotification('Item updated successfully');
        setEditingItem(null);
      } else {
        await addMenuItem(editingItem as Omit<MenuItem, 'id'>);
        showNotification('Item created successfully');
        setIsModalOpen(false);
        setEditingItem(null);
      }
    } catch (err) {
      // Revert state on error
      if (editingItem.id) {
         setMenuItems(previousItems);
         setIsModalOpen(true); // Re-open if it failed
      }
      showNotification('Failed to save item');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      // Store previous state for rollback
      const previousItems = [...menuItems];
      
      // Optimistic Delete
      setMenuItems(prev => prev.filter(item => item.id !== id));
      
      try {
        await deleteMenuItem(id);
        showNotification('Item deleted');
      } catch (err) {
        // Revert state on error
        setMenuItems(previousItems);
        showNotification('Failed to delete');
      }
    }
  };

  const handleSaveAppearance = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await saveSiteConfig(config);
      showNotification('Appearance settings saved');
    } catch (err) {
      showNotification('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveHeritage = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await saveSiteConfig(config);
      showNotification('Heritage content saved');
    } catch (err) {
      showNotification('Failed to save heritage');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSocial = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await saveSiteConfig(config);
      showNotification('Social links saved');
    } catch (err) {
      showNotification('Failed to save social links');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveLegal = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await saveSiteConfig(config);
      showNotification('Legal pages saved');
    } catch (err) {
      showNotification('Failed to save legal content');
    } finally {
      setIsSaving(false);
    }
  };

  // Helper for UI state manipulation before save
  const updateLocalConfig = (updates: Partial<SiteConfig>) => {
    setConfig(prev => prev ? ({ ...prev, ...updates }) : null);
  };

  const handleStatChange = (index: number, field: 'label' | 'val', value: string) => {
    if (!config) return;
    const newStats = [...config.heritage.stats];
    newStats[index] = { ...newStats[index], [field]: value };
    updateLocalConfig({ heritage: { ...config.heritage, stats: newStats } });
  };

  const handleSocialChange = (index: number, url: string) => {
    if (!config) return;
    const newSocials = [...config.socialLinks];
    newSocials[index] = { ...newSocials[index], url };
    updateLocalConfig({ socialLinks: newSocials });
  };

  const handleLegalChange = (type: 'privacy' | 'terms', index: number, field: keyof LegalSection, value: string) => {
    if (!config) return;
    const targetKey = type === 'privacy' ? 'privacyContent' : 'termsContent';
    const newSections = [...config[targetKey]];
    newSections[index] = { ...newSections[index], [field]: value };
    updateLocalConfig({ [targetKey]: newSections });
  };

  const addLegalSection = (type: 'privacy' | 'terms') => {
    if (!config) return;
    const targetKey = type === 'privacy' ? 'privacyContent' : 'termsContent';
    const newSections = [...config[targetKey], { title: 'New Section', content: '' }];
    updateLocalConfig({ [targetKey]: newSections });
  };

  const removeLegalSection = (type: 'privacy' | 'terms', index: number) => {
    if (!config) return;
    const targetKey = type === 'privacy' ? 'privacyContent' : 'termsContent';
    const newSections = config[targetKey].filter((_, i) => i !== index);
    updateLocalConfig({ [targetKey]: newSections });
  };

  const onImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: 'item' | 'heritage' | 'home-signature' | 'hero') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await handleImageUpload(file);
      if (target === 'item' && editingItem) {
        setEditingItem({ ...editingItem, image: base64 });
      } else if (target === 'heritage' && config) {
        updateLocalConfig({ heritage: { ...config.heritage, image: base64 } });
      } else if (target === 'home-signature' && config) {
        updateLocalConfig({ homeSignatureImage: base64 });
      } else if (target === 'hero' && config) {
        updateLocalConfig({ hero: { ...config.hero, image: base64 } });
      }
    } catch (err) {
      console.error(err);
      showNotification(err instanceof Error ? err.message : 'Failed to upload image');
    }
  };

  if (!config) {
    return (
      <div className="pt-32 min-h-screen bg-[#FEFBF6] flex flex-col items-center justify-center">
         <Loader2 size={48} className="animate-spin text-red-950 mb-4" />
         <p className="font-serif text-red-950">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen bg-[#FEFBF6]">
      <div className="container mx-auto px-6">
        <SectionHeading title="Dashboard" subtitle="Admin" />

        {notification && (
          <div className="fixed top-24 right-6 bg-green-800 text-white px-6 py-3 rounded shadow-xl z-50 animate-fade-in flex items-center gap-2">
            {notification}
          </div>
        )}

        {isSaving && (
          <div className="fixed top-24 right-6 bg-amber-600 text-white px-6 py-3 rounded shadow-xl z-50 animate-fade-in flex items-center gap-3">
            <Loader2 size={18} className="animate-spin" />
            Synchronizing...
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8 mt-12">
          {/* Sidebar */}
          <div className="md:w-64 flex flex-col gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'menu' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <LayoutGrid size={20} /> Menu
            </button>
            <button
              onClick={() => setActiveTab('inbox')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'inbox' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <Inbox size={20} /> Inbox
            </button>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'appearance' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <Settings size={20} /> Appearance
            </button>
            <button
              onClick={() => setActiveTab('heritage')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'heritage' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <FileText size={20} /> Heritage
            </button>
            <button
              onClick={() => setActiveTab('social')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'social' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <Share2 size={20} /> Social Links
            </button>
            <button
              onClick={() => setActiveTab('legal')}
              className={`flex items-center gap-3 px-6 py-4 text-left font-serif text-lg transition-colors ${activeTab === 'legal' ? 'bg-red-950 text-white' : 'bg-white text-red-950 hover:bg-red-50'}`}
            >
              <Scale size={20} /> Legal Pages
            </button>
            
            <div className="mt-8 pt-8 border-t border-red-100">
               <button
                  onClick={logout}
                  className="flex items-center gap-3 px-6 py-4 text-left font-serif text-lg text-red-400 hover:text-red-950 transition-colors w-full"
               >
                  <LogOut size={20} /> Logout
               </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-grow bg-white p-8 border border-red-100 shadow-sm min-h-[600px]">
            
            {/* --- MENU TAB --- */}
            {activeTab === 'menu' && (
              <div>
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-serif text-red-950">Menu Items</h2>
                  <Button variant="primary" onClick={() => {
                    setEditingItem({ category: 'Signature', popular: false, price: 0, image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&q=80&w=600' });
                    setIsModalOpen(true);
                  }}>
                    <Plus size={18} className="mr-2" /> Add Item
                  </Button>
                </div>

                <div className="space-y-4">
                  {menuItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 border border-red-50 hover:border-red-200 transition-colors bg-stone-50/50">
                      <div className="flex items-center gap-4">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-full" />
                        <div>
                          <h4 className="font-serif text-lg text-red-950">{item.name}</h4>
                          <span className="text-xs uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-1">{item.category}</span>
                          {item.popular && <span className="ml-2 text-xs uppercase tracking-wider text-white bg-red-900 px-2 py-1">Popular</span>}
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="font-serif text-lg text-red-950 self-center">₹{item.price}</div>
                        <button onClick={() => { setEditingItem(item); setIsModalOpen(true); }} className="p-2 text-red-950 hover:text-amber-600">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDeleteItem(item.id)} className="p-2 text-red-950 hover:text-red-600">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- INBOX TAB --- */}
            {activeTab === 'inbox' && (
              <div>
                <div className="flex gap-8 border-b border-red-100 mb-8">
                   <button 
                     onClick={() => setInboxTab('orders')}
                     className={`pb-4 text-sm uppercase tracking-widest font-bold transition-colors ${inboxTab === 'orders' ? 'text-red-950 border-b-2 border-red-950' : 'text-red-300 hover:text-red-800'}`}
                   >
                     Orders
                   </button>
                   <button 
                     onClick={() => setInboxTab('concierge')}
                     className={`pb-4 text-sm uppercase tracking-widest font-bold transition-colors ${inboxTab === 'concierge' ? 'text-red-950 border-b-2 border-red-950' : 'text-red-300 hover:text-red-800'}`}
                   >
                     Concierge
                   </button>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <label className="text-xs uppercase tracking-widest text-red-900/60">Filter Date:</label>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="p-2 border border-red-200 text-red-950 font-serif"
                  />
                </div>

                {inboxTab === 'orders' && (
                  <div className="space-y-6">
                    {isOrdersLoading ? (
                      <div className="flex justify-center py-12">
                        <Loader2 className="animate-spin text-red-950" size={32} />
                      </div>
                    ) : orders.length === 0 ? (
                      <p className="text-red-300 italic">No orders found for this date.</p>
                    ) : (
                      orders.map(order => (
                        <div 
                          key={order.id} 
                          onClick={() => setActiveDetail({ type: 'order', data: order })}
                          className="border border-red-100 p-6 bg-red-50/30 cursor-pointer hover:bg-red-50 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center gap-3">
                                <h3 className="font-serif text-xl text-red-950">#{order.id}</h3>
                              </div>
                              <p className="text-xs text-red-400 mt-1">{new Date(order.date).toLocaleTimeString()}</p>
                            </div>
                            <div className="font-serif text-xl text-red-950">₹{order.total}</div>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-8 text-sm text-red-900/80 mb-6">
                             <div>
                               <h4 className="text-[10px] uppercase tracking-widest font-bold mb-2 text-red-950">Customer</h4>
                               <p>{order.customer.name}</p>
                               <p>{order.customer.phone}</p>
                               <p>{order.customer.email}</p>
                             </div>
                             <div>
                               <h4 className="text-[10px] uppercase tracking-widest font-bold mb-2 text-red-950">Address</h4>
                               <p className="whitespace-pre-line line-clamp-2">{order.customer.address}</p>
                             </div>
                          </div>

                          <div className="border-t border-red-100 pt-4">
                             <h4 className="text-[10px] uppercase tracking-widest font-bold mb-3 text-red-950">Items</h4>
                             <ul className="space-y-2">
                               {order.items.slice(0, 2).map((item, i) => (
                                 <li key={i} className="flex justify-between text-sm">
                                   <span>{item.quantity}x {item.name}</span>
                                   <span>₹{item.price * item.quantity}</span>
                                 </li>
                               ))}
                               {order.items.length > 2 && <li className="text-xs text-red-400 italic">+{order.items.length - 2} more items...</li>}
                             </ul>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {inboxTab === 'concierge' && (
                  <div className="space-y-6">
                    {messages.length === 0 ? (
                      <p className="text-red-300 italic">No messages yet.</p>
                    ) : (
                      messages.map(msg => (
                        <div 
                          key={msg.id} 
                          onClick={() => setActiveDetail({ type: 'message', data: msg })}
                          className="border border-red-100 p-6 bg-white cursor-pointer hover:bg-red-50 transition-all flex gap-6 group"
                        >
                          <div className="w-12 h-12 bg-red-50 text-red-900 rounded-full flex items-center justify-center font-serif text-xl font-bold flex-shrink-0 group-hover:bg-red-200 transition-colors">
                             {msg.name.charAt(0)}
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex justify-between items-start mb-2">
                               <div>
                                 <h3 className="font-serif text-lg text-red-950 group-hover:text-amber-800 transition-colors">{msg.name}</h3>
                                 <p className="text-xs text-red-400">{msg.email}</p>
                               </div>
                               <span className="text-[10px] uppercase tracking-widest text-red-300 whitespace-nowrap ml-4">{new Date(msg.date).toLocaleDateString()}</span>
                            </div>
                            <p className="text-red-900/70 leading-relaxed font-serif text-sm line-clamp-2">{msg.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* --- APPEARANCE TAB --- */}
            {activeTab === 'appearance' && (
              <div className="max-w-3xl space-y-12">
                <div>
                  <h2 className="text-2xl font-serif text-red-950 mb-8">Hero Section</h2>
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Title (3 Lines)</label>
                        <input value={config.hero.titleTop} onChange={e => setConfig({...config, hero: {...config.hero, titleTop: e.target.value}})} className="w-full p-3 border border-red-100 mb-2" placeholder="Line 1" />
                        <input value={config.hero.titleMiddle} onChange={e => setConfig({...config, hero: {...config.hero, titleMiddle: e.target.value}})} className="w-full p-3 border border-red-100 mb-2 font-serif italic" placeholder="Line 2" />
                        <input value={config.hero.titleBottom} onChange={e => setConfig({...config, hero: {...config.hero, titleBottom: e.target.value}})} className="w-full p-3 border border-red-100" placeholder="Line 3" />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Description</label>
                        <textarea value={config.hero.description} onChange={e => setConfig({...config, hero: {...config.hero, description: e.target.value}})} className="w-full p-3 border border-red-100 h-24" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Hero Image</label>
                      <div className="border-2 border-dashed border-red-100 p-4 aspect-square flex flex-col items-center justify-center bg-red-50 relative overflow-hidden">
                        <input type="file" accept="image/*" onChange={e => onImageUpload(e, 'hero')} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                        <img src={config.hero.image} className="absolute inset-0 w-full h-full object-cover opacity-50" />
                        <Upload size={24} className="relative z-0 text-red-900" />
                        <span className="text-[10px] uppercase font-bold mt-2 relative z-0">Change Image</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-red-100 pt-12">
                  <h2 className="text-2xl font-serif text-red-950 mb-8">Home Content</h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Main Quote</label>
                      <textarea value={config.homeQuote} onChange={e => setConfig({...config, homeQuote: e.target.value})} className="w-full p-3 border border-red-100 font-serif italic text-lg" />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Signature Section Quote</label>
                      <input value={config.homeSignatureQuote} onChange={e => setConfig({...config, homeSignatureQuote: e.target.value})} className="w-full p-3 border border-red-100" />
                    </div>
                  </div>
                </div>

                <div className="border-t border-red-100 pt-12">
                  <h2 className="text-2xl font-serif text-red-950 mb-8">Contact Info</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Address</label>
                      <input value={config.contactDetails.address} onChange={e => setConfig({...config, contactDetails: {...config.contactDetails, address: e.target.value}})} className="w-full p-3 border border-red-100" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Phone</label>
                        <input value={config.contactDetails.phone} onChange={e => setConfig({...config, contactDetails: {...config.contactDetails, phone: e.target.value}})} className="w-full p-3 border border-red-100" />
                      </div>
                      <div>
                        <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Email</label>
                        <input value={config.contactDetails.email} onChange={e => setConfig({...config, contactDetails: {...config.contactDetails, email: e.target.value}})} className="w-full p-3 border border-red-100" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Hours</label>
                      <input value={config.contactDetails.hours || ''} onChange={e => setConfig({...config, contactDetails: {...config.contactDetails, hours: e.target.value}})} className="w-full p-3 border border-red-100" placeholder="Mon - Sun: 06:00 - 22:00" />
                    </div>
                  </div>
                </div>

                <Button variant="primary" onClick={handleSaveAppearance} disabled={isSaving} className="w-full">
                  {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                  Save Appearance Settings
                </Button>
              </div>
            )}

            {/* --- HERITAGE TAB --- */}
            {activeTab === 'heritage' && (
              <div className="max-w-2xl">
                <h2 className="text-2xl font-serif text-red-950 mb-8">Heritage Content</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Home Page Signature Image</label>
                    <div className="border-2 border-dashed border-red-100 p-6 flex flex-col items-center justify-center bg-red-50 hover:bg-red-100 transition-colors cursor-pointer relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => onImageUpload(e, 'home-signature')}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      {config.homeSignatureImage ? (
                        <div className="relative w-full h-48">
                          <img src={config.homeSignatureImage} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity">
                            <Upload size={24} className="mr-2" /> Change Image
                          </div>
                        </div>
                      ) : (
                        <div className="text-red-300 flex flex-col items-center">
                          <ImageIcon size={48} className="mb-2" />
                          <span className="text-xs uppercase tracking-widest">Click to Upload</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Heritage Image</label>
                    <div className="border-2 border-dashed border-red-100 p-6 flex flex-col items-center justify-center bg-red-50 hover:bg-red-100 transition-colors cursor-pointer relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => onImageUpload(e, 'heritage')}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      {config.heritage.image ? (
                        <div className="relative w-full h-48">
                          <img src={config.heritage.image} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity">
                            <Upload size={24} className="mr-2" /> Change Image
                          </div>
                        </div>
                      ) : (
                        <div className="text-red-300 flex flex-col items-center">
                          <ImageIcon size={48} className="mb-2" />
                          <span className="text-xs uppercase tracking-widest">Click to Upload</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Story (First Paragraph)</label>
                    <textarea 
                      value={config.heritage.story} 
                      onChange={(e) => setConfig({ ...config, heritage: { ...config.heritage, story: e.target.value } })}
                      className="w-full p-4 border border-red-200 focus:outline-none focus:border-red-950 min-h-[120px] font-serif"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">Mission Statement</label>
                    <textarea 
                      value={config.heritage.mission} 
                      onChange={(e) => setConfig({ ...config, heritage: { ...config.heritage, mission: e.target.value } })}
                      className="w-full p-4 border border-red-200 focus:outline-none focus:border-red-950 min-h-[120px] font-serif"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-4">Stats</label>
                    <div className="grid grid-cols-2 gap-4">
                      {config.heritage.stats.map((stat, i) => (
                        <div key={i} className="flex gap-2">
                           <input 
                              value={stat.label}
                              onChange={(e) => handleStatChange(i, 'label', e.target.value)}
                              className="w-1/3 p-2 border border-red-200 text-xs uppercase"
                           />
                           <input 
                              value={stat.val}
                              onChange={(e) => handleStatChange(i, 'val', e.target.value)}
                              className="w-2/3 p-2 border border-red-200 font-serif"
                           />
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button variant="primary" onClick={handleSaveHeritage} disabled={isSaving} className="mt-8">
                    {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                    Save Heritage Changes
                  </Button>
                </div>
              </div>
            )}

            {/* --- SOCIAL TAB --- */}
            {activeTab === 'social' && (
              <div className="max-w-2xl">
                <h2 className="text-2xl font-serif text-red-950 mb-8">Social Media Links</h2>
                <div className="space-y-6">
                  {config.socialLinks.map((link, i) => (
                    <div key={i}>
                      <label className="block text-xs uppercase tracking-widest text-red-900/60 mb-2">{link.platform}</label>
                      <input 
                        type="text" 
                        value={link.url}
                        onChange={(e) => handleSocialChange(i, e.target.value)}
                        className="w-full p-3 border border-red-200 focus:outline-none focus:border-red-950"
                      />
                    </div>
                  ))}
                  <Button variant="primary" onClick={handleSaveSocial} disabled={isSaving} className="mt-8">
                    {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                    Save Social Links
                  </Button>
                </div>
              </div>
            )}

            {/* --- LEGAL TAB --- */}
            {activeTab === 'legal' && (
              <div className="max-w-4xl">
                <h2 className="text-2xl font-serif text-red-950 mb-8">Legal Pages Content</h2>
                <p className="mb-6 text-sm text-red-900/60 italic">Edit sections for Privacy Policy and Terms & Conditions.</p>
                
                <div className="grid md:grid-cols-2 gap-12">
                   {/* Privacy Editor */}
                   <div className="space-y-6">
                      <div className="flex justify-between items-center border-b border-red-100 pb-2 mb-4">
                        <h3 className="text-lg font-serif text-red-950">Privacy Policy</h3>
                        <button onClick={() => addLegalSection('privacy')} className="text-xs uppercase font-bold text-amber-700 flex items-center gap-1 hover:text-amber-900"><Plus size={14}/> Add Section</button>
                      </div>
                      
                      {config.privacyContent.map((section, i) => (
                        <div key={i} className="border border-red-50 p-4 bg-white relative group">
                           <button onClick={() => removeLegalSection('privacy', i)} className="absolute top-2 right-2 text-red-200 hover:text-red-500"><X size={16} /></button>
                           <div className="mb-3">
                              <label className="block text-[10px] uppercase tracking-widest text-red-900/40 mb-1">Title</label>
                              <input 
                                value={section.title}
                                onChange={(e) => handleLegalChange('privacy', i, 'title', e.target.value)}
                                className="w-full p-2 border-b border-red-100 focus:border-red-950 outline-none font-serif text-red-950"
                                placeholder="Section Title"
                              />
                           </div>
                           <div>
                              <label className="block text-[10px] uppercase tracking-widest text-red-900/40 mb-1">Content</label>
                              <textarea 
                                value={section.content}
                                onChange={(e) => handleLegalChange('privacy', i, 'content', e.target.value)}
                                className="w-full p-2 border border-red-50 focus:border-red-200 outline-none text-sm min-h-[100px]"
                                placeholder="Section content..."
                              />
                           </div>
                        </div>
                      ))}
                   </div>

                   {/* Terms Editor */}
                   <div className="space-y-6">
                      <div className="flex justify-between items-center border-b border-red-100 pb-2 mb-4">
                        <h3 className="text-lg font-serif text-red-950">Terms & Conditions</h3>
                        <button onClick={() => addLegalSection('terms')} className="text-xs uppercase font-bold text-amber-700 flex items-center gap-1 hover:text-amber-900"><Plus size={14}/> Add Section</button>
                      </div>

                      {config.termsContent.map((section, i) => (
                        <div key={i} className="border border-red-50 p-4 bg-white relative group">
                           <button onClick={() => removeLegalSection('terms', i)} className="absolute top-2 right-2 text-red-200 hover:text-red-500"><X size={16} /></button>
                           <div className="mb-3">
                              <label className="block text-[10px] uppercase tracking-widest text-red-900/40 mb-1">Title</label>
                              <input 
                                value={section.title}
                                onChange={(e) => handleLegalChange('terms', i, 'title', e.target.value)}
                                className="w-full p-2 border-b border-red-100 focus:border-red-950 outline-none font-serif text-red-950"
                                placeholder="Section Title"
                              />
                           </div>
                           <div>
                              <label className="block text-[10px] uppercase tracking-widest text-red-900/40 mb-1">Content</label>
                              <textarea 
                                value={section.content}
                                onChange={(e) => handleLegalChange('terms', i, 'content', e.target.value)}
                                className="w-full p-2 border border-red-50 focus:border-red-200 outline-none text-sm min-h-[100px]"
                                placeholder="Section content..."
                              />
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="mt-8 pt-8 border-t border-red-100">
                   <Button variant="primary" onClick={handleSaveLegal} disabled={isSaving} className="w-full">
                      {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save size={18} className="mr-2" />}
                      Save Legal Changes
                   </Button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Modal for Edit/Add */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white p-8 w-full max-w-lg shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-serif text-red-950">{editingItem.id ? 'Edit Item' : 'New Item'}</h3>
                <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
             </div>
             
             <div className="space-y-4">
                <div>
                   <label className="block text-xs uppercase tracking-widest mb-1">Name</label>
                   <input 
                      className="w-full p-3 border border-red-200"
                      value={editingItem.name || ''} 
                      onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                   />
                </div>
                <div>
                   <label className="block text-xs uppercase tracking-widest mb-1">Price</label>
                   <input 
                      type="number"
                      className="w-full p-3 border border-red-200"
                      value={editingItem.price || 0} 
                      onChange={e => setEditingItem({...editingItem, price: Number(e.target.value)})}
                   />
                </div>
                <div>
                   <label className="block text-xs uppercase tracking-widest mb-1">Category</label>
                   {!editingItem.category || (editingItem.category !== '' && !menuItems.some(i => i.category === editingItem.category) && editingItem.id === undefined) || editingItem.category === '__new__' ? (
                     <div className="flex gap-2">
                       <input 
                          className="w-full p-3 border border-red-200"
                          placeholder="Enter new category name"
                          autoFocus
                          value={editingItem.category === '__new__' ? '' : editingItem.category} 
                          onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                       />
                       <button 
                         onClick={() => setEditingItem({...editingItem, category: ''})}
                         className="px-3 text-xs uppercase border border-red-200 hover:bg-red-50"
                       >
                         Cancel
                       </button>
                     </div>
                   ) : (
                     <select 
                        className="w-full p-3 border border-red-200 bg-white"
                        value={editingItem.category || ''} 
                        onChange={e => {
                          if (e.target.value === '__new__') {
                            setEditingItem({...editingItem, category: '__new__'});
                          } else {
                            setEditingItem({...editingItem, category: e.target.value});
                          }
                        }}
                     >
                       {Array.from(new Set(menuItems.map(i => i.category))).map(cat => (
                         <option key={cat} value={cat}>{cat}</option>
                       ))}
                       <option value="__new__" className="font-bold text-amber-700">+ Create New Category</option>
                     </select>
                   )}
                </div>
                <div>
                   <label className="block text-xs uppercase tracking-widest mb-1">Description</label>
                   <textarea 
                      className="w-full p-3 border border-red-200"
                      value={editingItem.description || ''} 
                      onChange={e => setEditingItem({...editingItem, description: e.target.value})}
                   />
                </div>
                
                {/* Image Upload for Item */}
                <div>
                   <label className="block text-xs uppercase tracking-widest mb-1">Item Image</label>
                   <div className="border border-red-200 p-4 bg-red-50 flex items-center gap-4 relative">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => onImageUpload(e, 'item')}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full"
                      />
                      {editingItem.image ? (
                        <img src={editingItem.image} alt="Preview" className="w-16 h-16 object-cover rounded bg-white" />
                      ) : (
                        <div className="w-16 h-16 bg-red-100 flex items-center justify-center rounded">
                           <ImageIcon size={20} className="text-red-300" />
                        </div>
                      )}
                      <div className="flex-grow">
                         <p className="text-xs uppercase font-bold text-red-950">Upload New Image</p>
                         <p className="text-[10px] text-red-900/60">Click to browse...</p>
                      </div>
                   </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                   <input 
                      type="checkbox" 
                      id="pop"
                      checked={editingItem.popular || false}
                      onChange={e => setEditingItem({...editingItem, popular: e.target.checked})}
                   />
                   <label htmlFor="pop" className="text-sm">Mark as Popular</label>
                </div>
                
                <div className="pt-6">
                   <Button variant="primary" className="w-full justify-center" onClick={handleSaveItem} disabled={isSaving}>
                      {isSaving ? <Loader2 className="animate-spin mr-2" /> : null}
                      Save Item
                   </Button>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Modal for Extended View (Order/Message) */}
      {activeDetail && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white p-8 w-full max-w-2xl shadow-2xl animate-slide-up max-h-[90vh] overflow-y-auto relative">
             <button onClick={() => setActiveDetail(null)} className="absolute top-6 right-6 text-red-950 hover:text-red-600"><X size={24} /></button>
             
             {activeDetail.type === 'order' && (
               <div>
                 <div className="border-b border-red-100 pb-6 mb-6 flex justify-between items-start">
                    <div>
                       <h3 className="text-3xl font-serif text-red-950">Order #{activeDetail.data.id}</h3>
                       <p className="text-sm text-red-400 mt-2">{new Date(activeDetail.data.date).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                       <span className="block text-xs uppercase tracking-widest text-red-900/60 mb-1">Total</span>
                       <span className="text-2xl font-serif text-red-950">₹{activeDetail.data.total}</span>
                    </div>
                 </div>

                 <div className="grid md:grid-cols-2 gap-12 mb-8">
                    <div>
                       <h4 className="text-xs uppercase tracking-widest font-bold mb-4 text-red-950 border-b border-red-100 pb-2">Customer Details</h4>
                       <div className="space-y-2 text-sm text-red-900/80">
                          <p><span className="font-bold">Name:</span> {activeDetail.data.customer.name}</p>
                          <p><span className="font-bold">Phone:</span> {activeDetail.data.customer.phone}</p>
                          <p><span className="font-bold">Email:</span> {activeDetail.data.customer.email}</p>
                       </div>
                    </div>
                    <div>
                       <h4 className="text-xs uppercase tracking-widest font-bold mb-4 text-red-950 border-b border-red-100 pb-2">Delivery Address</h4>
                       <p className="text-sm text-red-900/80 whitespace-pre-line leading-relaxed">{activeDetail.data.customer.address}</p>
                    </div>
                 </div>

                 <div>
                    <h4 className="text-xs uppercase tracking-widest font-bold mb-4 text-red-950 border-b border-red-100 pb-2">Items Ordered</h4>
                    <div className="bg-red-50/30 p-4 rounded border border-red-50">
                       <ul className="space-y-3">
                          {activeDetail.data.items.map((item: any, i: number) => (
                             <li key={i} className="flex justify-between items-center text-sm border-b border-red-100 last:border-0 pb-2 last:pb-0">
                                <div className="flex items-center gap-3">
                                   <span className="w-6 h-6 bg-red-100 text-red-900 flex items-center justify-center text-xs font-bold rounded-full">{item.quantity}</span>
                                   <span className="text-red-950 font-medium">{item.name}</span>
                                </div>
                                <span className="font-serif text-red-900">₹{item.price * item.quantity}</span>
                             </li>
                          ))}
                       </ul>
                    </div>
                 </div>
               </div>
             )}

             {activeDetail.type === 'message' && (
               <div>
                 <div className="border-b border-red-100 pb-6 mb-6">
                    <h3 className="text-3xl font-serif text-red-950">Concierge Message</h3>
                    <p className="text-sm text-red-400 mt-2">{new Date(activeDetail.data.date).toLocaleString()}</p>
                 </div>

                 <div className="mb-8">
                    <div className="flex items-center gap-4 mb-2">
                       <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-900 font-bold font-serif text-xl">
                          {activeDetail.data.name.charAt(0)}
                       </div>
                       <div>
                          <h4 className="font-bold text-red-950">{activeDetail.data.name}</h4>
                          <p className="text-xs text-red-400">{activeDetail.data.email}</p>
                       </div>
                    </div>
                 </div>

                 <div className="bg-red-50/30 p-6 rounded border border-red-50 min-h-[200px]">
                    <p className="text-red-900/80 leading-relaxed font-serif text-lg whitespace-pre-line">{activeDetail.data.message}</p>
                 </div>
                 
                 <div className="mt-8 flex justify-end gap-4">
                    <a href={`mailto:${activeDetail.data.email}`} className="flex items-center gap-2 px-6 py-3 bg-red-950 text-white text-xs uppercase tracking-widest font-bold hover:bg-red-900 transition-colors">
                       Reply via Email
                    </a>
                 </div>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};