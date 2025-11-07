import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import {
  AppContext,
  Header,
  Footer,
  CategoriesBar,
  HomePage,
  AdDetailsPage,
  SearchResultsPage,
  CreateAdPage,
  ProfilePage,
  CreateAccountPage,
  LoginPage,
  PaymentPage,
} from './components';
// FIX: Imported AdBase to use with Omit for correct typing in addAd function
import { Ad, User, Category, Page, AppContextType, AdBase, Conversation, Message, AdPackage } from './types';
import { ADS, USERS, CATEGORIES, CONVERSATIONS } from './constants';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [ads, setAds] = useState<Ad[]>(ADS);
  const [users, setUsers] = useState<User[]>(USERS);
  const [categories] = useState<Category[]>(CATEGORIES);
  const [conversations, setConversations] = useState<Conversation[]>(CONVERSATIONS);
  const [currentUser, setCurrentUser] = useState<User | null>(null); // No user logged in initially
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [filteredAds, setFilteredAds] = useState<Ad[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [isGeneratingConversation, setIsGeneratingConversation] = useState(false);
  const [adForPayment, setAdForPayment] = useState<{ adData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>, pkg: AdPackage } | null>(null);
  
  // State for Profile Page Tabs
  const [activeProfileTab, setActiveProfileTab] = useState('ads');
  const [selectedConversationId, setSelectedConversationId] = useState<number | null>(null);

  const navigateTo = useCallback((page: Page, data?: any) => {
    setCurrentPage(page);
    setSelectedAd(null);

    if (page === 'adDetails' && data?.ad) {
      setSelectedAd(data.ad);
    }
    
    if (page === 'searchResults' && data?.searchParams) {
        const { keyword = '', category = '', city = '', subcategory = '' } = data.searchParams;
        const keywordLower = keyword.toLowerCase();
        const cityLower = city.toLowerCase();

        const searchResults = ads.filter(ad => {
            const titleMatch = ad.title.toLowerCase().includes(keywordLower);
            const descMatch = ad.description.toLowerCase().includes(keywordLower);
            const keywordMatch = !keyword || titleMatch || descMatch;
            const categoryMatch = !category || ad.category === category;
            const subcategoryMatch = !subcategory || ad.subcategory === subcategory;
            const cityMatch = !city || ad.city.toLowerCase().includes(cityLower);
            return keywordMatch && categoryMatch && cityMatch && subcategoryMatch;
        });
        setFilteredAds(searchResults);
    }
    
    window.scrollTo(0, 0);
  }, [ads]);
  
  // FIX: The type of newAdData now uses AdBase to ensure Omit works correctly, preventing a type error when creating a new ad.
  const addAd = (newAdData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>) => {
    const newAd: Ad = {
        ...newAdData,
        id: Date.now(),
        userId: currentUser!.id,
        createdAt: new Date(),
        views: 0,
    };
    setAds(prevAds => [newAd, ...prevAds].sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()));
    setAdForPayment(null); // Clear payment state
    navigateTo('adDetails', { ad: newAd });
  };
  
  const registerUser = (newUserData: Omit<User, 'id' | 'registeredAt'>) => {
    if (users.some(user => user.email === newUserData.email)) {
      alert('هذا البريد الإلكتروني مسجل بالفعل.');
      return;
    }
    
    const newUser: User = {
      ...newUserData,
      id: Date.now(),
      registeredAt: new Date(),
    };
    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    navigateTo('profile');
  };

  const login = (email: string, password: string) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        setCurrentUser(user);
        navigateTo('profile');
    } else {
        alert('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    navigateTo('home');
  };

  const updateAd = (updatedAd: Ad) => {
      setAds(prevAds => prevAds.map(ad => ad.id === updatedAd.id ? updatedAd : ad));
  };
  
  const deleteAd = (adId: number) => {
      setAds(prevAds => prevAds.filter(ad => ad.id !== adId));
      // If user is on another page, navigate home. If on profile, just let it re-render.
      if (currentPage !== 'profile') {
          navigateTo('home');
      }
  };

  const toggleFavorite = (adId: number) => {
    setFavorites(prev => 
        prev.includes(adId) 
            ? prev.filter(id => id !== adId) 
            : [...prev, adId]
    );
  };
  
  const updateUser = (updatedUser: User) => {
    setUsers(prevUsers => prevUsers.map(user => user.id === updatedUser.id ? updatedUser : user));
    setCurrentUser(updatedUser);
    alert('تم تحديث الملف الشخصي بنجاح!');
  };

  const sendMessage = (conversationId: number, text?: string, imageUrl?: string) => {
    if (!currentUser) return;
    // A message must have text or an image
    if (!text?.trim() && !imageUrl) {
        return;
    }

    const newMessage: Message = {
      id: Date.now(),
      senderId: currentUser.id,
      timestamp: new Date(),
    };
    
    if (text?.trim()) {
        newMessage.text = text;
    }

    if (imageUrl) {
        newMessage.imageUrl = imageUrl;
    }
    
    setConversations(prev =>
      prev.map(convo =>
        convo.id === conversationId
          ? { ...convo, messages: [...convo.messages, newMessage] }
          : convo
      )
    );
  };

  // FIX: Changed the return type to match the actual data structure returned by the Gemini API.
  // The function returns an array of objects with `sender` and `text`, which is then mapped to the `Message` type.
  const generateInitialConversation = async (ad: Ad): Promise<{ sender: string; text: string }[]> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const prompt = `قم بإنشاء محادثة قصيرة وواقعية (3-4 رسائل) باللغة العربية بين مشتري وبائع حول الإعلان التالي. المشتري هو الذي يبدأ المحادثة. تفاصيل الإعلان: العنوان: '${ad.title}', السعر: '${ad.price}'.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sender: { type: Type.STRING, description: "المرسل ('buyer' أو 'seller')" },
                text: { type: Type.STRING, description: "نص الرسالة" },
              },
              required: ['sender', 'text'],
            },
          },
        },
      });

      const generatedMessages = JSON.parse(response.text);
      return generatedMessages;

    } catch (error) {
      console.error("Error generating conversation:", error);
      return []; // Return empty array on failure
    }
  };

  const startOrGoToConversation = async (adId: number, recipientId: number) => {
    if (!currentUser) {
      navigateTo('login');
      return;
    }
    
    // Check if a conversation already exists
    let existingConvo = conversations.find(c => 
      c.adId === adId && c.participants.includes(currentUser.id) && c.participants.includes(recipientId)
    );

    if (existingConvo) {
      setSelectedConversationId(existingConvo.id);
    } else {
       setIsGeneratingConversation(true);
       setActiveProfileTab('messages');
       navigateTo('profile');
      // Create a new conversation
      const relatedAd = ads.find(ad => ad.id === adId);
      let initialMessages: Message[] = [];
      
      if(relatedAd) {
        const generated = await generateInitialConversation(relatedAd);
        initialMessages = generated.map((msg: {sender: string, text: string}, index: number) => ({
           id: Date.now() + index,
           senderId: msg.sender === 'buyer' ? currentUser.id : recipientId,
           text: msg.text,
           timestamp: new Date(Date.now() + index * 1000), // Stagger timestamps slightly
        }));
      }

      const newConvo: Conversation = {
        id: Date.now(),
        adId,
        participants: [currentUser.id, recipientId],
        messages: initialMessages,
      };
      setConversations(prev => [newConvo, ...prev]);
      setSelectedConversationId(newConvo.id);
      setIsGeneratingConversation(false);
      return; // Return to avoid navigating again at the end
    }
    
    setActiveProfileTab('messages');
    navigateTo('profile');
  };
  
  const initiatePayment = (adData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'>, pkg: AdPackage) => {
    setAdForPayment({ adData, pkg });
    navigateTo('payment');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'searchResults':
        return <SearchResultsPage />;
      case 'adDetails':
        return <AdDetailsPage />;
      case 'createAd':
          return <CreateAdPage />;
      case 'createAccount':
          return <CreateAccountPage />;
      case 'login':
          return <LoginPage />;
      case 'profile':
          return <ProfilePage />;
      case 'payment':
          return <PaymentPage />;
      default:
        return <HomePage />;
    }
  };

  const appContextValue: AppContextType = {
      currentPage,
      ads,
      users,
      categories,
      conversations,
      currentUser,
      selectedAd,
      filteredAds,
      favorites,
      navigateTo,
      addAd,
      updateAd,
      deleteAd,
      toggleFavorite,
      registerUser,
      login,
      logout,
      updateUser,
      sendMessage,
      startOrGoToConversation,
      activeProfileTab,
      setActiveProfileTab,
      selectedConversationId,
      setSelectedConversationId,
      isGeneratingConversation,
      adForPayment,
      initiatePayment,
  };
  
  return (
    <AppContext.Provider value={appContextValue}>
      <div className="flex flex-col min-h-screen bg-gray-100" dir="rtl">
        <Header />
        {currentPage === 'home' && <CategoriesBar />}
        <main className="flex-grow container mx-auto p-4 md:p-6">
          {renderPage()}
        </main>
        <Footer />
      </div>
    </AppContext.Provider>
  );
}

export default App;
