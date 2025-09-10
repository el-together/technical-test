import AsyncStorage from "@react-native-async-storage/async-storage";

// Генеруємо унікальний ідентифікатор для поточної вкладки
// Використовуємо localStorage для збереження ID між жорсткими оновленнями сторінки
const getOrCreateTabId = () => {
  if (typeof window !== "undefined" && window.localStorage) {
    let tabId = localStorage.getItem("calendar_tab_id");
    if (!tabId) {
      tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem("calendar_tab_id", tabId);
    }
    return tabId;
  }
  // Fallback для React Native
  return `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const TAB_ID = getOrCreateTabId();

console.log("🆔 Current TAB_ID:", TAB_ID);

// Експортуємо TAB_ID для відображення в інтерфейсі
export { TAB_ID };

// Функції для роботи з унікальними ключами для кожної вкладки
const getTabKey = (key: string) => `${key}_${TAB_ID}`;

export const authStorage = {
  getToken: async (): Promise<string | null> => {
    const key = getTabKey("auth_token");
    console.log("🔑 Getting token with key:", key);
    const token = await AsyncStorage.getItem(key);
    console.log("🔑 Token result:", token ? "found" : "not found");
    return token;
  },

  setToken: async (token: string): Promise<void> => {
    await AsyncStorage.setItem(getTabKey("auth_token"), token);
  },

  removeToken: async (): Promise<void> => {
    await AsyncStorage.removeItem(getTabKey("auth_token"));
  },

  getUser: async (): Promise<string | null> => {
    const key = getTabKey("user");
    console.log("👤 Getting user with key:", key);
    const user = await AsyncStorage.getItem(key);
    console.log("👤 User result:", user ? "found" : "not found");
    return user;
  },

  setUser: async (user: string): Promise<void> => {
    await AsyncStorage.setItem(getTabKey("user"), user);
  },

  removeUser: async (): Promise<void> => {
    await AsyncStorage.removeItem(getTabKey("user"));
  },

  clearAll: async (): Promise<void> => {
    await AsyncStorage.removeItem(getTabKey("auth_token"));
    await AsyncStorage.removeItem(getTabKey("user"));
  },

  clearTabId: (): void => {
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.removeItem("calendar_tab_id");
    }
  },
};
