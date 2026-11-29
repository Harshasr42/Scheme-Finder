import { AlertCircle } from "lucide-react";

export function ErrorNotice({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="bg-red-50 border border-red-200 p-6 rounded-2xl text-center">
      <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-3" />
      <h3 className="font-bold text-red-900 mb-1">{title}</h3>
      <p className="text-sm text-red-700 mb-4">{message}</p>
      <button
        onClick={onRetry}
        className="bg-white border border-red-200 text-red-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
