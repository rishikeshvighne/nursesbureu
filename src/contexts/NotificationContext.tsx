import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { toast } from "@/hooks/use-toast";

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "status_change" | "assignment" | "reminder" | "info";
  requestId?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (n: Omit<Notification, "id" | "read">) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  markAsRead: () => {},
  markAllAsRead: () => {},
  addNotification: () => {},
});

export const useNotifications = () => useContext(NotificationContext);

const initialNotifications: Notification[] = [
  { id: "N001", title: "Caregiver Matching Started", message: "We're finding the best caregiver for your Elderly Care request.", time: "2 min ago", read: false, type: "status_change", requestId: "CR001" },
  { id: "N002", title: "Booking Confirmed", message: "Priya Nair has been confirmed for Post-Surgery Care starting 10 Mar.", time: "1 hour ago", read: false, type: "assignment", requestId: "CR002" },
  { id: "N003", title: "Service Completed", message: "Your Chronic Illness care request has been completed successfully.", time: "1 day ago", read: true, type: "status_change", requestId: "CR003" },
  { id: "N004", title: "Shift Reminder", message: "Morning shift with Priya Nair starts tomorrow at 7 AM.", time: "3 hours ago", read: false, type: "reminder", requestId: "CR002" },
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addNotification = useCallback((n: Omit<Notification, "id" | "read">) => {
    const newNotif: Notification = { ...n, id: `N${Date.now()}`, read: false };
    setNotifications((prev) => [newNotif, ...prev]);
    toast({ title: n.title, description: n.message });
  }, []);

  // Simulate a real-time update after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      addNotification({
        title: "Caregiver Found!",
        message: "Suman Patil from CareFirst Nursing matched for your Elderly Care request.",
        time: "Just now",
        type: "assignment",
        requestId: "CR001",
      });
    }, 8000);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
}
