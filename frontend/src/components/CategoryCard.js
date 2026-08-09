
import CATEGORY_ICONS from './CategoryIcons'
const CategoryCard = ({ category }) => {

  const Icon = CATEGORY_ICONS[category] || CATEGORY_ICONS.default;
  return (
    <div className="bg-white p-6 rounded-xl text-center hover:shadow-lg transition-shadow cursor-pointer">
      <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center ring-2 ring-indigo-100">
        <Icon className="w-8 h-8" />
      </div>
      <span className="font-medium text-gray-700">{category}</span>
    </div>
  );
};

export default CategoryCard;