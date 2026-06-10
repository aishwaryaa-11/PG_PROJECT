import { ShoppingBag, Tag } from 'lucide-react';






// ==================== MARKETPLACE PAGE ====================
export const MarketplacePage: React.FC = () => {
  const items = [
    {
      id: 1,
      title: 'Decathlon Bicycle (Red)',
      category: 'Sports / Travel',
      price: '3,200',
      condition: 'Excellent',
      img: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=400',
      seller: 'Naman G.',
    },
    {
      id: 2,
      title: 'Ergonomic Mesh Study Chair',
      category: 'Furniture',
      price: '1,500',
      condition: 'Like New',
      img: 'https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?auto=format&fit=crop&q=80&w=400',
      seller: 'Vishu P.',
    },
    {
      id: 3,
      title: 'Engineering Mechanics + Calculus Books',
      category: 'Books & Notes',
      price: '450',
      condition: 'Lightly Used',
      img: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400',
      seller: 'Kriti M.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-8 border-b border-slate-100 mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900">Student Marketplace</h2>
          <p className="text-slate-500 font-semibold text-sm">Buy and sell study materials, furniture, and cycles from college peers</p>
        </div>
        <button className="flex items-center space-x-1.5 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-bold mt-4 md:mt-0 hover:bg-primary-700 transition shadow-lg shadow-primary-50">
          <Tag className="h-4 w-4" />
          <span>List Item for Sale</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {items.map((item) => (
          <div key={item.id} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-md hover:shadow-lg transition flex flex-col justify-between group">
            <div>
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <span className="absolute top-4 left-4 bg-slate-900/90 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">{item.condition}</span>
              </div>
              
              <div className="p-6">
                <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">{item.category}</span>
                <h3 className="text-md font-bold text-slate-900 leading-snug hover:text-primary-600 transition cursor-pointer">{item.title}</h3>
                <p className="text-xs text-slate-400 font-semibold mt-1">Listed by {item.seller}</p>
              </div>
            </div>

            <div className="px-6 pb-6 pt-4 border-t border-slate-50 flex items-center justify-between">
              <span className="text-xl font-extrabold text-slate-900">₹{item.price}</span>
              <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5">
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Contact Seller</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
