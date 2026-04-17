export default function Card({ title, icon: Icon, children, className = '', onClick, ...rest }) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden ${className}`}
      onClick={onClick}
      onKeyDown={onClick && ((e) => e.key === 'Enter' && onClick(e))}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      {...rest}
    >
      {title && (
        <div className="px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            {Icon && <Icon size={20} className="text-slate-500" />}
            <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
          </div>
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}
