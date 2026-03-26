const sizes = {
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-[3px]',
  lg: 'w-12 h-12 border-4',
  xl: 'w-16 h-16 border-4',
};

const LoadingSpinner = ({ size = 'md', text = '', className = '' }) => {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div
        className={`rounded-full border-primary-200 border-t-primary-600 animate-spin-slow ${sizes[size]}`}
      />
      {text && <p className="text-sm text-neutral-500 font-medium animate-pulse-soft">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
