import React, { useState, useContext, FormEvent, useEffect, useRef, useCallback, useMemo } from 'react';
import { AppContextType, Ad, User, Category, Page, AdBase, Conversation, Message, AdPackage, Slide } from './types';
import { AD_PACKAGES, SLIDER_DATA } from './constants';

// 1. APP CONTEXT
export const AppContext = React.createContext<AppContextType | null>(null);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// 2. REUSABLE COMPONENTS

const AdCard: React.FC<{ ad: Ad }> = ({ ad }) => {
  const { navigateTo, toggleFavorite, favorites } = useAppContext();
  const isFavorite = favorites.includes(ad.id);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow flex flex-col">
      <div className="relative">
        <img onClick={() => navigateTo('adDetails', { ad })} src={ad.images[0]} alt={ad.title} className="w-full h-48 object-cover cursor-pointer" />
        {ad.featured && <span className="absolute top-2 left-2 bg-yellow-400 text-gray-800 text-xs font-bold px-2 py-1 rounded">مميز</span>}
        <button onClick={() => toggleFavorite(ad.id)} className="absolute top-2 right-2 bg-white rounded-full p-2 text-gray-600 hover:text-red-500 transition-colors">
            <svg className={`w-6 h-6 ${isFavorite ? 'text-red-500 fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"></path></svg>
        </button>
      </div>
      <div onClick={() => navigateTo('adDetails', { ad })} className="p-4 flex-grow cursor-pointer flex flex-col">
        <h3 className="font-bold text-lg mb-2 truncate flex-grow">{ad.title}</h3>
        <div>
            <p className="text-blue-600 font-bold text-xl mb-2">{ad.price.toLocaleString()} جنيه</p>
            <p className="text-gray-500 text-sm">{ad.city}</p>
        </div>
      </div>
    </div>
  );
};

const AdListItem: React.FC<{ ad: Ad }> = ({ ad }) => {
  const { navigateTo, toggleFavorite, favorites } = useAppContext();
  const isFavorite = favorites.includes(ad.id);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow flex w-full mb-4">
      <div className="relative w-1/3 md:w-1/4 flex-shrink-0">
        <img onClick={() => navigateTo('adDetails', { ad })} src={ad.images[0]} alt={ad.title} className="w-full h-full object-cover cursor-pointer" />
        {ad.featured && <span className="absolute top-2 left-2 bg-yellow-400 text-gray-800 text-xs font-bold px-2 py-1 rounded">مميز</span>}
      </div>
      <div className="p-4 flex-grow flex flex-col justify-between w-2/3 md:w-3/4">
        <div>
          <div className="flex justify-between items-start">
            <h3 onClick={() => navigateTo('adDetails', { ad })} className="font-bold text-lg mb-2 cursor-pointer hover:text-blue-600">{ad.title}</h3>
            <button onClick={() => toggleFavorite(ad.id)} className="p-1 text-gray-500 hover:text-red-500 transition-colors flex-shrink-0">
              <svg className={`w-6 h-6 ${isFavorite ? 'text-red-500 fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"></path></svg>
            </button>
          </div>
          <p className="text-gray-600 text-sm mb-2 hidden sm:block">{ad.description.substring(0, 100)}...</p>
        </div>
        <div className="flex flex-col sm:flex-row justify-between sm:items-end mt-2">
            <p className="text-blue-600 font-bold text-xl mb-2 sm:mb-0">{ad.price.toLocaleString()} جنيه</p>
            <div className="text-left">
                <p className="text-gray-500 text-sm">{ad.city}</p>
                <p className="text-gray-400 text-xs">{new Date(ad.createdAt).toLocaleDateString('ar-EG')}</p>
            </div>
        </div>
      </div>
    </div>
  );
};

interface FilterOptions {
    city: string;
    minPrice: string;
    maxPrice: string;
    condition: 'all' | 'new' | 'used';
}

interface FilterSidebarProps {
    ads: Ad[];
    onFilter: (filters: FilterOptions) => void;
}

const FilterSidebar: React.FC<FilterSidebarProps> = ({ ads, onFilter }) => {
    const [filters, setFilters] = useState<FilterOptions>({
        city: '',
        minPrice: '',
        maxPrice: '',
        condition: 'all',
    });
    
    const availableCities = [...new Set(ads.map(ad => ad.city))];

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleConditionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters(prev => ({ ...prev, condition: e.target.value as 'all' | 'new' | 'used' }));
    };

    const handleApplyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        onFilter(filters);
    };
    
    const resetFilters = () => {
        const newFilters = {
            city: '',
            minPrice: '',
            maxPrice: '',
            condition: 'all',
        };
        setFilters(newFilters);
        onFilter(newFilters);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md w-full sticky top-24">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">الفلترة</h3>
                <button onClick={resetFilters} className="text-sm text-blue-600 hover:underline">إعادة تعيين</button>
            </div>
            <form onSubmit={handleApplyFilters} className="space-y-6">
                <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                    <select id="city" name="city" value={filters.city} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                        <option value="">كل المدن</option>
                        {availableCities.map(city => <option key={city} value={city}>{city}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">السعر</label>
                    <div className="flex items-center gap-2">
                        <input type="number" name="minPrice" placeholder="أقل سعر" value={filters.minPrice} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        <span>-</span>
                        <input type="number" name="maxPrice" placeholder="أعلى سعر" value={filters.maxPrice} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                    <div className="space-y-2">
                        <label className="flex items-center cursor-pointer">
                            <input type="radio" name="condition" value="all" checked={filters.condition === 'all'} onChange={handleConditionChange} className="ml-2" />
                            الكل
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input type="radio" name="condition" value="new" checked={filters.condition === 'new'} onChange={handleConditionChange} className="ml-2" />
                            جديد
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input type="radio" name="condition" value="used" checked={filters.condition === 'used'} onChange={handleConditionChange} className="ml-2" />
                            مستعمل
                        </label>
                    </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    تطبيق الفلترة
                </button>
            </form>
        </div>
    );
}

const Pagination: React.FC<{ currentPage: number, totalPages: number, onPageChange: (page: number) => void }> = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) {
        return null;
    }

    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }
    
    return (
        <nav aria-label="Pagination" className="flex justify-center items-center space-x-2 space-x-reverse mt-8">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 text-gray-600 bg-white rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                السابق
            </button>
            {pageNumbers.map(number => (
                <button
                    key={number}
                    onClick={() => onPageChange(number)}
                    className={`px-4 py-2 rounded-md ${currentPage === number ? 'bg-blue-600 text-white font-bold' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                >
                    {number}
                </button>
            ))}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-gray-600 bg-white rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                التالي
            </button>
        </nav>
    );
};

// 3. LAYOUT COMPONENTS

export const Header: React.FC = () => {
  const { navigateTo, currentUser } = useAppContext();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  
  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    navigateTo('searchResults', { searchParams: { keyword, city: location } });
  };

  const handleProfileClick = () => {
    if (currentUser) {
      navigateTo('profile');
    } else {
      navigateTo('login');
    }
  };

  const handleAddAdClick = () => {
    if (currentUser) {
      navigateTo('createAd');
    } else {
      navigateTo('login');
    }
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="text-2xl font-bold text-blue-600 cursor-pointer" onClick={() => navigateTo('home')}>
          إعلاناتي
        </div>
        <div className="flex-1 max-w-2xl mx-4">
          <form onSubmit={handleSearch} className="flex w-full items-center gap-4">
            <div className="relative flex-grow">
              <label htmlFor="keyword-search" className="sr-only">ابحث عن أي شيء</label>
              <input
                id="keyword-search"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="ابحث عن سيارات، موبايلات..."
                className="w-full px-4 py-2 pl-12 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="absolute left-0 top-0 h-full px-4 text-gray-500 hover:text-blue-600" aria-label="ابحث">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
            <div className="w-1/3">
                <label htmlFor="location-search" className="sr-only">الموقع</label>
                <input
                  id="location-search"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="الموقع (مثال: القاهرة)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
          </form>
        </div>
        <div className="flex items-center space-x-4 space-x-reverse">
            <button onClick={handleProfileClick} className="text-gray-600 hover:text-blue-600">
              {currentUser ? 'حسابي' : 'تسجيل الدخول'}
            </button>
            <button onClick={handleAddAdClick} className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 transition-colors">
              أضف إعلان
            </button>
        </div>
      </div>
    </header>
  );
};

export const CategoriesBar: React.FC = () => {
  const { categories, navigateTo } = useAppContext();
  
  return (
    <div className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {categories.map(category => (
            <div key={category.id} className="relative group">
              <button 
                onClick={() => navigateTo('searchResults', { searchParams: { category: category.id } })}
                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors focus:outline-none group py-2"
              >
                <category.icon className="w-5 h-5 text-gray-500 group-hover:text-blue-500 transition-colors" />
                <span className="font-semibold text-sm">{category.name}</span>
                 {category.subcategories && category.subcategories.length > 0 && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 transition-transform group-hover:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                 )}
              </button>

              {category.subcategories && category.subcategories.length > 0 && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-56 bg-white rounded-md shadow-lg z-20 hidden group-hover:block ring-1 ring-black ring-opacity-5">
                  <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                    {category.subcategories.map(sub => (
                      <a
                        key={sub.id}
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo('searchResults', { searchParams: { category: category.id, subcategory: sub.id } });
                        }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 text-right"
                        role="menuitem"
                      >
                        {sub.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Social Icons for Footer
const FacebookFooterIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V15.89h-2.54V12.64h2.54V9.67c0-2.522 1.503-3.903 3.775-3.903 1.09 0 2.215.194 2.215.194v2.73h-1.396c-1.25 0-1.622.76-1.622 1.56v1.875h3.03l-.475 3.25h-2.555v6.023C18.343 21.128 22 16.991 22 12z" />
    </svg>
);

const TwitterFooterIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.223.085 4.93 4.93 0 004.6 3.42 9.868 9.868 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
    </svg>
);

const InstagramFooterIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.85s-.011 3.584-.069 4.85c-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07s-3.584-.012-4.85-.07c-3.252-.148-4.771-1.691-4.919-4.919-.058-1.265-.069-1.645-.069-4.85s.011-3.584.069-4.85c.149-3.225 1.664 4.771 4.919-4.919C8.416 2.175 8.796 2.163 12 2.163zm0 1.802c-3.141 0-3.483.012-4.697.068-2.61.12-3.793 1.3-3.911 3.911-.056 1.213-.068 1.554-.068 4.697s.012 3.483.068 4.697c.118 2.61 1.301 3.793 3.911 3.911 1.214.056 1.556.068 4.697.068s3.483-.012 4.697-.068c2.61-.118 3.793-1.301 3.911-3.911.056-1.214.068-1.556.068-4.697s-.012-3.483-.068-4.697c-.118-2.61-1.301-3.793-3.911-3.911-1.214-.056-1.556-.068-4.697-.068zm0 4.232c-2.404 0-4.354 1.95-4.354 4.354s1.95 4.354 4.354 4.354 4.354-1.95 4.354-4.354S14.404 8.2 12 8.2zm0 6.907c-1.41 0-2.553-1.144-2.553-2.553s1.143-2.553 2.553-2.553 2.553 1.143 2.553 2.553-1.143 2.553-2.553 2.553zm6.406-6.918c-.78 0-1.414.634-1.414 1.414s.634 1.414 1.414 1.414 1.414-.634 1.414-1.414-.634-1.414-1.414-1.414z" />
    </svg>
);


export const Footer: React.FC = () => {
  const { navigateTo, currentUser } = useAppContext();
  
  const handleProfileClick = () => {
    if (currentUser) {
      navigateTo('profile');
    } else {
      navigateTo('login');
    }
  };

  const handleAddAdClick = () => {
    if (currentUser) {
      navigateTo('createAd');
    } else {
      navigateTo('login');
    }
  };


  return (
    <footer className="bg-white text-gray-700 mt-auto border-t border-gray-200">
      <div className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: About */}
          <div>
            <h3 className="text-xl font-bold text-blue-600 mb-4">إعلاناتي</h3>
            <p className="text-gray-500">
              منصة إلكترونية متكاملة للإعلانات المبوبة، تتيح للمستخدمين عرض منتجاتهم وخدماتهم بكل سهولة وأمان.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-4">روابط سريعة</h4>
            <ul className="space-y-2">
              <li><a href="#" onClick={(e) => { e.preventDefault(); navigateTo('home'); }} className="hover:text-blue-600 transition-colors">الرئيسية</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleAddAdClick(); }} className="hover:text-blue-600 transition-colors">أضف إعلان</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); handleProfileClick(); }} className="hover:text-blue-600 transition-colors">حسابي</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">تواصل معنا</a></li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div>
            <h4 className="font-bold text-lg mb-4">قانوني</h4>
            <ul className="space-y-2">
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">شروط الاستخدام</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-blue-600 transition-colors">سياسة الخصوصية</a></li>
            </ul>
          </div>

          {/* Column 4: Follow Us */}
          <div>
            <h4 className="font-bold text-lg mb-4">تابعنا</h4>
            <div className="flex space-x-4 space-x-reverse">
              <a href="#" className="text-gray-500 hover:text-blue-800 transition-colors" aria-label="Facebook">
                <FacebookFooterIcon />
              </a>
              <a href="#" className="text-gray-500 hover:text-blue-400 transition-colors" aria-label="Twitter">
                <TwitterFooterIcon />
              </a>
              <a href="#" className="text-gray-500 hover:text-pink-600 transition-colors" aria-label="Instagram">
                <InstagramFooterIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 py-4">
        <div className="container mx-auto px-6 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} إعلاناتي. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
};

// 4. PAGE COMPONENTS

const ChevronLeftIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className = "w-8 h-8" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
);

export const Slider: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const timeoutRef = useRef<number | null>(null);
    const slides: Slide[] = SLIDER_DATA;

    const resetTimeout = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, []);

    const startTimeout = useCallback(() => {
        timeoutRef.current = window.setTimeout(
            () =>
                setCurrentIndex((prevIndex) =>
                    prevIndex === slides.length - 1 ? 0 : prevIndex + 1
                ),
            5000 // Change slide every 5 seconds
        );
    }, [slides.length]);
    
    useEffect(() => {
        startTimeout();
        return () => {
            resetTimeout();
        };
    }, [currentIndex, startTimeout, resetTimeout]);

    const prevSlide = () => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? slides.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const nextSlide = () => {
        const isLastSlide = currentIndex === slides.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };

    const goToSlide = (slideIndex: number) => {
        setCurrentIndex(slideIndex);
    };

    return (
        <div 
            className="relative h-64 md:h-80 w-full mx-auto my-6 overflow-hidden rounded-lg shadow-lg group"
            onMouseEnter={resetTimeout}
            onMouseLeave={startTimeout}
        >
            <div className="w-full h-full relative">
                {slides.map((slide, slideIndex) => (
                    <div
                        key={slide.id}
                        className={`absolute top-0 left-0 w-full h-full bg-center bg-cover transition-opacity duration-1000 ease-in-out ${slideIndex === currentIndex ? 'opacity-100' : 'opacity-0'}`}
                        style={{ backgroundImage: `url(${slide.image})` }}
                    >
                        <div className="w-full h-full bg-black bg-opacity-40 flex flex-col justify-center items-center text-white text-center p-4">
                            <h2 className="text-3xl md:text-4xl font-bold mb-2 drop-shadow-lg">
                                {slide.title}
                            </h2>
                            <p className="text-lg md:text-xl drop-shadow-lg">
                                {slide.subtitle}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
            
            <button onClick={prevSlide} aria-label="Previous Slide" className="absolute top-1/2 -translate-y-1/2 left-5 text-2xl rounded-full p-2 bg-black/30 hover:bg-black/50 text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                <ChevronLeftIcon />
            </button>
            <button onClick={nextSlide} aria-label="Next Slide" className="absolute top-1/2 -translate-y-1/2 right-5 text-2xl rounded-full p-2 bg-black/30 hover:bg-black/50 text-white cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-300 z-10">
                <ChevronRightIcon />
            </button>
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex justify-center space-x-2 space-x-reverse z-10">
                {slides.map((_slide, slideIndex) => (
                    <button
                        key={slideIndex}
                        onClick={() => goToSlide(slideIndex)}
                        aria-label={`Go to slide ${slideIndex + 1}`}
                        className={`cursor-pointer h-3 w-3 rounded-full transition-all duration-300 ${currentIndex === slideIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white'}`}
                    ></button>
                ))}
            </div>
        </div>
    );
};

export const HomePage: React.FC = () => {
  const { ads, categories } = useAppContext();
  
  // Shuffle featured ads to show a random selection on each page load
  const allFeaturedAds = ads.filter(ad => ad.featured);
  const shuffledFeaturedAds = [...allFeaturedAds].sort(() => Math.random() - 0.5);
  const featuredAds = shuffledFeaturedAds.slice(0, 8);
  
  // Shuffle other ads for the "Recent Ads" section to make it dynamic
  const featuredAdIds = new Set(featuredAds.map(ad => ad.id));
  const otherAds = ads.filter(ad => !featuredAdIds.has(ad.id));
  const shuffledOtherAds = [...otherAds].sort(() => Math.random() - 0.5);
  const recentAds = shuffledOtherAds.slice(0, 8);

  const mainCategories = categories.filter(c => c.id !== 'other');

  return (
    <div>
      <Slider />
      <h2 className="text-2xl font-bold mb-4 mt-8">إعلانات مميزة</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {featuredAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
      </div>

      <h2 className="text-2xl font-bold mb-4">أحدث الإعلانات</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {recentAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
      </div>

      {mainCategories.map(category => {
        const categoryAds = ads.filter(ad => ad.category === category.id);
        if (categoryAds.length === 0) return null;

        const shuffledCategoryAds = [...categoryAds].sort(() => Math.random() - 0.5);
        const mixedAdsForCategory = shuffledCategoryAds.slice(0, 8);

        return (
          <div key={category.id}>
            <h2 className="text-2xl font-bold mb-4 mt-8">أحدث إعلانات {category.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {mixedAdsForCategory.map(ad => <AdCard key={ad.id} ad={ad} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const SearchResultsPage: React.FC = () => {
    const { filteredAds: initialAds, ads: allAds } = useAppContext();
    const [displayedAds, setDisplayedAds] = useState(initialAds);
    const [currentPage, setCurrentPage] = useState(1);
    const ADS_PER_PAGE = 20;

    useEffect(() => {
        setDisplayedAds(initialAds);
        setCurrentPage(1); // Reset to first page on new search results
    }, [initialAds]);

    const sortedAndFilteredAds = useMemo(() => {
        return [...displayedAds].sort((a, b) => {
            // Featured ads first
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            // Then sort by newest
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
    }, [displayedAds]);
    
    const handleFilter = (filters: FilterOptions) => {
        let tempAds = [...initialAds];

        if (filters.city) {
            tempAds = tempAds.filter(ad => ad.city === filters.city);
        }
        if (filters.minPrice) {
            tempAds = tempAds.filter(ad => ad.price >= Number(filters.minPrice));
        }
        if (filters.maxPrice) {
            tempAds = tempAds.filter(ad => ad.price <= Number(filters.maxPrice));
        }
        if (filters.condition !== 'all') {
            tempAds = tempAds.filter(ad => ad.condition === filters.condition);
        }
        
        setDisplayedAds(tempAds);
        setCurrentPage(1); // Reset to first page on filter change
    };

    // Pagination logic
    const totalPages = Math.ceil(sortedAndFilteredAds.length / ADS_PER_PAGE);
    const indexOfLastAd = currentPage * ADS_PER_PAGE;
    const indexOfFirstAd = indexOfLastAd - ADS_PER_PAGE;
    const currentAds = sortedAndFilteredAds.slice(indexOfFirstAd, indexOfLastAd);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo(0, 0);
    }

    return (
        <div className="flex flex-col md:flex-row gap-8">
            <aside className="md:w-1/3 lg:w-1/4">
                <FilterSidebar ads={allAds} onFilter={handleFilter} />
            </aside>
            <main className="flex-1">
                <h1 className="text-3xl font-bold mb-6">نتائج البحث ({sortedAndFilteredAds.length})</h1>
                {currentAds.length > 0 ? (
                    <>
                        <div className="flex flex-col">
                            {currentAds.map(ad => (
                                <AdListItem key={ad.id} ad={ad} />
                            ))}
                        </div>
                        <Pagination 
                            currentPage={currentPage} 
                            totalPages={totalPages} 
                            onPageChange={handlePageChange} 
                        />
                    </>
                ) : (
                    <div className="bg-white p-10 rounded-lg shadow-md text-center">
                        <p className="text-gray-500 text-lg">لم يتم العثور على إعلانات تطابق بحثك أو الفلاتر المطبقة.</p>
                    </div>
                )}
            </main>
        </div>
    );
};

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 2c-6.558 0-11.887 5.329-11.887 11.887 0 2.079.547 4.044 1.52 5.742L.05 22.95l8.157-2.141a11.77 11.77 0 005.561 1.373h.004c6.557 0 11.887-5.329 11.887-11.886a11.82 11.82 0 00-3.413-8.413z"/>
    </svg>
);

const ChatIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
    </svg>
);

const ImageIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
    </svg>
);

const PriceTagIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
);

const UsersIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m-7.5-2.228a4.5 4.5 0 00-1.897 4.29c.023.393.123.78.293 1.144A9.093 9.093 0 0112 18c2.405 0 4.615-.933 6.257-2.472M9 13.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75c-1.83 0-3.414-.596-4.653-1.583A5.98 5.98 0 016 9.75a5.98 5.98 0 013-2.25A5.98 5.98 0 0112 6.75c2.05 0 3.864.84 5.048 2.25A5.98 5.98 0 0121 9.75a5.98 5.98 0 01-3 2.25A5.98 5.98 0 0112 12.75z" />
    </svg>
);


export const AdDetailsPage: React.FC = () => {
    const { selectedAd, users, navigateTo, startOrGoToConversation, currentUser } = useAppContext();

    if (!selectedAd) {
        return <div className="text-center py-10">لم يتم العثور على الإعلان. <span onClick={() => navigateTo('home')} className="text-blue-600 cursor-pointer">العودة للرئيسية</span></div>;
    }
    
    const seller = users.find(u => u.id === selectedAd.userId);
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold mb-4">{selectedAd.title}</h1>
                <div className="mb-4">
                    <img src={selectedAd.images[0]} alt={selectedAd.title} className="w-full rounded-lg object-cover max-h-[500px]" />
                </div>
                <div className="text-gray-600 mb-2">
                    <span>{selectedAd.city}</span> | <span>نشر في {new Date(selectedAd.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
                <p className="text-blue-600 font-bold text-3xl mb-6">{selectedAd.price.toLocaleString()} جنيه</p>
                <h2 className="text-2xl font-bold mb-2 border-b pb-2">الوصف</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedAd.description}</p>
                 <h2 className="text-2xl font-bold mt-6 mb-2 border-b pb-2">تفاصيل</h2>
                 <ul className="space-y-1">
                    <li className="capitalize"><strong>الحالة:</strong> {selectedAd.condition === 'new' ? 'جديد' : 'مستعمل'}</li>
                    {Object.entries(selectedAd).map(([key, value]) => {
                         const nonDetailKeys = ['id', 'title', 'description', 'price', 'category', 'city', 'condition', 'images', 'userId', 'featured', 'createdAt', 'views', 'subcategory'];
                         if (!nonDetailKeys.includes(key)) {
                             return <li key={key} className="capitalize"><strong>{key}:</strong> {String(value)}</li>;
                         }
                         return null;
                    })}
                 </ul>
            </div>
            
            <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-lg shadow-md sticky top-24">
                    <h2 className="text-xl font-bold mb-4">معلومات البائع</h2>
                    {seller ? (
                        <>
                            <div className="flex items-center space-x-4 space-x-reverse">
                                <img src={seller.avatar} alt={seller.name} className="w-16 h-16 rounded-full" />
                                <div>
                                    <p className="font-bold text-lg">{seller.name}</p>
                                    <p className="text-gray-500">عضو منذ {new Date(seller.registeredAt).getFullYear()}</p>
                                </div>
                            </div>
                            <div className="mt-6 space-y-3">
                                <a 
                                    href={`https://wa.me/${seller.phone}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 flex items-center justify-center gap-2 transition-colors">
                                    <WhatsAppIcon />
                                    <span>مراسلة عبر واتساب</span>
                                </a>
                                {currentUser?.id !== seller.id && (
                                    <button
                                        onClick={() => startOrGoToConversation(selectedAd.id, seller.id)}
                                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 transition-colors">
                                        <ChatIcon />
                                        <span>إرسال رسالة</span>
                                    </button>
                                )}
                            </div>
                        </>
                    ) : <p>البائع غير معروف.</p>}
                </div>
            </div>
        </div>
    );
};

const GoogleIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.804 8.841C34.522 4.921 29.592 2.5 24 2.5C11.956 2.5 2.5 11.956 2.5 24s9.456 21.5 21.5 21.5S45.5 36.044 45.5 24c0-1.541-.138-3.041-.389-4.417z" />
        <path fill="#FF3D00" d="M6.306 14.691c-1.996 3.511-3.206 7.625-3.206 12.019c0 4.394 1.21 8.508 3.206 12.019L11.5 32.89C9.556 29.8 8.5 26.53 8.5 23.01c0-3.52 1.056-6.79 2.999-9.8l-5.193-4.519z" />
        <path fill="#4CAF50" d="M24 45.5c5.592 0 10.522-2.421 14.804-6.341L31.039 32.89c-2.119 1.885-4.881 3.039-7.961 3.039c-5.223 0-9.651-3.343-11.303-8H2.5v.5C2.5 36.044 11.956 45.5 24 45.5z" />
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.16-4.082 5.571l7.665 6.279c3.96-3.882 6.486-9.282 6.486-15.85z" />
    </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1877F2">
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V15.89h-2.54V12.64h2.54V9.67c0-2.522 1.503-3.903 3.775-3.903 1.09 0 2.215.194 2.215.194v2.73h-1.396c-1.25 0-1.622.76-1.622 1.56v1.875h3.03l-.475 3.25h-2.555v6.023C18.343 21.128 22 16.991 22 12z" />
    </svg>
);

export const LoginPage: React.FC = () => {
    const { navigateTo, login } = useAppContext();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        login(email, password);
    };

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md mt-10">
            <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">تسجيل الدخول</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                    <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                    <label htmlFor="password"className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
                    <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors mt-2">
                    دخول
                </button>
            </form>
             <p className="text-center text-sm text-gray-500 mt-6">
                ليس لديك حساب؟ <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('createAccount'); }} className="font-medium text-blue-600 hover:underline">إنشاء حساب جديد</a>
            </p>
        </div>
    );
};

export const CreateAccountPage: React.FC = () => {
    const { registerUser, navigateTo } = useAppContext();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [city, setCity] = useState('');
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!firstName || !lastName || !email || !password || !city) {
            alert('يرجى ملء جميع الحقول.');
            return;
        }

        const newUser: Omit<User, 'id' | 'registeredAt'> = {
            name: `${firstName} ${lastName}`,
            email,
            password,
            city,
            phone: '', // Dummy phone
            avatar: `https://picsum.photos/seed/${email}/200`,
        };

        registerUser(newUser);
    };

    return (
        <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-md mt-10">
            <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">إنشاء حساب جديد</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-4">
                    <div className="w-1/2">
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                        <input type="text" id="firstName" value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                    <div className="w-1/2">
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">اسم الاب</label>
                        <input type="text" id="lastName" value={lastName} onChange={e => setLastName(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                    </div>
                </div>
                 <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                    <input type="text" id="city" value={city} onChange={e => setCity(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                    <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <div>
                    <label htmlFor="password"className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور</label>
                    <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors mt-2">
                    إنشاء الحساب
                </button>
            </form>

            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">أو</span>
                </div>
            </div>

            <div className="space-y-3">
                 <button onClick={() => alert('Social login not implemented.')} className="w-full flex justify-center items-center gap-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <GoogleIcon />
                    <span className="font-semibold text-gray-700">المتابعة باستخدام جوجل</span>
                </button>
                 <button onClick={() => alert('Social login not implemented.')} className="w-full flex justify-center items-center gap-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                    <FacebookIcon />
                    <span className="font-semibold text-gray-700">المتابعة باستخدام فيسبوك</span>
                </button>
            </div>
             <p className="text-center text-sm text-gray-500 mt-6">
                لديك حساب بالفعل؟ <a href="#" onClick={(e) => { e.preventDefault(); navigateTo('login'); }} className="font-medium text-blue-600 hover:underline">تسجيل الدخول</a>
            </p>
        </div>
    );
};


export const CreateAdPage: React.FC = () => {
    const { addAd, categories, currentUser, navigateTo, initiatePayment } = useAppContext();
    
    if (!currentUser) {
        return (
            <div className="text-center py-10">
                <p className="text-lg mb-4">يجب عليك تسجيل الدخول أولاً لإضافة إعلان.</p>
                <button onClick={() => navigateTo('login')} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                    تسجيل الدخول
                </button>
            </div>
        );
    }

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('');
    const [city, setCity] = useState(currentUser?.city || '');
    const [condition, setCondition] = useState<'new' | 'used'>('new');
    const [images] = useState(['https://picsum.photos/seed/newad/800/600']);
    const [adType, setAdType] = useState<'normal' | 'featured'>('normal');
    const [selectedPackage, setSelectedPackage] = useState<AdPackage>(AD_PACKAGES.normal[0]);

    const handleAdTypeChange = (type: 'normal' | 'featured') => {
        setAdType(type);
        setSelectedPackage(AD_PACKAGES[type][0]);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!title || !description || !price || !category || !city) {
            alert('يرجى ملء جميع الحقول المطلوبة.');
            return;
        }

        const newAdData: Omit<AdBase, 'id' | 'userId' | 'createdAt' | 'views'> = {
            title,
            description,
            price: Number(price),
            category,
            city,
            condition,
            images,
            featured: adType === 'featured',
        };
        
        if (selectedPackage.price > 0) {
            initiatePayment(newAdData, selectedPackage);
        } else {
            addAd(newAdData);
        }
    };
    
    return (
        <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md">
            <h1 className="text-3xl font-bold mb-6 text-center">أضف إعلان جديد</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="title" className="block text-lg font-medium text-gray-700 mb-1">عنوان الإعلان</label>
                    <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                    <label htmlFor="category" className="block text-lg font-medium text-gray-700 mb-1">القسم</label>
                    <select id="category" value={category} onChange={e => setCategory(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option value="" disabled>اختر القسم</option>
                        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="description" className="block text-lg font-medium text-gray-700 mb-1">الوصف</label>
                    <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={6} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                </div>
                <div>
                    <label htmlFor="price" className="block text-lg font-medium text-gray-700 mb-1">السعر (جنيه)</label>
                    <input type="number" id="price" value={price} onChange={e => setPrice(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                 <div>
                    <label htmlFor="city" className="block text-lg font-medium text-gray-700 mb-1">المدينة</label>
                    <input type="text" id="city" value={city} onChange={e => setCity(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                    <label className="block text-lg font-medium text-gray-700 mb-1">الحالة</label>
                    <div className="flex space-x-4 space-x-reverse">
                        <label className="flex items-center cursor-pointer">
                            <input type="radio" name="condition" value="new" checked={condition === 'new'} onChange={() => setCondition('new')} className="ml-2" />
                            جديد
                        </label>
                        <label className="flex items-center cursor-pointer">
                            <input type="radio" name="condition" value="used" checked={condition === 'used'} onChange={() => setCondition('used')} className="ml-2" />
                            مستعمل
                        </label>
                    </div>
                </div>

                <div className="border-t pt-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">اختر نوع وباقة الإعلان</h2>
                    <div className="flex border-b mb-4">
                        <button 
                            type="button" 
                            onClick={() => handleAdTypeChange('normal')} 
                            className={`flex-1 py-2 text-center font-semibold transition-colors ${adType === 'normal' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-800'}`}>
                            إعلان عادي
                        </button>
                        <button 
                            type="button" 
                            onClick={() => handleAdTypeChange('featured')} 
                            className={`flex-1 py-2 text-center font-semibold transition-colors ${adType === 'featured' ? 'border-b-2 border-yellow-500 text-yellow-600' : 'text-gray-500 hover:text-gray-800'}`}>
                            إعلان مميز
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        {AD_PACKAGES[adType].map(pkg => (
                            <div 
                                key={pkg.id} 
                                onClick={() => setSelectedPackage(pkg)} 
                                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedPackage.id === pkg.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-400'}`}
                            >
                                <h3 className="font-bold text-lg text-center mb-3">{pkg.name}</h3>
                                <div className="space-y-2 text-gray-700">
                                    <p className="flex items-center gap-2">
                                        <PriceTagIcon className="text-green-500" />
                                        <strong>السعر:</strong>
                                        <span>{pkg.price > 0 ? `${pkg.price.toLocaleString()} جنيه` : 'مجاني'}</span>
                                    </p>
                                    <p className="flex items-center gap-2">
                                        <UsersIcon className="text-blue-500" />
                                        <strong>وصول:</strong>
                                        <span>تقريبي {pkg.reach}</span>
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors text-lg">
                    {selectedPackage.price > 0 
                        ? `متابعة لدفع ${selectedPackage.price.toLocaleString()} جنيه`
                        : 'نشر الإعلان مجاناً'
                    }
                </button>
            </form>
        </div>
    );
};

const CreditCardIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h6m3-5.25H21m-9 5.25h9m-9 2.25h9M2.25 12l1.5-1.5L6 12m-3 6l1.5-1.5L6 18m-3-6l1.5 1.5L6 12m-3 6l1.5 1.5L6 18M2.25 19.5v-15A2.25 2.25 0 014.5 2.25h15A2.25 2.25 0 0121.75 4.5v15a2.25 2.25 0 01-2.25 2.25h-15A2.25 2.25 0 012.25 19.5z" />
    </svg>
);

const CheckCircleIcon: React.FC<{ className?: string }> = ({ className = "w-16 h-16" }) => (
     <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


export const PaymentPage: React.FC = () => {
    const { adForPayment, addAd, navigateTo } = useAppContext();
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const handlePaymentSubmit = (e: FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);
        setTimeout(() => {
            setPaymentSuccess(true);
             setTimeout(() => {
                if(adForPayment) {
                    addAd(adForPayment.adData);
                }
            }, 1500);
        }, 2000);
    };

    if (!adForPayment) {
        return (
            <div className="text-center py-10">
                <p className="text-lg mb-4">حدث خطأ ما. لا يوجد إعلان لمعالجة دفعه.</p>
                <button onClick={() => navigateTo('home')} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                    العودة للرئيسية
                </button>
            </div>
        );
    }
    
    if (paymentSuccess) {
        return (
            <div className="max-w-md mx-auto text-center py-10">
                 <CheckCircleIcon className="w-24 h-24 text-green-500 mx-auto animate-pulse" />
                <h1 className="text-2xl font-bold mt-4 text-gray-800">تم الدفع بنجاح!</h1>
                <p className="text-gray-600 mt-2">جاري نشر إعلانك الآن...</p>
            </div>
        )
    }

    return (
        <div className="max-w-xl mx-auto mt-10">
            <div className="bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-2xl font-bold mb-2 text-center">إتمام عملية الدفع</h1>
                <p className="text-center text-gray-500 mb-6">أنت على وشك دفع مبلغ لتفعيل باقتك الإعلانية.</p>
                
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                    <h2 className="font-bold text-lg mb-2">ملخص الطلب</h2>
                    <div className="flex justify-between items-center text-gray-700">
                        <span>باقة: {adForPayment.pkg.name}</span>
                        <span className="font-bold text-lg">{adForPayment.pkg.price.toLocaleString()} جنيه</span>
                    </div>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">رقم البطاقة</label>
                        <div className="relative">
                            <input type="text" id="cardNumber" required placeholder="xxxx xxxx xxxx xxxx" className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                <CreditCardIcon className="w-5 h-5 text-gray-400" />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <div className="w-1/2">
                             <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">تاريخ الانتهاء</label>
                             <input type="text" id="expiryDate" required placeholder="MM/YY" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        </div>
                        <div className="w-1/2">
                            <label htmlFor="cvc" className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
                            <input type="text" id="cvc" required placeholder="123" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                        </div>
                    </div>
                    <button 
                        type="submit" 
                        disabled={isProcessing}
                        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors mt-4 flex items-center justify-center disabled:bg-blue-400 disabled:cursor-not-allowed"
                    >
                         {isProcessing ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>جاري المعالجة...</span>
                            </>
                        ) : (
                            <span>ادفع الآن {adForPayment.pkg.price.toLocaleString()} جنيه</span>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};


export const ProfilePage: React.FC = () => {
    const { 
      currentUser, 
      ads, 
      favorites, 
      deleteAd, 
      navigateTo, 
      logout, 
      users, 
      conversations, 
      updateUser,
      sendMessage,
      activeProfileTab,
      setActiveProfileTab,
      selectedConversationId,
      setSelectedConversationId,
      isGeneratingConversation,
    } = useAppContext();
    
    const [formData, setFormData] = useState({
        name: currentUser?.name || '',
        city: currentUser?.city || '',
        phone: currentUser?.phone || '',
    });

    const [newMessage, setNewMessage] = useState('');
    const [imageToSend, setImageToSend] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (currentUser) {
            setFormData({
                name: currentUser.name,
                city: currentUser.city,
                phone: currentUser.phone,
            });
        }
    }, [currentUser]);
    
     useEffect(() => {
        scrollToBottom();
    }, [selectedConversationId, conversations]);

    if (!currentUser) {
        return (
            <div className="text-center py-10">
                <p className="text-lg mb-4">يجب عليك تسجيل الدخول لعرض هذه الصفحة.</p>
                <button onClick={() => navigateTo('login')} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors">
                    تسجيل الدخول
                </button>
            </div>
        );
    }
    
    const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSettingsSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateUser({ ...currentUser, ...formData });
    };
    
    const cancelImage = () => {
        setImageToSend(null);
        setImagePreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Reset file input
        }
    };
    
    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageToSend(file);
            setImagePreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if ((!newMessage.trim() && !imageToSend) || !selectedConversationId) return;

        sendMessage(selectedConversationId, newMessage.trim(), imagePreviewUrl || undefined);
        
        setNewMessage('');
        cancelImage();
    };
    
    const myAds = ads.filter(ad => ad.userId === currentUser.id);
    const favoriteAds = ads.filter(ad => favorites.includes(ad.id));
    const myConversations = conversations.filter(c => c.participants.includes(currentUser.id));
    const selectedConversation = myConversations.find(c => c.id === selectedConversationId);

    const renderTabContent = () => {
        switch (activeProfileTab) {
            case 'ads':
                return (
                    <div>
                        {myAds.length > 0 ? (
                            <div className="space-y-4">
                                {myAds.map(ad => (
                                   <div key={ad.id} className="bg-white p-4 rounded-lg shadow-sm flex items-center justify-between">
                                       <div className="flex items-center space-x-4 space-x-reverse flex-1 min-w-0">
                                           <img src={ad.images[0]} alt={ad.title} className="w-20 h-20 rounded-md object-cover flex-shrink-0" />
                                           <div className="min-w-0">
                                                <h3 onClick={() => navigateTo('adDetails', { ad })} className="font-bold text-lg cursor-pointer hover:text-blue-600 truncate">{ad.title}</h3>
                                                <p className="text-blue-600 font-semibold">{ad.price.toLocaleString()} جنيه</p>
                                                <div className="flex items-center text-gray-500 text-sm mt-1">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                                    <span>{ad.views} مشاهدات</span>
                                                </div>
                                           </div>
                                       </div>
                                       <div className="flex-shrink-0">
                                           <button onClick={() => alert('Edit functionality not implemented.')} className="text-blue-600 hover:underline ml-4">تعديل</button>
                                           <button onClick={() => deleteAd(ad.id)} className="text-red-600 hover:underline">حذف</button>
                                       </div>
                                   </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 bg-white p-6 rounded-lg shadow-sm text-center">لم تقم بإضافة أي إعلانات بعد.</p>
                        )}
                    </div>
                );
            case 'favorites':
                return (
                    <div>
                        {favoriteAds.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {favoriteAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
                            </div>
                        ) : (
                            <p className="text-gray-500 bg-white p-6 rounded-lg shadow-sm text-center">قائمة المفضلة فارغة.</p>
                        )}
                    </div>
                );
            case 'messages':
                return (
                     <div className="bg-white p-4 rounded-lg shadow-sm h-[600px] flex">
                        <div className="w-1/3 border-l border-gray-200 overflow-y-auto">
                            <h3 className="p-4 font-bold text-lg border-b">المحادثات</h3>
                            {myConversations.map(convo => {
                                const otherUserId = convo.participants.find(p => p !== currentUser.id);
                                const otherUser = users.find(u => u.id === otherUserId);
                                const relatedAd = ads.find(a => a.id === convo.adId);
                                if (!otherUser || !relatedAd) return null;
                                return (
                                    <div key={convo.id} onClick={() => setSelectedConversationId(convo.id)} className={`p-4 cursor-pointer hover:bg-gray-100 ${selectedConversationId === convo.id ? 'bg-blue-50' : ''}`}>
                                        <div className="flex items-center space-x-3 space-x-reverse">
                                            <img src={otherUser.avatar} alt={otherUser.name} className="w-12 h-12 rounded-full" />
                                            <div>
                                                <p className="font-bold">{otherUser.name}</p>
                                                <p className="text-sm text-gray-600 truncate">بخصوص: {relatedAd.title}</p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        <div className="w-2/3 flex flex-col">
                            {isGeneratingConversation ? (
                                 <div className="flex items-center justify-center h-full text-gray-500">
                                    <p>جاري إنشاء المحادثة...</p>
                                </div>
                            ) : selectedConversation ? (
                                <>
                                    <div className="p-4 border-b flex-shrink-0">
                                        <h3 className="font-bold">محادثة بخصوص "{ads.find(a=>a.id === selectedConversation.adId)?.title}"</h3>
                                    </div>
                                    <div className="flex-grow p-4 overflow-y-auto bg-gray-50 space-y-4">
                                        {selectedConversation.messages.map(msg => (
                                            <div key={msg.id} className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-xs lg:max-w-md p-2 rounded-lg ${msg.senderId === currentUser.id ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
                                                    {msg.imageUrl && (
                                                        <img 
                                                            src={msg.imageUrl} 
                                                            alt="مرفق صورة" 
                                                            className="rounded-lg max-w-full h-auto mb-2 cursor-pointer" 
                                                            onClick={() => window.open(msg.imageUrl, '_blank')}
                                                        />
                                                    )}
                                                    {msg.text && <p className="whitespace-pre-wrap px-1">{msg.text}</p>}
                                                    <p className={`text-xs mt-1 text-right ${msg.senderId === currentUser.id ? 'text-blue-100' : 'text-gray-500'}`}>{new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</p>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={messagesEndRef} />
                                    </div>
                                    <div className="p-4 border-t flex-shrink-0 bg-white">
                                        {imagePreviewUrl && (
                                            <div className="relative w-24 h-24 mb-2">
                                                <img src={imagePreviewUrl} alt="Preview" className="w-full h-full object-cover rounded-md" />
                                                <button onClick={cancelImage} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 leading-none">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                                </button>
                                            </div>
                                        )}
                                        <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                                             <input 
                                                type="file" 
                                                accept="image/*" 
                                                className="hidden" 
                                                ref={fileInputRef} 
                                                onChange={handleImageSelect}
                                            />
                                            <button 
                                                type="button" 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100"
                                                aria-label="Attach image"
                                            >
                                                <ImageIcon />
                                            </button>
                                            <input 
                                              type="text" 
                                              value={newMessage}
                                              onChange={(e) => setNewMessage(e.target.value)}
                                              placeholder="اكتب رسالتك..." 
                                              className="w-full px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                            />
                                            <button type="submit" className="bg-blue-600 text-white rounded-full px-4 py-2 hover:bg-blue-700 transition-colors">إرسال</button>
                                        </form>
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    <p>اختر محادثة لعرض الرسائل</p>
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'settings':
                return (
                    <div className="bg-white p-8 rounded-lg shadow-sm max-w-lg mx-auto">
                        <h2 className="text-2xl font-bold mb-6">إعدادات الحساب</h2>
                        <form onSubmit={handleSettingsSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                                <input type="text" name="name" id="name" value={formData.name} onChange={handleSettingsChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                            </div>
                             <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني (لا يمكن تغييره)</label>
                                <input type="email" name="email" id="email" value={currentUser.email} disabled className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed" />
                            </div>
                            <div>
                                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                                <input type="text" name="city" id="city" value={formData.city} onChange={handleSettingsChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                            </div>
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                                <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleSettingsChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                حفظ التغييرات
                            </button>
                        </form>
                    </div>
                );
            default: return null;
        }
    }

    const TabButton: React.FC<{tabId: string, label: string}> = ({tabId, label}) => (
        <button
            onClick={() => setActiveProfileTab(tabId)}
            className={`px-4 py-2 font-semibold rounded-md transition-colors text-sm sm:text-base ${activeProfileTab === tabId ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'}`}
        >
            {label}
        </button>
    )

    return (
        <div className="max-w-6xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-md mb-8 flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center space-x-6 space-x-reverse mb-4 sm:mb-0">
                    <img src={currentUser.avatar} alt={currentUser.name} className="w-24 h-24 rounded-full" />
                    <div>
                        <h1 className="text-3xl font-bold">{currentUser.name}</h1>
                        <p className="text-gray-600">{currentUser.city}</p>
                        <p className="text-gray-500">عضو منذ {new Date(currentUser.registeredAt).toLocaleDateString('ar-EG')}</p>
                    </div>
                </div>
                <button onClick={logout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors self-start sm:self-center">
                    تسجيل الخروج
                </button>
            </div>
            
            <div className="mb-8">
                <div className="bg-white rounded-lg shadow-sm p-2 flex flex-wrap gap-2 justify-center sm:justify-start">
                    <TabButton tabId="ads" label="إعلاناتي" />
                    <TabButton tabId="favorites" label="المفضلة" />
                    <TabButton tabId="messages" label="الرسائل" />
                    <TabButton tabId="settings" label="الإعدادات" />
                </div>
            </div>

            <div>
                {renderTabContent()}
            </div>
        </div>
    );
};