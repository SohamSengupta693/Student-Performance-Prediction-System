import React from 'react';

const CLASS_MAP = {
  Excellent: 'badge-excellent',
  Good: 'badge-good',
  Average: 'badge-average',
  'At Risk': 'badge-at-risk',
};

export default function StatusBadge({ category }) {
  const cls = CLASS_MAP[category] || 'badge-average';
  return <span className={`badge ${cls}`}>{category || 'N/A'}</span>;
}
