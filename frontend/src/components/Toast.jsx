import { CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react';

const icons = {
  success: <CheckCircle className="w-5 h-5 text-green-400" />,
  error: <XCircle className="w-5 h-5 text-red-400" />,
  warning: <AlertTriangle className="w-5 h-5 text-yellow-400" />,
};

const styles = {
  success: 'bg-gray-900 border-green-500',
  error: 'bg-gray-900 border-red-500',
  warning: 'bg-gray-900 border-yellow-500',
};

export default function Toast({ message, type = 'success', onClose }) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg min-w-[280px] max-w-sm ${styles[type]} text-white animate-in slide-in-from-right`}
    >
      {icons[type]}
      <p className="flex-1 text-sm">{message}</p>
      <button onClick={onClose} className="text-gray-400 hover:text-white">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
