import { Loader2 } from 'lucide-react';

export default function Button({ children, variant = 'primary', loading = false, disabled = false, className = '', ...props }) {
  const baseClass = variant === 'primary' ? 'btn-primary' : variant === 'danger' ? 'btn-danger' : 'btn-secondary';

  return (
    <button
      className={`${baseClass} ${className}`}
      disabled={loading || disabled}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
      {children}
    </button>
  );
}
