import { useEffect, useMemo } from 'react';
import { cn } from '../../lib/utils';

// Shows a local File as an <img>, revoking the object URL on change/unmount
export default function ImagePreview({ file, fallback, alt = 'Preview', className }) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

  const src = url || fallback;
  if (!src) return null;
  return <img src={src} alt={alt} className={cn('object-cover', className)} />;
}
