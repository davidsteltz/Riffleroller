import React from 'react';

interface BidiNameProps {
  name?: string | null;
  fallback?: string;
  className?: string;
}

/**
 * Renders any user/player/opponent display name with native RTL/LTR script detection
 * (`dir="auto"`) and strict bidirectional isolation (`unicode-bidi: isolate`) so
 * mixed Latin, Hebrew, and Chinese names align evenly and never reorder adjacent scores or punctuation.
 */
export const BidiName: React.FC<BidiNameProps> = ({
  name,
  fallback = '',
  className = '',
}) => {
  const text = name && name.length > 0 ? name : fallback;
  return (
    <span
      dir="auto"
      className={`parlor-display-name ${className}`.trim()}
      style={{ unicodeBidi: 'isolate' }}
    >
      {text}
    </span>
  );
};
