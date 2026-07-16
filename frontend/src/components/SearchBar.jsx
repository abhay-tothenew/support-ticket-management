export default function SearchBar({ value, onChange, placeholder = 'Search tickets...' }) {
  return (
    <label className="search-bar">
      <span className="visually-hidden">Search tickets</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search tickets"
      />
    </label>
  );
}
