/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Booking, Doctor, Department, Medicine, UserAccount, PrescriptionItem, Schedule, NewsArticle, HospitalContact, PaymentBankConfig, SiteContentConfig } from '../types';
import { api, idPath, setToken } from '../api';
import {
  DEFAULT_HOSPITAL_CONTACT,
  DEFAULT_PAYMENT_BANK_CONFIG,
  DEFAULT_PAYMENT_QR_CODE,
  DEFAULT_SITE_CONTENT,
} from '../siteDefaults';

const ACTIVE_USER_KEY = 'thuy_nguyen_active_user';

export interface DemoLogin {
  enabled: boolean;
  doctors: { username: string; fullName: string }[];
}

/** Dữ liệu server trả về, đã lọc theo quyền của người đang đăng nhập. */
interface ServerState {
  me: UserAccount | null;
  departments: Department[];
  doctors: Doctor[];
  medicines: Medicine[];
  schedules: Schedule[];
  news: NewsArticle[];
  accounts: UserAccount[];
  bookings: Booking[];
  settings: {
    hospitalContact?: HospitalContact;
    paymentQrCode?: string;
    paymentBankConfig?: Partial<PaymentBankConfig>;
    siteContent?: Partial<SiteContentConfig>;
  };
  demoLogin: DemoLogin;
  /** Đổi mỗi khi database có thay đổi. */
  version: string;
  pollSeconds: number;
}

function mergeSiteContent(remote: Partial<SiteContentConfig>): SiteContentConfig {
  const { home, intro, footer } = DEFAULT_SITE_CONTENT;
  return {
    home: { ...home, ...remote.home },
    intro: { ...intro, ...remote.intro },
    footer: { ...footer!, ...remote.footer },
  };
}

export interface ToastNotification {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface UpdateOwnProfilePayload {
  fullName: string;
  phone: string;
  email?: string;
  dob?: string;
  gender?: 'Nam' | 'Nữ' | 'Khác';
  cccd?: string;
  insuranceCode?: string;
  address?: string;
  currentPassword?: string;
  newPassword?: string;
}

interface AppContextType {
  currentUser: UserAccount | null;
  bookings: Booking[];
  medicines: Medicine[];
  doctors: Doctor[];
  departments: Department[];
  accounts: UserAccount[];
  schedules: Schedule[];
  demoLogin: DemoLogin;
  toast: ToastNotification | null;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;
  login: (username: string, role: string, password?: string) => Promise<UserAccount>;
  logout: () => void;
  registerPatient: (
    username: string,
    fullName: string,
    phone: string,
    email: string,
    cccd?: string,
    gender?: 'Nam' | 'Nữ' | 'Khác',
    dob?: string,
    address?: string,
    password?: string,
    insuranceCode?: string
  ) => Promise<UserAccount>;
  updateOwnProfile: (payload: UpdateOwnProfilePayload) => Promise<UserAccount>;
  addBooking: (bookingData: Omit<Booking, 'id' | 'createdAt' | 'status' | 'paymentStatus' | 'queueNumber'>) => Promise<Booking>;
  updateBooking: (bookingId: string, updatedFields: Partial<Booking>) => Promise<void>;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => Promise<void>;
  checkInPatient: (bookingId: string) => Promise<Booking>;
  recordExamination: (bookingId: string, symptoms: string, diagnosis: string, note: string, items: PrescriptionItem[], images?: string[]) => Promise<void>;
  confirmPayment: (bookingId: string, method: Booking['paymentMethod'], amount: number) => Promise<void>;
  updateBookingPaymentAmount: (bookingId: string, amount: number) => Promise<void>;
  addDoctor: (doc: Omit<Doctor, 'id'>) => Promise<void>;
  updateDoctor: (doc: Doctor) => Promise<void>;
  deleteDoctor: (id: string) => Promise<void>;
  addMedicine: (med: Medicine) => Promise<void>;
  updateMedicine: (med: Medicine) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;
  addUserAccount: (acc: Omit<UserAccount, 'id'>) => Promise<void>;
  updateUserAccount: (acc: UserAccount) => Promise<void>;
  deleteUserAccount: (id: string) => Promise<void>;
  addSchedule: (sch: Omit<Schedule, 'id'>) => Promise<void>;
  updateSchedule: (sch: Schedule) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  newsArticles: NewsArticle[];
  likedNewsIds: string[];
  hospitalContact: HospitalContact;
  addNewsArticle: (news: NewsArticle) => Promise<void>;
  updateNewsArticle: (news: NewsArticle) => Promise<void>;
  deleteNewsArticle: (id: string) => Promise<void>;
  incrementNewsViews: (id: string) => Promise<void>;
  toggleNewsLike: (id: string) => Promise<boolean>;
  incrementNewsShares: (id: string) => Promise<void>;
  updateHospitalContact: (contact: HospitalContact) => Promise<void>;
  paymentQrCode: string;
  updatePaymentQrCode: (qr: string) => Promise<void>;
  paymentBankConfig: PaymentBankConfig;
  updatePaymentBankConfig: (config: PaymentBankConfig) => Promise<void>;
  siteContent: SiteContentConfig;
  updateSiteContent: (content: SiteContentConfig) => Promise<void>;
  adminUpdateMedicalRecord: (bookingId: string, symptoms: string, diagnosis: string, doctorNote: string, images?: string[]) => Promise<void>;
  adminDeleteMedicalRecord: (bookingId: string) => Promise<void>;
  updateDepartment: (dept: Department) => Promise<void>;
  addDepartment: (dept: Omit<Department, 'id' | 'imageUrl'> & { id?: string; imageUrl?: string }) => Promise<void>;
  deleteDepartment: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [demoLogin, setDemoLogin] = useState<DemoLogin>({ enabled: false, doctors: [] });
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
  const [likedNewsIds, setLikedNewsIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('thuynguyen_liked_news_ids');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [hospitalContact, setHospitalContact] = useState<HospitalContact>(DEFAULT_HOSPITAL_CONTACT);
  const [paymentQrCode, setPaymentQrCode] = useState<string>(DEFAULT_PAYMENT_QR_CODE);
  const [paymentBankConfig, setPaymentBankConfig] = useState<PaymentBankConfig>(DEFAULT_PAYMENT_BANK_CONFIG);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const latestRefreshRef = useRef(0);
  const versionRef = useRef('');
  const pollSecondsRef = useRef(5);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3500);
  };

