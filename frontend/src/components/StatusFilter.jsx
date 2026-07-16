import { STATUSES, STATUS_LABELS } from '../constants/enums.js';

export default function StatusFilter({ selectedStatuses, onChange }) {
  const toggleStatus = (status) => {
    if (selectedStatuses.includes(status)) {
      onChange(selectedStatuses.filter((item) => item !== status));
      return;
    }

    onChange([...selectedStatuses, status]);
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <fieldset className="status-filter">
      <legend>Filter by status</legend>
      <div className="status-filter__options">
        {STATUSES.map((status) => (
          <label key={status} className="status-filter__option">
            <input
              type="checkbox"
              checked={selectedStatuses.includes(status)}
              onChange={() => toggleStatus(status)}
            />
            <span>{STATUS_LABELS[status]}</span>
          </label>
        ))}
      </div>
      {selectedStatuses.length > 0 ? (
        <button type="button" className="button button--secondary button--small" onClick={clearAll}>
          Clear filters
        </button>
      ) : null}
    </fieldset>
  );
}
