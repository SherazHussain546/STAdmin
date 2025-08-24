import { CheckCircle } from "@mui/icons-material";

interface ToastProps {
  message: string;
  isVisible: boolean;
}

export default function ToastComponent({ message, isVisible }: ToastProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-sync-primary text-white px-6 py-3 rounded-lg shadow-lg z-50">
      <div className="flex items-center space-x-2">
        <CheckCircle className="text-sm" />
        <span data-testid="text-toast-message">{message}</span>
      </div>
    </div>
  );
}