  const dismissToast = () => setToast(null);

  const applyUser = (user: UserAccount | null) => {
    setCurrentUser(user);
    if (user) {
      sessionStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(ACTIVE_USER_KEY);
      setToken(null);
    }
  };

  /** Tải lại toàn bộ dữ liệu từ database. Chỉ áp dụng kết quả của lần gọi mới nhất. */
  const refresh = async () => {
    const requestId = ++latestRefreshRef.current;
    const state = await api<ServerState>('GET', '/state');
    if (requestId !== latestRefreshRef.current) return;
    versionRef.current = state.version;
    pollSecondsRef.current = state.pollSeconds;
    applyUser(state.me);
    setDepartments(state.departments);
    setDoctors(state.doctors);
    setMedicines(state.medicines);
    setSchedules(state.schedules);
    setNewsArticles(state.news);
    setAccounts(state.accounts);
    setBookings(state.bookings);
    setDemoLogin(state.demoLogin);
    const { settings } = state;
    if (settings.hospitalContact) setHospitalContact(settings.hospitalContact);
    if (settings.paymentQrCode !== undefined) setPaymentQrCode(settings.paymentQrCode);
    if (settings.paymentBankConfig) {
      setPaymentBankConfig({ ...DEFAULT_PAYMENT_BANK_CONFIG, ...settings.paymentBankConfig });
    }
    if (settings.siteContent) setSiteContent(mergeSiteContent(settings.siteContent));
  };

  /** Ghi vào database rồi tải lại dữ liệu mới. */
  const save = async <T,>(method: string, path: string, body?: unknown): Promise<T> => {
    const result = await api<T>(method, path, body);
    await refresh().catch((error) => console.error('Không tải lại được dữ liệu:', error));
    return result;
  };

