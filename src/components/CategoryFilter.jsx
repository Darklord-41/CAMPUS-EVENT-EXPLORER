const CATEGORIES = ['All', 'AI / ML', 'Web Dev', 'Design', 'Cloud']

// Row of pill buttons to filter events by category.
function CategoryFilter({ selectedCategory, onSelectCategory }) {
  return (
    <div
      className="category-filter"
      role="group"
      aria-label="Filter events by category"
    >
      {CATEGORIES.map((category) => {
        const isActive = selectedCategory === category
        return (
          <button
            key={category}
            type="button"
            className={`filter-pill${isActive ? ' active' : ''}`}
            onClick={() => onSelectCategory(category)}
            aria-pressed={isActive}
          >
            {category}
          </button>
        )
      })}
    </div>
  )
}

export default CategoryFilter