  useEffect(() => {
    const storedUser = sessionStorage.getItem(ACTIVE_USER_KEY);
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        console.error(err);
      }
    }
    refresh().catch((error) => notify(error.message, 'error'));

    // Cứ vài giây hỏi server xem dữ liệu có đổi không, nhờ vậy các cửa sổ khác tự cập nhật.
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const poll = async () => {
      clearTimeout(timer);
      if (!document.hidden) {
        try {
          const { version } = await api<{ version: string }>('GET', '/version');
          if (version !== versionRef.current) await refresh();
        } catch (error) {
          console.error('Chưa kiểm tra được dữ liệu mới:', error);
        }
      }
      if (stopped) return;
      clearTimeout(timer);
      timer = setTimeout(poll, pollSecondsRef.current * 1000);
    };
    timer = setTimeout(poll, pollSecondsRef.current * 1000);
    const onVisible = () => {
      if (!document.hidden) poll();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const startSession = async ({ token, user }: { token: string; user: UserAccount }): Promise<UserAccount> => {
    setToken(token);
    applyUser(user);
    await refresh();
    return user;
  };

  const login = async (username: string, role: string, password?: string): Promise<UserAccount> =>
    startSession(await api('POST', '/auth/login', { username, role, password }));

  const logout = () => {
    api('POST', '/auth/logout').catch((error) => console.error(error));
    applyUser(null);
    setBookings([]);
    setAccounts([]);
    refresh().catch((error) => console.error(error));
  };

  const registerPatient = async (
    username: string,
    fullName: string,
    phone: string,
    email: string,
    cccd?: string,
    gender?: 'Nam' | 'Nữ' | 'Khác',
    dob?: string,
    address?: string,
    password?: string,
    insuranceCode?: string
  ): Promise<UserAccount> =>
    startSession(
      await api('POST', '/auth/register', {
        phone: phone || username,
        fullName,
        email,
        cccd,
        gender,
        dob,
        address,
        password,
        insuranceCode,
      })
    );

  const updateOwnProfile = (payload: UpdateOwnProfilePayload) => save<UserAccount>('PUT', '/me', payload);

  // ----- Phiếu khám -----
  const addBooking: AppContextType['addBooking'] = (bookingData) => save<Booking>('POST', '/bookings', bookingData);

  const updateBooking = async (bookingId: string, updatedFields: Partial<Booking>) => {
    await save('PATCH', idPath('bookings', bookingId), updatedFields);
  };

  const updateBookingStatus = async (bookingId: string, status: Booking['status']) => {
    await save('POST', `${idPath('bookings', bookingId)}/status`, { status });
  };

  const checkInPatient = (bookingId: string) => save<Booking>('POST', `${idPath('bookings', bookingId)}/checkin`);

  const recordExamination = async (
    bookingId: string,
    symptoms: string,
    diagnosis: string,
    note: string,
    items: PrescriptionItem[],
    images: string[] = []
  ) => {
    await save('POST', `${idPath('bookings', bookingId)}/examination`, {
      symptoms,
      diagnosis,
      doctorNote: note,
      medicines: items,
      images: images.map((img) => img.trim()).filter(Boolean),
    });
  };

  const confirmPayment = async (bookingId: string, method: Booking['paymentMethod'], amount: number) => {
    await save('POST', `${idPath('bookings', bookingId)}/payment`, { method, amount });
  };

  const updateBookingPaymentAmount = (bookingId: string, amount: number) =>
    updateBooking(bookingId, { paymentAmount: amount });

  const adminUpdateMedicalRecord = async (
    bookingId: string,
    symptoms: string,
    diagnosis: string,
    doctorNote: string,
    images?: string[]
  ) => {
    await save('PUT', `${idPath('bookings', bookingId)}/record`, {
      symptoms,
      diagnosis,
      doctorNote,
      images: images?.map((img) => img.trim()).filter(Boolean),
    });
  };

  const adminDeleteMedicalRecord = async (bookingId: string) => {
    await save('DELETE', idPath('bookings', bookingId));
  };

  // ----- Danh mục quản trị -----
  const addTo = (collection: string) => async (item: object) => {
    await save('POST', `/${collection}`, item);
  };
  const updateIn = (collection: string) => async (item: { id: string }) => {
    await save('PUT', idPath(collection, item.id), item);
  };
  const deleteFrom = (collection: string) => async (id: string) => {
    await save('DELETE', idPath(collection, id));
  };

  const cleanArticle = (article: NewsArticle): NewsArticle => ({
    ...article,
    publishDate: article.publishDate || new Date().toLocaleDateString('vi-VN'),
    readTime: article.readTime || '3 phút đọc',
    author: article.author?.trim() || 'Ban Biên Tập Y Khoa - BVĐK Thủy Nguyên',
    galleryImages: (article.galleryImages || []).filter((img) => img.url?.trim()),
  });

  const saveSetting = async (key: string, value: unknown) => {
    await save('PUT', `/settings/${key}`, { value });
  };

  // ----- Tương tác tin tức -----
  const bumpNews = (id: string, field: 'views' | 'likes' | 'shares', delta: number, action: string) => {
    setNewsArticles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: Math.max(0, (item[field] || 0) + delta) } : item))
    );
    return api('POST', `${idPath('news', id)}/${action}`).catch((error) => console.error(error));
  };

  const incrementNewsViews = async (id: string) => {
    await bumpNews(id, 'views', 1, 'view');
  };

  const incrementNewsShares = async (id: string) => {
    await bumpNews(id, 'shares', 1, 'share');
  };

  const toggleNewsLike = async (id: string): Promise<boolean> => {
    const nextLiked = !likedNewsIds.includes(id);
    const nextLikedIds = nextLiked ? [...likedNewsIds, id] : likedNewsIds.filter((item) => item !== id);
    setLikedNewsIds(nextLikedIds);
    try {
      localStorage.setItem('thuynguyen_liked_news_ids', JSON.stringify(nextLikedIds));
    } catch {
      // Ignore storage quota errors
    }
    await bumpNews(id, 'likes', nextLiked ? 1 : -1, nextLiked ? 'like' : 'unlike');
    return nextLiked;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        bookings,
        medicines,
        doctors,
        departments,
        accounts,
        demoLogin,
        schedules,
        newsArticles,
        likedNewsIds,
        hospitalContact,
        toast,
        notify,
        dismissToast,
        login,
        logout,
        registerPatient,
        updateOwnProfile,
        addBooking,
        updateBooking,
        updateBookingStatus,
        checkInPatient,
        recordExamination,
        confirmPayment,
        updateBookingPaymentAmount,
        addDoctor: addTo('doctors'),
        updateDoctor: updateIn('doctors'),
        deleteDoctor: deleteFrom('doctors'),
        addMedicine: addTo('medicines'),
        updateMedicine: updateIn('medicines'),
        deleteMedicine: deleteFrom('medicines'),
        addUserAccount: addTo('accounts'),
        updateUserAccount: updateIn('accounts'),
        deleteUserAccount: deleteFrom('accounts'),
        addSchedule: addTo('schedules'),
        updateSchedule: updateIn('schedules'),
        deleteSchedule: deleteFrom('schedules'),
        addNewsArticle: (article) => addTo('news')(cleanArticle(article)),
        updateNewsArticle: (article) => updateIn('news')(cleanArticle(article)),
        deleteNewsArticle: deleteFrom('news'),
        incrementNewsViews,
        toggleNewsLike,
        incrementNewsShares,
        updateHospitalContact: (contact) => saveSetting('hospitalContact', contact),
        paymentQrCode,
        updatePaymentQrCode: (qr) => saveSetting('paymentQrCode', qr),
        paymentBankConfig,
        updatePaymentBankConfig: (config) => saveSetting('paymentBankConfig', config),
        siteContent,
        updateSiteContent: (content) => saveSetting('siteContent', content),
        adminUpdateMedicalRecord,
        adminDeleteMedicalRecord,
        updateDepartment: updateIn('departments'),
        addDepartment: addTo('departments'),
        deleteDepartment: deleteFrom('departments'),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used inside an AppProvider');
  }
  return context;
}
