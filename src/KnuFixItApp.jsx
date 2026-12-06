import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import customLogo from './assets/ikona.png';
import {
  Wrench,
  RefreshCw,
  User,
  LogIn,
  LogOut,
  Droplets,
  Projector,
  Armchair,
  Table2,
  Bath,
  ArrowUpDown,
  MapPin,
  LocateFixed,
  Camera,
  Image as ImageIcon,
  X,
  Check,
  CheckCircle2,
  AlertTriangle,
  ThumbsUp,
  Search,
  ChevronLeft,
  ChevronDown,
  ClipboardList,
  PlusCircle,
  UserCheck,
  ShieldCheck,
  Building2,
  Clock,
  Maximize2,
  Mail,
  Lock,
  Loader2,
  ArrowRight
} from 'lucide-react';

// ============================================================================
// 1. ENVIRONMENT CONFIGURATION & HIDDEN VERSION MODE
// ============================================================================

const ENV = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const SUPABASE_URL = (ENV.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
const SUPABASE_ANON_KEY = (ENV.VITE_SUPABASE_ANON_KEY || '').trim();
const IS_CLOUD_ENABLED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const STORAGE_KEYS = {
  CLOUD_SESSION: 'knu_fixit_session_v3',
  FALLBACK_USERS: 'knu_fixit_fb_users_v3',
  FALLBACK_SESSION: 'knu_fixit_fb_session_v3',
  FALLBACK_REPORTS: 'knu_fixit_fb_reports_v3',
  FALLBACK_UPVOTES: 'knu_fixit_fb_upvotes_v3'
};

/**
 * Silently reads optional `?v=1` URL parameter for baseline layout comparison.
 * Default (no param or `?v=2`) delivers the full production experience.
 */
function getAppVariant() {
  try {
    if (typeof window === 'undefined') return 'v2';
    const param = new URLSearchParams(window.location.search).get('v');
    return param === '1' ? 'v1' : 'v2';
  } catch {
    return 'v2';
  }
}

// ============================================================================
// 2. CAMPUS DATA: 10 REAL KNU DAEGU BUILDINGS, CATEGORIES & STATUSES
// ============================================================================

const KNU_BUILDINGS = [
  // Central & Main Gate (정문 / 본관 / 중앙도서관)
  { id: 'BH', code: 'BH', nameEn: 'Main Admin Bldg', nameKo: '본관', lat: 35.8906, lng: 128.6122 },
  { id: 'CL', code: 'CL', nameEn: 'Central Library', nameKo: '중앙도서관', lat: 35.8913, lng: 128.6121 },
  { id: 'GP', code: 'GP', nameEn: 'Global Plaza', nameKo: '글로벌플라자', lat: 35.8920, lng: 128.6111 },
  { id: 'AUD', code: 'AUD', nameEn: 'Main Auditorium', nameKo: '대강당', lat: 35.8867, lng: 128.6130 },
  { id: 'MUS', code: 'MUS', nameEn: 'University Museum', nameKo: '박물관', lat: 35.8874, lng: 128.6141 },
  { id: 'SU', code: 'SU', nameEn: 'Student Union', nameKo: '복지관', lat: 35.8893, lng: 128.6104 },

  // IT & Engineering (IT대학 / 공과대학)
  { id: 'IT-1', code: 'IT-1', nameEn: 'IT Building 1', nameKo: 'IT대학 1호관', lat: 35.8882, lng: 128.6092 },
  { id: 'IT-2', code: 'IT-2', nameEn: 'IT Building 2', nameKo: 'IT대학 2호관', lat: 35.8877, lng: 128.6122 },
  { id: 'IT-3', code: 'IT-3', nameEn: 'IT Building 3', nameKo: 'IT대학 3호관', lat: 35.8875, lng: 128.6106 },
  { id: 'IT-4', code: 'IT-4', nameEn: 'IT Building 4', nameKo: 'IT대학 4호관', lat: 35.8886, lng: 128.6105 },
  { id: 'IT-5', code: 'IT-5', nameEn: 'IT Building 5', nameKo: 'IT대학 5호관', lat: 35.8881, lng: 128.6113 },
  { id: 'E1', code: 'E1', nameEn: 'Engineering Bldg 1', nameKo: '공과대학 1호관', lat: 35.8863, lng: 128.6113 },
  { id: 'E2', code: 'E2', nameEn: 'Engineering Bldg 2', nameKo: '공과대학 2호관', lat: 35.8872, lng: 128.6094 },
  { id: 'E3', code: 'E3', nameEn: 'Engineering Bldg 3', nameKo: '공과대학 3호관', lat: 35.8865, lng: 128.6102 },
  { id: 'E9', code: 'E9', nameEn: 'Engineering Bldg 9', nameKo: '공과대학 9호관', lat: 35.8868, lng: 128.6085 },
  { id: 'E12', code: 'E12', nameEn: 'Engineering Bldg 12', nameKo: '공과대학 12호관', lat: 35.8861, lng: 128.6091 },

  // Natural Sciences, Business & Law (자연대 / 경상대 / 법학관)
  { id: 'NS1', code: 'NS1', nameEn: 'Natural Sciences 1', nameKo: '자연과학대학 1호관', lat: 35.8899, lng: 128.6134 },
  { id: 'NS2', code: 'NS2', nameEn: 'Natural Sciences 2', nameKo: '자연과학대학 2호관', lat: 35.8908, lng: 128.6142 },
  { id: 'BA', code: 'BA', nameEn: 'Business Admin Bldg', nameKo: '경상대학', lat: 35.8889, lng: 128.6143 },
  { id: 'LAW', code: 'LAW', nameEn: 'Law School', nameKo: '법학전문대학원', lat: 35.8877, lng: 128.6152 },
  { id: 'PHM', code: 'PHM', nameEn: 'College of Pharmacy', nameKo: '약학대학', lat: 35.8916, lng: 128.6137 },

  // West Campus: Humanities, Social Sciences, Education, Arts, Agriculture (서문 방면)
  { id: 'HUM', code: 'HUM', nameEn: 'Humanities Bldg', nameKo: '인문대학', lat: 35.8895, lng: 128.6083 },
  { id: 'SOC', code: 'SOC', nameEn: 'Social Sciences Bldg', nameKo: '사회과학대학', lat: 35.8883, lng: 128.6075 },
  { id: 'EDU', code: 'EDU', nameEn: 'Teachers College', nameKo: '사범대학', lat: 35.8904, lng: 128.6092 },
  { id: 'ART', code: 'ART', nameEn: 'College of Arts', nameKo: '예술대학', lat: 35.8892, lng: 128.6062 },
  { id: 'AG1', code: 'AG1', nameEn: 'Agriculture Bldg 1', nameKo: '농업생명과학대학 1호관', lat: 35.8913, lng: 128.6085 },
  { id: 'AG2', code: 'AG2', nameEn: 'Agriculture Bldg 2', nameKo: '농업생명과학대학 2호관', lat: 35.8918, lng: 128.6072 },

  // North Gate & Dormitories (북문 / 체육관 / 첨성관)
  { id: 'GYM', code: 'GYM', nameEn: 'University Gymnasium', nameKo: '체육관', lat: 35.8926, lng: 128.6095 },
  { id: 'NGI', code: 'NGI', nameEn: 'Industry-Academic Bldg', nameKo: '산학협력관 (북문)', lat: 35.8929, lng: 128.6118 },
  { id: 'DORM-C', code: 'CSG', nameEn: 'Cheomseong-gwan Dorms', nameKo: '첨성관 기숙사', lat: 35.8936, lng: 128.6148 },
  { id: 'DORM-J', code: 'JNR', nameEn: 'Jinri / Hyangto Dorms', nameKo: '진리관·향토관', lat: 35.8924, lng: 128.6156 }
];

const CATEGORIES = [
  {
    id: 'water_dispenser',
    label: 'Water Dispenser',
    labelKo: '정수기',
    Icon: Droplets,
    iconColor: 'text-sky-600',
    iconBg: 'bg-sky-50 border-sky-200/80',
    placeholder: '1F Lobby'
  },
  {
    id: 'projector',
    label: 'Projector',
    labelKo: '프로젝터',
    Icon: Projector,
    iconColor: 'text-indigo-600',
    iconBg: 'bg-indigo-50 border-indigo-200/80',
    placeholder: 'Room 204'
  },
  {
    id: 'chair',
    label: 'Chair',
    labelKo: '의자',
    Icon: Armchair,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-50 border-amber-200/80',
    placeholder: '3F Reading Room'
  },
  {
    id: 'desk',
    label: 'Desk',
    labelKo: '책상',
    Icon: Table2,
    iconColor: 'text-orange-600',
    iconBg: 'bg-orange-50 border-orange-200/80',
    placeholder: 'Room 108'
  },
  {
    id: 'restroom',
    label: 'Restroom',
    labelKo: '화장실',
    Icon: Bath,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-50 border-teal-200/80',
    placeholder: '2F West Restroom'
  },
  {
    id: 'elevator',
    label: 'Elevator',
    labelKo: '엘리베이터',
    Icon: ArrowUpDown,
    iconColor: 'text-rose-600',
    iconBg: 'bg-rose-50 border-rose-200/80',
    placeholder: 'Main Elevator'
  }
];

const USER_ROLES = ['Student', 'Staff', 'Facility Admin'];

const STATUS_OPTIONS = ['Reported', 'In Progress', 'Fixed'];

const STATUS_STYLES = {
  Reported: {
    label: 'Reported',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500'
  },
  'In Progress': {
    label: 'In Progress',
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    dot: 'bg-blue-600'
  },
  Fixed: {
    label: 'Fixed',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-600'
  }
};

function normalizeStatus(status) {
  const raw = String(status || 'Reported').toLowerCase().trim().replace(/[\s_-]+/g, '');
  if (raw === 'inprogress') return 'In Progress';
  if (raw === 'fixed' || raw === 'resolved') return 'Fixed';
  return 'Reported';
}

// ============================================================================
// 3. ZERO-DEPENDENCY SUPABASE REST & GOTRUE AUTH CLIENT (NATIVE FETCH)
// ============================================================================

async function supabaseFetch(path, { method = 'GET', body, accessToken, extraHeaders } = {}) {
  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    ...extraHeaders
  };

  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      data?.error_description ||
      data?.msg ||
      data?.message ||
      data?.error ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

const supabaseApi = {
  signUp({ email, password, fullName, role }) {
    return supabaseFetch('/auth/v1/signup', {
      method: 'POST',
      body: {
        email,
        password,
        data: {
          full_name: fullName,
          role: role || 'Student'
        }
      }
    });
  },

  signIn({ email, password }) {
    return supabaseFetch('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: { email, password }
    });
  },

  refreshToken(refreshToken) {
    return supabaseFetch('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: refreshToken }
    });
  },

  async signOut(accessToken) {
    try {
      await supabaseFetch('/auth/v1/logout', { method: 'POST', accessToken });
    } catch {
      // Clear local session regardless of server logout response
    }
  },

  async fetchProfile(userId, accessToken) {
    const rows = await supabaseFetch(
      `/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      { accessToken }
    );
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  },

  upsertProfile(profile, accessToken) {
    return supabaseFetch('/rest/v1/profiles', {
      method: 'POST',
      accessToken,
      extraHeaders: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: {
        id: profile.id,
        full_name: profile.fullName,
        email: profile.email,
        role: profile.role || 'Student',
        updated_at: new Date().toISOString()
      }
    });
  },

  fetchReports(accessToken) {
    return supabaseFetch('/rest/v1/reports?select=*&order=created_at.desc', { accessToken });
  },

  fetchUpvotes(accessToken) {
    return supabaseFetch('/rest/v1/report_upvotes?select=report_id,user_id', { accessToken });
  },

  async insertReport(payload, accessToken) {
    const rows = await supabaseFetch('/rest/v1/reports', {
      method: 'POST',
      accessToken,
      extraHeaders: { Prefer: 'return=representation' },
      body: payload
    });
    return Array.isArray(rows) ? rows[0] : rows;
  },

  insertUpvote(reportId, userId, accessToken) {
    return supabaseFetch('/rest/v1/report_upvotes', {
      method: 'POST',
      accessToken,
      extraHeaders: { Prefer: 'resolution=ignore-duplicates,return=representation' },
      body: { report_id: reportId, user_id: userId }
    });
  },

  deleteUpvote(reportId, userId, accessToken) {
    return supabaseFetch(
      `/rest/v1/report_upvotes?report_id=eq.${encodeURIComponent(
        reportId
      )}&user_id=eq.${encodeURIComponent(userId)}`,
      { method: 'DELETE', accessToken }
    );
  },

  async updateReportStatus(reportId, status, accessToken) {
    const rows = await supabaseFetch(`/rest/v1/reports?id=eq.${encodeURIComponent(reportId)}`, {
      method: 'PATCH',
      accessToken,
      extraHeaders: { Prefer: 'return=representation' },
      body: { status }
    });
    return Array.isArray(rows) ? rows[0] : rows;
  }
};

function mapReportRow(row) {
  return {
    id: String(row.id),
    category: row.category || 'projector',
    buildingId: row.building_id || row.buildingId || 'IT-5',
    room: row.room || '',
    description: row.description || '',
    status: normalizeStatus(row.status),
    photoUrl: row.photo_url || row.photoUrl || null,
    userId: row.user_id || row.userId || null,
    reporterName: row.reporter_name || row.reporterName || 'KNU Member',
    createdAt: row.created_at || row.createdAt || new Date().toISOString()
  };
}

// ============================================================================
// 4. UTILITIES: GEOSPATIAL HAVERSINE, ROOM NORMALIZATION, PHOTO COMPRESSION
// ============================================================================

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDistance(meters) {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Normalizes room strings so "204", "Room 204", "204호", and "#204" match reliably.
 */
function normalizeRoom(input) {
  if (!input) return '';
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/\b(room|rm|no|num|hall|bldg|floor)\b/g, '')
    .replace(/(호실|호)/g, '')
    .replace(/[^a-z0-9가-힣]/g, '');
}

function isRoomMatch(inputRoom, existingRoom) {
  const a = normalizeRoom(inputRoom);
  const b = normalizeRoom(existingRoom);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 3 && (b.includes(a) || a.includes(b))) return true;
  return false;
}

function formatRelativeTime(iso) {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Compresses selected camera/gallery photos client-side on an HTML5 <canvas>
 * (max width 640px, JPEG quality 0.65 -> ~35-60KB) for rapid multi-device sync.
 */
function compressImageFile(file, maxWidth = 640, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        try {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Fallback seed reports used ONLY when Supabase env vars are not configured.
 */
function createFallbackSeedReports() {
  const now = Date.now();
  const hr = 60 * 60 * 1000;
  return [
    {
      id: 'knu-rep-1',
      category: 'projector',
      buildingId: 'IT-5',
      room: 'Room 204',
      description: 'Ceiling projector flickers intermittently and drops HDMI signal.',
      status: 'In Progress',
      photoUrl: null,
      userId: 'seed-user-1',
      reporterName: 'Jisoo Park',
      createdAt: new Date(now - 2 * hr).toISOString()
    },
    {
      id: 'knu-rep-2',
      category: 'water_dispenser',
      buildingId: 'GP',
      room: '1F Lobby',
      description: 'Hot water tap is not dispensing and the status light is blinking.',
      status: 'Reported',
      photoUrl: null,
      userId: 'seed-user-2',
      reporterName: 'Minho Kim',
      createdAt: new Date(now - 45 * 60 * 1000).toISOString()
    },
    {
      id: 'knu-rep-3',
      category: 'chair',
      buildingId: 'CL',
      room: '3F Reading Room',
      description: 'Loose backrest bolt on study desk chair near the north windows.',
      status: 'Reported',
      photoUrl: null,
      userId: 'seed-user-3',
      reporterName: 'Seoyeon Lee',
      createdAt: new Date(now - 5 * hr).toISOString()
    },
    {
      id: 'knu-rep-4',
      category: 'elevator',
      buildingId: 'IT-4',
      room: 'Main Elevator',
      description: '3rd floor call button was stuck and has been replaced.',
      status: 'Fixed',
      photoUrl: null,
      userId: 'seed-user-4',
      reporterName: 'Campus Facilities',
      createdAt: new Date(now - 22 * hr).toISOString()
    }
  ];
}

// ============================================================================
// 5. SUBCOMPONENTS: BADGES, CAMPUS MINI-MAP, LIGHTBOX, ACCOUNT & PROFILE MODAL
// ============================================================================

function StatusBadge({ status }) {
  const canonical = normalizeStatus(status);
  const style = STATUS_STYLES[canonical] || STATUS_STYLES.Reported;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${style.bg} ${style.text} ${style.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

function RoleBadge({ role }) {
  const styles =
    role === 'Facility Admin'
      ? 'bg-rose-50 text-[#C8102E] border-rose-200'
      : role === 'Staff'
      ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
      : 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${styles}`}
    >
      {role || 'Student'}
    </span>
  );
}

/**
 * Compact interactive SVG mini-map of the 10 KNU Daegu campus buildings.
 */
function CampusMiniMap({
  userCoords,
  locationFocusTick,
  selectedBuildingId,
  nearestIds,
  onSelectBuilding
}) {
  // Full KNU Daegu campus bounds
  const MIN_LAT = 35.8842;
  const MAX_LAT = 35.8948;
  const MIN_LNG = 128.6050;
  const MAX_LNG = 128.6168;

  // Viewport size kept identical to preserve the original comfortable zoom scale
  const VIEW_WIDTH = 360;
  const VIEW_HEIGHT = 156;

  // World canvas scaled proportionally to preserve exact 1:1 pixel scale
  const WORLD_WIDTH = 590;
  const WORLD_HEIGHT = 243;

  const project = useCallback((lat, lng) => {
    const xRatio = (lng - MIN_LNG) / (MAX_LNG - MIN_LNG);
    const yRatio = 1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT);
    return {
      x: Math.max(24, Math.min(WORLD_WIDTH - 24, xRatio * WORLD_WIDTH)),
      y: Math.max(20, Math.min(WORLD_HEIGHT - 22, yRatio * WORLD_HEIGHT))
    };
  }, []);

  const clampCamera = useCallback((cx, cy) => {
    return {
      x: Math.max(0, Math.min(WORLD_WIDTH - VIEW_WIDTH, cx)),
      y: Math.max(0, Math.min(WORLD_HEIGHT - VIEW_HEIGHT, cy))
    };
  }, []);

  // Default camera centered on the central campus core
  const [camera, setCamera] = useState(() => {
    const center = project(35.8895, 128.6112);
    return clampCamera(center.x - VIEW_WIDTH / 2, center.y - VIEW_HEIGHT / 2);
  });

  // Center on user GPS coordinates whenever "Use Current Location" is triggered
  useEffect(() => {
    if (!userCoords) return;
    const pt = project(userCoords.lat, userCoords.lng);
    setCamera(clampCamera(pt.x - VIEW_WIDTH / 2, pt.y - VIEW_HEIGHT / 2));
  }, [userCoords, locationFocusTick, project, clampCamera]);

  // Center on selected building when chosen from the dropdown
  useEffect(() => {
    if (!selectedBuildingId) return;
    const b = KNU_BUILDINGS.find((item) => item.id === selectedBuildingId);
    if (!b) return;
    const pt = project(b.lat, b.lng);
    setCamera(clampCamera(pt.x - VIEW_WIDTH / 2, pt.y - VIEW_HEIGHT / 2));
  }, [selectedBuildingId, project, clampCamera]);

  // Touch & mouse drag panning across the full campus
  const svgRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    camX: 0,
    camY: 0
  });

  const handlePointerDown = (e) => {
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camX: camera.x,
      camY: camera.y
    };
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active || !svgRef.current) return;
    const dxPx = e.clientX - dragStateRef.current.startX;
    const dyPx = e.clientY - dragStateRef.current.startY;
    if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
      dragStateRef.current.moved = true;
    }
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = VIEW_WIDTH / (rect.width || VIEW_WIDTH);
    const scaleY = VIEW_HEIGHT / (rect.height || VIEW_HEIGHT);
    setCamera(
      clampCamera(
        dragStateRef.current.camX - dxPx * scaleX,
        dragStateRef.current.camY - dyPx * scaleY
      )
    );
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const userPt = userCoords ? project(userCoords.lat, userCoords.lng) : null;
  const selectedBldg = KNU_BUILDINGS.find((b) => b.id === selectedBuildingId) || null;

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <div className="absolute top-2 left-2 z-10 bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded-md border border-slate-200/80 shadow-xs text-[10px] font-semibold text-slate-700 flex items-center gap-1 pointer-events-none">
        <MapPin className="w-3 h-3 text-[#C8102E]" />
        {selectedBldg ? `${selectedBldg.nameEn} (${selectedBldg.nameKo})` : 'KNU Daegu Campus'}
      </div>

      <svg
        ref={svgRef}
        viewBox={`${camera.x} ${camera.y} ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-[148px] block select-none touch-none cursor-grab active:cursor-grabbing"
        role="img"
        aria-label="KNU Daegu Full Campus Building Map"
      >
        <rect width={WORLD_WIDTH} height={WORLD_HEIGHT} fill="#F1F5F9" />

        {/* Campus green zones & Ilcheongdam pond */}
        <ellipse cx="315" cy="128" rx="115" ry="52" fill="#E2F2E5" />
        <ellipse cx="145" cy="175" rx="78" ry="42" fill="#E6F4E8" />
        <ellipse cx="475" cy="135" rx="72" ry="48" fill="#E6F4E8" />
        <ellipse cx="352" cy="132" rx="16" ry="9" fill="#BAE6FD" stroke="#7DD3FC" strokeWidth="1" />

        {/* Campus main road network */}
        <path
          d="M20 55 Q280 42 570 68"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M45 215 Q210 165 315 130 T550 185"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M295 25 L310 225"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M170 40 L185 215"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Campus gates */}
        {[
          { label: 'North Gate', lat: 35.8933, lng: 128.6113 },
          { label: 'Main Gate', lat: 35.8851, lng: 128.6147 },
          { label: 'West Gate', lat: 35.8888, lng: 128.6056 }
        ].map((g) => {
          const gp = project(g.lat, g.lng);
          return (
            <text
              key={g.label}
              x={gp.x}
              y={gp.y}
              textAnchor="middle"
              fill="#64748B"
              fontSize="7"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              {g.label}
            </text>
          );
        })}

        {/* All KNU buildings with labels */}
        {KNU_BUILDINGS.map((b) => {
          const pt = project(b.lat, b.lng);
          const isSelected = b.id === selectedBuildingId;
          const isNear = nearestIds.includes(b.id);
          return (
            <g
              key={b.id}
              onClick={() => {
                if (!dragStateRef.current.moved) {
                  onSelectBuilding(b.id);
                }
              }}
              className="cursor-pointer"
            >
              <title>{`${b.nameEn} (${b.nameKo})`}</title>
              {isSelected && (
                <circle cx={pt.x} cy={pt.y} r="13" fill="#C8102E" opacity="0.16" />
              )}
              <rect
                x={pt.x - 11}
                y={pt.y - 6}
                width="22"
                height="12"
                rx="3.5"
                fill={isSelected ? '#C8102E' : isNear ? '#0F766E' : '#CBD5E1'}
                stroke={isSelected ? '#881337' : isNear ? '#115E59' : '#94A3B8'}
                strokeWidth={isSelected ? '1.6' : '1'}
              />
              <text
                x={pt.x}
                y={pt.y + 13.5}
                textAnchor="middle"
                fill={isSelected ? '#991B1B' : isNear ? '#0F766E' : '#475569'}
                fontSize={isSelected ? '8.5' : '7.5'}
                fontWeight={isSelected || isNear ? '700' : '600'}
                fontFamily="sans-serif"
                paintOrder="stroke"
                stroke="#FFFFFF"
                strokeWidth="2.4"
              >
                {b.code}
              </text>
            </g>
          );
        })}

        {/* Live GPS User Marker */}
        {userPt && (
          <g>
            <circle cx={userPt.x} cy={userPt.y} r="11" fill="#2563EB" opacity="0.2">
              <animate attributeName="r" values="7;13;7" dur="2.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.3;0.06;0.3" dur="2.2s" repeatCount="indefinite" />
            </circle>
            <circle
              cx={userPt.x}
              cy={userPt.y}
              r="4.5"
              fill="#2563EB"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      <div className="px-2.5 py-1.5 bg-white border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500">
        <div className="flex items-center gap-3">
          {userPt && (
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> You
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-xs bg-[#C8102E] inline-block" /> Selected
          </span>
          {nearestIds.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-xs bg-teal-700 inline-block" /> Nearby
            </span>
          )}
        </div>
        <span>Drag to pan · Tap pin</span>
      </div>
    </div>
  );
}

function PhotoLightbox({ data, onClose }) {
  if (!data?.photo) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate">{data.title}</h3>
            {data.subtitle && (
              <p className="text-xs text-slate-500 truncate">{data.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors"
            aria-label="Close photo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="bg-slate-900 p-2 flex items-center justify-center">
          <img
            src={data.photo}
            alt={data.title}
            className="w-full max-h-[70vh] object-contain rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Clean Account Modal (Sign In / Create Account) and Profile Sheet (when signed in).
 */
function AccountModal({
  isOpen,
  onClose,
  currentUser,
  userStats,
  promptMessage,
  onSignIn,
  onRegister,
  onSignOut
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'register'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setInfoMsg('');
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter your email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await onSignIn({ email: cleanEmail, password });
        setPassword('');
        onClose();
      } else {
        const result = await onRegister({
          email: cleanEmail,
          password,
          fullName: fullName.trim(),
          role
        });
        setPassword('');
        if (result?.requiresVerification) {
          setInfoMsg(
            'Account created. Please check your inbox to verify your email address, then sign in.'
          );
        } else {
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to complete authentication. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-[#C8102E]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {currentUser ? 'Your Profile' : 'KNU FixIt Account'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Kyungpook National University
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {promptMessage && !currentUser && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-medium text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{promptMessage}</span>
            </div>
          )}

          {currentUser ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-4 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[#C8102E] text-white font-bold text-base flex items-center justify-center shadow-sm shrink-0">
                    {getInitials(currentUser.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {currentUser.fullName}
                      </span>
                      <RoleBadge role={currentUser.role} />
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {currentUser.email}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 text-center">
                    <div className="text-lg font-extrabold text-slate-900">
                      {userStats.submitted}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      Reports Submitted
                    </div>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 text-center">
                    <div className="text-lg font-extrabold text-[#C8102E]">
                      {userStats.confirmed}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      Issues Confirmed
                    </div>
                  </div>
                </div>

                {currentUser.role === 'Facility Admin' && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-[#991B1B] font-medium flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Facility Admin status controls are enabled on all campus reports.
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                  onClose();
                }}
                className="w-full min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-all ${
                    mode === 'signin'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-all ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {mode === 'register' && (
                  <>
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="text-xs font-semibold text-slate-700 block mb-1.5"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-fullname"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 text-sm outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-role"
                        className="text-xs font-semibold text-slate-700 block mb-1.5"
                      >
                        Campus Role
                      </label>
                      <div className="relative">
                        <select
                          id="auth-role"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="w-full min-h-[46px] appearance-none px-3.5 pr-9 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 text-sm font-medium text-slate-800 outline-none transition-all"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="text-xs font-semibold text-slate-700 block mb-1.5"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@knu.ac.kr"
                      className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-semibold text-slate-700 block mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-password"
                      type="password"
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {errorMsg}
                  </div>
                )}

                {infoMsg && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                    {infoMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A50D26] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-red-700/15 flex items-center justify-center gap-2 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  {submitting
                    ? 'Please wait...'
                    : mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. MAIN PRODUCTION APPLICATION COMPONENT (DEFAULT EXPORT: KnuFixItApp)
// ============================================================================

export default function KnuFixItApp() {
  const variant = useMemo(() => getAppVariant(), []);
  const isEnhanced = variant !== 'v1';

  // --- Navigation State ---
  const [activeTab, setActiveTab] = useState('report'); // 'report' | 'all' | 'mine'
  const [reportStep, setReportStep] = useState(1); // 1 | 2 | 3 (3 = submitted confirmation)

  // --- Authentication State ---
  const [cloudSession, setCloudSession] = useState(() => {
    if (!IS_CLOUD_ENABLED) return null;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLOUD_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [fallbackUsers, setFallbackUsers] = useState(() => {
    if (IS_CLOUD_ENABLED) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FALLBACK_USERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [fallbackUser, setFallbackUser] = useState(() => {
    if (IS_CLOUD_ENABLED) return null;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FALLBACK_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const currentUser = IS_CLOUD_ENABLED ? cloudSession?.user || null : fallbackUser;
  const accessToken = IS_CLOUD_ENABLED ? cloudSession?.accessToken || null : null;

  // --- Shared Reports & Upvotes State ---
  const [reports, setReports] = useState(() => {
    if (IS_CLOUD_ENABLED) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FALLBACK_REPORTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return createFallbackSeedReports();
  });

  const [upvotes, setUpvotes] = useState(() => {
    if (IS_CLOUD_ENABLED) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FALLBACK_UPVOTES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [initialLoaded, setInitialLoaded] = useState(!IS_CLOUD_ENABLED);

  // --- Account Modal State ---
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState('');
  const [pendingTabAfterAuth, setPendingTabAfterAuth] = useState(null);

  // --- Reporting Wizard State (Preserved Across Sign-In) ---
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [formError, setFormError] = useState('');
  const [lastSubmittedSummary, setLastSubmittedSummary] = useState(null);

  // --- Real GPS State (Default v2 Mode) ---
  const [userCoords, setUserCoords] = useState(null);
  const [locationFocusTick, setLocationFocusTick] = useState(0);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsNotice, setGpsNotice] = useState('');
  const manualBuildingSelectRef = useRef(null);
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  // --- All Reports & My Reports Filters ---
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [myReportsFilter, setMyReportsFilter] = useState('all'); // 'all' | 'submitted' | 'confirmed'
  const [lightboxData, setLightboxData] = useState(null);
  const [busyReportIds, setBusyReportIds] = useState({});

  // --- Toast Notification ---
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // --- Persist Auth & Fallback Data ---
  useEffect(() => {
    if (!IS_CLOUD_ENABLED) return;
    try {
      if (cloudSession) {
        localStorage.setItem(STORAGE_KEYS.CLOUD_SESSION, JSON.stringify(cloudSession));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CLOUD_SESSION);
      }
    } catch {
      // Ignore
    }
  }, [cloudSession]);

  useEffect(() => {
    if (IS_CLOUD_ENABLED) return;
    try {
      localStorage.setItem(STORAGE_KEYS.FALLBACK_USERS, JSON.stringify(fallbackUsers));
    } catch {
      // Ignore
    }
  }, [fallbackUsers]);

  useEffect(() => {
    if (IS_CLOUD_ENABLED) return;
    try {
      if (fallbackUser) {
        localStorage.setItem(STORAGE_KEYS.FALLBACK_SESSION, JSON.stringify(fallbackUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.FALLBACK_SESSION);
      }
    } catch {
      // Ignore
    }
  }, [fallbackUser]);

  useEffect(() => {
    if (IS_CLOUD_ENABLED) return;
    try {
      localStorage.setItem(STORAGE_KEYS.FALLBACK_REPORTS, JSON.stringify(reports));
    } catch {
      // Ignore
    }
  }, [reports]);

  useEffect(() => {
    if (IS_CLOUD_ENABLED) return;
    try {
      localStorage.setItem(STORAGE_KEYS.FALLBACK_UPVOTES, JSON.stringify(upvotes));
    } catch {
      // Ignore
    }
  }, [upvotes]);

  // --- Refresh Expired Cloud Access Token Automatically ---
  const refreshCloudSessionIfNeeded = useCallback(async () => {
    if (!IS_CLOUD_ENABLED || !cloudSession?.refreshToken) return null;
    try {
      const refreshed = await supabaseApi.refreshToken(cloudSession.refreshToken);
      if (refreshed?.access_token) {
        const nextSession = {
          ...cloudSession,
          accessToken: refreshed.access_token,
          refreshToken: refreshed.refresh_token || cloudSession.refreshToken
        };
        setCloudSession(nextSession);
        return nextSession.accessToken;
      }
    } catch {
      setCloudSession(null);
    }
    return null;
  }, [cloudSession]);

  // --- Shared Database Synchronization Engine ---
  const syncDatabase = useCallback(
    async ({ silent = false } = {}) => {
      if (!IS_CLOUD_ENABLED) {
        try {
          const savedR = localStorage.getItem(STORAGE_KEYS.FALLBACK_REPORTS);
          const savedU = localStorage.getItem(STORAGE_KEYS.FALLBACK_UPVOTES);
          if (savedR) {
            const parsedR = JSON.parse(savedR);
            if (Array.isArray(parsedR)) setReports(parsedR);
          }
          if (savedU) {
            const parsedU = JSON.parse(savedU);
            if (Array.isArray(parsedU)) setUpvotes(parsedU);
          }
        } catch {
          // Ignore
        }
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) return;

      if (!silent) setIsSyncing(true);
      try {
        const [rawReports, rawUpvotes] = await Promise.all([
          supabaseApi.fetchReports(accessToken),
          supabaseApi.fetchUpvotes(accessToken)
        ]);
        setReports(Array.isArray(rawReports) ? rawReports.map(mapReportRow) : []);
        setUpvotes(
          Array.isArray(rawUpvotes)
            ? rawUpvotes.map((u) => ({
                reportId: String(u.report_id),
                userId: String(u.user_id)
              }))
            : []
        );
      } catch (err) {
        if (err?.status === 401) {
          const newToken = await refreshCloudSessionIfNeeded();
          if (newToken) {
            try {
              const [rawReports, rawUpvotes] = await Promise.all([
                supabaseApi.fetchReports(newToken),
                supabaseApi.fetchUpvotes(newToken)
              ]);
              setReports(Array.isArray(rawReports) ? rawReports.map(mapReportRow) : []);
              setUpvotes(
                Array.isArray(rawUpvotes)
                  ? rawUpvotes.map((u) => ({
                      reportId: String(u.report_id),
                      userId: String(u.user_id)
                    }))
                  : []
              );
            } catch {
              // Silent retry failure
            }
          }
        }
      } finally {
        setInitialLoaded(true);
        if (!silent) setIsSyncing(false);
      }
    },
    [accessToken, refreshCloudSessionIfNeeded]
  );

  // Automatic 5-second cloud polling + visibilitychange & online triggers
  useEffect(() => {
    syncDatabase({ silent: false });

    const intervalId = setInterval(() => {
      if (
        IS_CLOUD_ENABLED &&
        typeof document !== 'undefined' &&
        document.visibilityState === 'visible' &&
        typeof navigator !== 'undefined' &&
        navigator.onLine
      ) {
        syncDatabase({ silent: true });
      }
    }, 5000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        syncDatabase({ silent: true });
      }
    };
    const handleOnline = () => syncDatabase({ silent: false });
    const handleStorage = (e) => {
      if (
        !IS_CLOUD_ENABLED &&
        (e.key === STORAGE_KEYS.FALLBACK_REPORTS || e.key === STORAGE_KEYS.FALLBACK_UPVOTES)
      ) {
        syncDatabase({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);
    window.addEventListener('storage', handleStorage);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('storage', handleStorage);
    };
  }, [syncDatabase]);

  // --- Lookup & Derived Lists ---
  const alphabeticalBuildings = useMemo(
    () => [...KNU_BUILDINGS].sort((a, b) => a.nameEn.localeCompare(b.nameEn)),
    []
  );

  const getBuilding = useCallback(
    (id) => KNU_BUILDINGS.find((b) => b.id === id) || KNU_BUILDINGS[0],
    []
  );

  const getCategory = useCallback(
    (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0],
    []
  );

  /**
   * Nearest KNU buildings ranked by Haversine distance when userCoords are available.
   */
  const nearestBuildings = useMemo(() => {
    if (!userCoords) return [];
    return KNU_BUILDINGS.map((b) => ({
      ...b,
      distanceMeters: haversineMeters(userCoords.lat, userCoords.lng, b.lat, b.lng)
    }))
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 3);
  }, [userCoords]);

  /**
   * Enriches reports with live confirmation counts and per-user flags.
   * Confirmation count = 1 (original reporter) + unique additional user upvotes.
   */
  const enrichedReports = useMemo(() => {
    const votersByReport = new Map();
    for (const uv of upvotes) {
      if (!votersByReport.has(uv.reportId)) votersByReport.set(uv.reportId, new Set());
      votersByReport.get(uv.reportId).add(uv.userId);
    }

    return reports.map((rep) => {
      const voterSet = votersByReport.get(rep.id) || new Set();
      const submittedByMe = Boolean(currentUser && rep.userId === currentUser.id);
      const upvotedByMe = Boolean(currentUser && voterSet.has(currentUser.id));
      let additionalVoters = 0;
      voterSet.forEach((uid) => {
        if (uid !== rep.userId) additionalVoters += 1;
      });
      return {
        ...rep,
        confirmations: 1 + additionalVoters,
        submittedByMe,
        upvotedByMe,
        confirmedByMe: submittedByMe || upvotedByMe
      };
    });
  }, [reports, upvotes, currentUser]);

  const userStats = useMemo(() => {
    if (!currentUser) return { submitted: 0, confirmed: 0 };
    return {
      submitted: enrichedReports.filter((r) => r.submittedByMe).length,
      confirmed: enrichedReports.filter((r) => r.upvotedByMe && !r.submittedByMe).length
    };
  }, [enrichedReports, currentUser]);

  /**
   * Real-time duplicate detection (default v2 mode only).
   * Matches active ("Reported" or "In Progress") reports by building + category + normalized room.
   */
  const detectedDuplicate = useMemo(() => {
    if (!isEnhanced || !selectedCategory || !selectedBuildingId || !roomInput.trim()) {
      return null;
    }
    return (
      enrichedReports.find(
        (r) =>
          r.category === selectedCategory &&
          r.buildingId === selectedBuildingId &&
          (r.status === 'Reported' || r.status === 'In Progress') &&
          isRoomMatch(roomInput, r.room)
      ) || null
    );
  }, [isEnhanced, selectedCategory, selectedBuildingId, roomInput, enrichedReports]);

  // --- Filtered Feeds ---
  const filteredAllReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedReports.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (q) {
        const b = getBuilding(r.buildingId);
        const c = getCategory(r.category);
        const hay = `${b.nameEn} ${b.nameKo} ${b.code} ${r.room} ${c.label} ${c.labelKo} ${r.description} ${r.reporterName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedReports, statusFilter, searchQuery, getBuilding, getCategory]);

  const filteredMyReports = useMemo(() => {
    if (!currentUser) return [];
    return enrichedReports.filter((r) => {
      if (myReportsFilter === 'submitted') return r.submittedByMe;
      if (myReportsFilter === 'confirmed') return r.upvotedByMe && !r.submittedByMe;
      return r.submittedByMe || r.upvotedByMe;
    });
  }, [enrichedReports, currentUser, myReportsFilter]);

  // ============================================================================
  // 7. AUTHENTICATION HANDLERS
  // ============================================================================

  const openAuthPrompt = (message, tabAfter = null) => {
    setAuthPromptMessage(message);
    setPendingTabAfterAuth(tabAfter);
    setAccountModalOpen(true);
  };

  const handleSignIn = async ({ email, password }) => {
    if (IS_CLOUD_ENABLED) {
      const data = await supabaseApi.signIn({ email, password });
      const userObj = data.user;
      const token = data.access_token;
      let profile = null;
      try {
        profile = await supabaseApi.fetchProfile(userObj.id, token);
      } catch {
        // Fallback to auth metadata
      }
      const hydratedUser = {
        id: userObj.id,
        email: userObj.email,
        fullName:
          profile?.full_name ||
          userObj.user_metadata?.full_name ||
          userObj.email.split('@')[0],
        role: profile?.role || userObj.user_metadata?.role || 'Student'
      };
      if (!profile) {
        try {
          await supabaseApi.upsertProfile(hydratedUser, token);
        } catch {
          // Non-fatal if profiles table is not yet populated
        }
      }
      setCloudSession({
        accessToken: token,
        refreshToken: data.refresh_token,
        user: hydratedUser
      });
      setAuthPromptMessage('');
      if (pendingTabAfterAuth) {
        setActiveTab(pendingTabAfterAuth);
        setPendingTabAfterAuth(null);
      }
      showToast(`Signed in as ${hydratedUser.fullName}`);
      return;
    }

    // Silent local fallback authentication
    const existing = fallbackUsers.find((u) => u.email.toLowerCase() === email);
    if (!existing || existing.password !== password) {
      throw new Error('Invalid email or password.');
    }
    setFallbackUser({
      id: existing.id,
      email: existing.email,
      fullName: existing.fullName,
      role: existing.role
    });
    setAuthPromptMessage('');
    if (pendingTabAfterAuth) {
      setActiveTab(pendingTabAfterAuth);
      setPendingTabAfterAuth(null);
    }
    showToast(`Signed in as ${existing.fullName}`);
  };

  const handleRegister = async ({ email, password, fullName, role }) => {
    if (IS_CLOUD_ENABLED) {
      const data = await supabaseApi.signUp({ email, password, fullName, role });
      const supaUser = data.user || data;
      const token = data.access_token;

      if (!token) {
        return { requiresVerification: true };
      }

      const hydratedUser = {
        id: supaUser.id,
        email: supaUser.email || email,
        fullName,
        role
      };
      try {
        await supabaseApi.upsertProfile(hydratedUser, token);
      } catch {
        // Non-fatal
      }
      setCloudSession({
        accessToken: token,
        refreshToken: data.refresh_token,
        user: hydratedUser
      });
      setAuthPromptMessage('');
      if (pendingTabAfterAuth) {
        setActiveTab(pendingTabAfterAuth);
        setPendingTabAfterAuth(null);
      }
      showToast(`Welcome, ${fullName}`);
      return { requiresVerification: false };
    }

    // Silent local fallback registration
    if (fallbackUsers.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const created = {
      id: `user-${Date.now()}`,
      email,
      password,
      fullName,
      role
    };
    setFallbackUsers((prev) => [...prev, created]);
    setFallbackUser({
      id: created.id,
      email: created.email,
      fullName: created.fullName,
      role: created.role
    });
    setAuthPromptMessage('');
    if (pendingTabAfterAuth) {
      setActiveTab(pendingTabAfterAuth);
      setPendingTabAfterAuth(null);
    }
    showToast(`Welcome, ${fullName}`);
    return { requiresVerification: false };
  };

  const handleSignOut = async () => {
    if (IS_CLOUD_ENABLED && accessToken) {
      await supabaseApi.signOut(accessToken);
      setCloudSession(null);
    } else {
      setFallbackUser(null);
    }
    if (activeTab === 'mine') setActiveTab('all');
    showToast('Signed out', 'neutral');
  };

  // ============================================================================
  // 8. REPORTING, GPS, PHOTO COMPRESSION, UPVOTING & ADMIN STATUS HANDLERS
  // ============================================================================

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setFormError('');
    setReportStep(2);
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsNotice('Location unavailable — select your building below.');
      manualBuildingSelectRef.current?.focus();
      return;
    }

    setGpsLoading(true);
    setGpsNotice('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserCoords(coords);
        setLocationFocusTick((n) => n + 1); 
        setGpsLoading(false);

        const ranked = KNU_BUILDINGS.map((b) => ({
          ...b,
          distanceMeters: haversineMeters(coords.lat, coords.lng, b.lat, b.lng)
        })).sort((a, b) => a.distanceMeters - b.distanceMeters);

        const closest = ranked[0];
        if (closest && closest.distanceMeters <= 500) {
          setSelectedBuildingId(closest.id);
          setFormError('');
          showToast(`Selected nearest building: ${closest.nameEn}`);
        } else if (closest) {
          setGpsNotice(
            `Nearest KNU building is ${closest.nameEn} (${formatDistance(
              closest.distanceMeters
            )} away). Tap a building below to select.`
          );
        }
      },
      () => {
        setGpsLoading(false);
        setGpsNotice('Location unavailable — select your building below.');
        manualBuildingSelectRef.current?.focus();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompressingPhoto(true);
    setFormError('');
    try {
      const compressedDataUrl = await compressImageFile(file, 640, 0.65);
      setPhotoPreview(compressedDataUrl);
    } catch {
      setFormError('Could not process that image. Please try another photo.');
    } finally {
      setCompressingPhoto(false);
    }
  };

  const resetReportWizard = () => {
    setSelectedCategory(null);
    setSelectedBuildingId('');
    setRoomInput('');
    setDescription('');
    setPhotoPreview(null);
    setFormError('');
    setGpsNotice('');
    setLastSubmittedSummary(null);
    setReportStep(1);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedCategory) {
      setFormError('Please choose an issue category.');
      return;
    }
    if (!selectedBuildingId) {
      setFormError('Please select a campus building.');
      return;
    }
    if (!roomInput.trim()) {
      setFormError('Please enter a room number or specific location.');
      return;
    }

    if (!currentUser) {
      openAuthPrompt(
        'Sign in or create an account to submit your report. Your form details will be kept.'
      );
      return;
    }

    const formattedRoom = /^\d+[A-Za-z]?$/.test(roomInput.trim())
      ? `Room ${roomInput.trim()}`
      : roomInput.trim();
    const cat = getCategory(selectedCategory);
    const bldg = getBuilding(selectedBuildingId);
    const cleanDescription = description.trim();

    setSubmittingReport(true);
    try {
      if (IS_CLOUD_ENABLED) {
        let token = accessToken;
        const payload = {
          category: selectedCategory,
          building_id: selectedBuildingId,
          room: formattedRoom,
          description: cleanDescription,
          status: 'Reported',
          photo_url: photoPreview || null,
          user_id: currentUser.id,
          reporter_name: currentUser.fullName
        };

        try {
          await supabaseApi.insertReport(payload, token);
        } catch (err) {
          if (err?.status === 401) {
            token = await refreshCloudSessionIfNeeded();
            if (!token) throw new Error('Your session expired. Please sign in again.');
            await supabaseApi.insertReport(payload, token);
          } else {
            throw err;
          }
        }
        await syncDatabase({ silent: true });
      } else {
        const newReport = {
          id: `knu-rep-${Date.now()}`,
          category: selectedCategory,
          buildingId: selectedBuildingId,
          room: formattedRoom,
          description: cleanDescription,
          status: 'Reported',
          photoUrl: photoPreview || null,
          userId: currentUser.id,
          reporterName: currentUser.fullName,
          createdAt: new Date().toISOString()
        };
        setReports((prev) => [newReport, ...prev]);
      }

      setLastSubmittedSummary({
        buildingName: `${bldg.nameEn} (${bldg.nameKo})`,
        room: formattedRoom,
        categoryLabel: cat.label
      });
      setSelectedCategory(null);
      setSelectedBuildingId('');
      setRoomInput('');
      setDescription('');
      setPhotoPreview(null);
      setReportStep(3);
      showToast('Report submitted successfully');
    } catch (err) {
      setFormError(err?.message || 'Unable to submit report. Please try again.');
    } finally {
      setSubmittingReport(false);
    }
  };

  /**
   * Confirms (+1) an existing issue from either the Step 2 duplicate warning or All Reports feed.
   */
  const handleConfirmIssue = async (report, { redirectToFeed = false, allowToggle = false } = {}) => {
    if (!currentUser) {
      openAuthPrompt('Sign in or create an account to confirm this issue.');
      return;
    }
    if (report.submittedByMe) {
      if (redirectToFeed) {
        resetReportWizard();
        setActiveTab('all');
      }
      return;
    }

    const alreadyUpvoted = report.upvotedByMe;
    if (alreadyUpvoted && !allowToggle) {
      if (redirectToFeed) {
        resetReportWizard();
        setActiveTab('all');
      }
      return;
    }

    setBusyReportIds((prev) => ({ ...prev, [report.id]: true }));
    try {
      if (IS_CLOUD_ENABLED) {
        let token = accessToken;
        const performMutation = async (tok) => {
          if (alreadyUpvoted) {
            await supabaseApi.deleteUpvote(report.id, currentUser.id, tok);
          } else {
            await supabaseApi.insertUpvote(report.id, currentUser.id, tok);
          }
        };

        try {
          await performMutation(token);
        } catch (err) {
          if (err?.status === 401) {
            token = await refreshCloudSessionIfNeeded();
            if (!token) throw new Error('Your session expired. Please sign in again.');
            await performMutation(token);
          } else if (err?.status !== 409) {
            throw err;
          }
        }
        await syncDatabase({ silent: true });
      } else {
        if (alreadyUpvoted) {
          setUpvotes((prev) =>
            prev.filter((u) => !(u.reportId === report.id && u.userId === currentUser.id))
          );
        } else {
          setUpvotes((prev) => {
            const exists = prev.some(
              (u) => u.reportId === report.id && u.userId === currentUser.id
            );
            return exists ? prev : [...prev, { reportId: report.id, userId: currentUser.id }];
          });
        }
      }

      if (alreadyUpvoted) {
        showToast('Confirmation removed', 'neutral');
      } else {
        showToast('Issue confirmed (+1)');
        if (redirectToFeed) {
          resetReportWizard();
          setActiveTab('all');
        }
      }
    } catch (err) {
      showToast(err?.message || 'Unable to update confirmation.', 'error');
    } finally {
      setBusyReportIds((prev) => ({ ...prev, [report.id]: false }));
    }
  };

  /**
   * Facility Admin inline status update handler.
   */
  const handleAdminStatusUpdate = async (report, nextStatus) => {
    if (!currentUser || currentUser.role !== 'Facility Admin') return;
    if (report.status === nextStatus) return;

    const previousReports = reports;
    setReports((curr) =>
      curr.map((r) => (r.id === report.id ? { ...r, status: nextStatus } : r))
    );

    try {
      if (IS_CLOUD_ENABLED) {
        let token = accessToken;
        try {
          await supabaseApi.updateReportStatus(report.id, nextStatus, token);
        } catch (err) {
          if (err?.status === 401) {
            token = await refreshCloudSessionIfNeeded();
            if (!token) throw new Error('Your session expired. Please sign in again.');
            await supabaseApi.updateReportStatus(report.id, nextStatus, token);
          } else {
            throw err;
          }
        }
        await syncDatabase({ silent: true });
      }
      showToast(`Status updated to ${nextStatus}`);
    } catch (err) {
      setReports(previousReports);
      showToast(err?.message || 'Could not update status.', 'error');
    }
  };

  const handleTabSwitch = (nextTab) => {
    if (nextTab === 'mine' && !currentUser) {
      openAuthPrompt('Sign in to view your submitted and confirmed reports.', 'mine');
      return;
    }
    setActiveTab(nextTab);
  };

  // ============================================================================
  // 9. REPORT CARD RENDERER (SHARED ACROSS ALL REPORTS & MY REPORTS)
  // ============================================================================

  const renderReportCard = (rep) => {
    const bldg = getBuilding(rep.buildingId);
    const cat = getCategory(rep.category);
    const CatIcon = cat.Icon;
    const isActive = rep.status === 'Reported' || rep.status === 'In Progress';
    const isBusy = Boolean(busyReportIds[rep.id]);

    return (
      <article
        key={rep.id}
        className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3"
      >
        {/* Top Row: Category Icon, Location & Status */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${cat.iconBg}`}
            >
              <CatIcon className={`w-5 h-5 ${cat.iconColor}`} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {bldg.nameEn} · {rep.room}
                </h3>
                {rep.submittedByMe ? (
                  <span className="px-1.5 py-0.5 rounded-md bg-rose-50 text-[#C8102E] text-[10px] font-semibold border border-rose-200">
                    Submitted
                  </span>
                ) : rep.upvotedByMe ? (
                  <span className="px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-semibold border border-blue-200">
                    Confirmed
                  </span>
                ) : null}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 flex-wrap">
                <span className="font-medium text-slate-700">{cat.label}</span>
                <span>·</span>
                <span>{bldg.nameKo}</span>
              </p>
            </div>
          </div>
          <StatusBadge status={rep.status} />
        </div>

        {/* Body: Optional Photo Thumbnail + Description */}
        {(rep.photoUrl || rep.description) && (
          <div className="flex items-start gap-3">
            {rep.photoUrl && (
              <button
                type="button"
                onClick={() =>
                  setLightboxData({
                    photo: rep.photoUrl,
                    title: `${bldg.nameEn} · ${rep.room}`,
                    subtitle: `${cat.label} · Reported by ${rep.reporterName}`
                  })
                }
                className="relative group w-20 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100"
                aria-label="View attached photo"
              >
                <img
                  src={rep.photoUrl}
                  alt={`${cat.label} at ${bldg.nameEn}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 flex items-center justify-center transition-colors">
                  <Maximize2 className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            )}
            {rep.description ? (
              <p className="text-xs text-slate-600 leading-relaxed flex-1">
                {rep.description}
              </p>
            ) : (
              <p className="text-xs text-slate-400 italic flex-1">
                Photo attached without additional notes.
              </p>
            )}
          </div>
        )}

        {/* Facility Admin Inline Status Controls */}
        {currentUser?.role === 'Facility Admin' && (
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8102E]" />
              Status
            </span>
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {STATUS_OPTIONS.map((st) => {
                const active = rep.status === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleAdminStatusUpdate(rep, st)}
                    className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer: Reporter, Timestamp & "+1 Confirm" Button */}
        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-medium text-slate-700 truncate">{rep.reporterName}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatRelativeTime(rep.createdAt)}
            </span>
          </div>

          {isEnhanced && isActive && (
            <button
              type="button"
              disabled={isBusy || rep.submittedByMe}
              onClick={() =>
                handleConfirmIssue(rep, { redirectToFeed: false, allowToggle: true })
              }
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shrink-0 ${
                rep.confirmedByMe
                  ? 'bg-rose-50 border-[#C8102E] text-[#C8102E]'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              } ${rep.submittedByMe ? 'opacity-80 cursor-default' : 'active:scale-95'}`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{rep.confirmedByMe ? 'Confirmed' : '+1 Confirm'}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white text-[11px] font-bold">
                {rep.confirmations}
              </span>
            </button>
          )}
        </div>
      </article>
    );
  };

  // ============================================================================
  // 10. MAIN RENDER (MOBILE-FIRST SHELL)
  // ============================================================================

  return (
    <div className="min-h-screen w-full bg-slate-100 sm:bg-slate-200/70 flex justify-center font-sans text-slate-900 antialiased">
      <div className="relative w-full max-w-md min-h-screen bg-slate-50 flex flex-col sm:shadow-xl sm:border-x sm:border-slate-200/80">
        {/* ==================== STICKY TOP HEADER ==================== */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('report');
              if (reportStep === 3) resetReportWizard();
            }}
            className="flex items-center gap-2.5 text-left min-h-[44px]"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm shadow-red-700/20 shrink-0 overflow-hidden">
              <img
              src={customLogo}
              alt="KNU FixIt Logo"
              className="w-full h-full object-cover"
              />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-extrabold tracking-tight text-slate-900">
                KNU <span className="text-[#C8102E]">FixIt</span>
              </div>
              <div className="text-[10.5px] font-medium text-slate-400">
                Campus Facility Reporting
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {/* Subtle Manual Refresh Button */}
            <button
              type="button"
              onClick={() => syncDatabase({ silent: false })}
              className="min-h-[40px] min-w-[40px] rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center transition-colors"
              aria-label="Refresh reports"
              title="Refresh reports"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#C8102E]' : ''}`} />
            </button>

            {/* Account Avatar / Sign In Pill */}
            <button
              type="button"
              onClick={() => {
                setAuthPromptMessage('');
                setPendingTabAfterAuth(null);
                setAccountModalOpen(true);
              }}
              className={`min-h-[40px] rounded-full border flex items-center gap-2 transition-colors ${
                currentUser
                  ? 'pl-1.5 pr-3 bg-white border-slate-200 hover:bg-slate-50'
                  : 'px-3.5 bg-[#C8102E] border-[#C8102E] text-white hover:bg-[#A50D26]'
              }`}
            >
              {currentUser ? (
                <>
                  <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {getInitials(currentUser.fullName)}
                  </span>
                  <span className="text-xs font-semibold text-slate-800 max-w-[78px] truncate">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="text-xs font-bold">Sign In</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* ==================== TOAST NOTIFICATION ==================== */}
        {toast && (
          <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[416px] pointer-events-none flex justify-center">
            <div
              className={`px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2 ${
                toast.tone === 'error'
                  ? 'bg-rose-900 text-white border-rose-700'
                  : toast.tone === 'neutral'
                  ? 'bg-slate-900 text-white border-slate-700'
                  : 'bg-emerald-900 text-white border-emerald-700'
              }`}
            >
              {toast.tone === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}

        {/* ==================== MAIN SCROLLABLE CONTENT ==================== */}
        <main className="flex-1 px-4 pt-4 pb-24 space-y-4">
          {/* -------------------- TAB 1: REPORT WIZARD -------------------- */}
          {activeTab === 'report' && (
            <>
              {/* Step 1 or Step 2 Progress Header */}
              {reportStep !== 3 && (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {reportStep === 2 && (
                      <button
                        type="button"
                        onClick={() => setReportStep(1)}
                        className="min-h-[36px] min-w-[36px] -ml-1.5 rounded-xl hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors"
                        aria-label="Back to category selection"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">
                        Step {reportStep} of 2
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {reportStep === 1 ? 'Select Issue Category' : 'Add Issue Details'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-2 rounded-full transition-all ${
                        reportStep === 1 ? 'w-6 bg-[#C8102E]' : 'w-2 bg-emerald-500'
                      }`}
                    />
                    <span
                      className={`h-2 rounded-full transition-all ${
                        reportStep === 2 ? 'w-6 bg-[#C8102E]' : 'w-2 bg-slate-200'
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* ========== STEP 1: CATEGORY GRID ========== */}
              {reportStep === 1 && (
                <section className="space-y-4">
                  <div className="px-0.5">
                    <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                      What needs attention?
                    </h1>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Choose a campus facility category to start a quick report.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {CATEGORIES.map((cat) => {
                      const IconComp = cat.Icon;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat.id)}
                          className="group bg-white hover:bg-rose-50/40 active:scale-[0.98] rounded-2xl border border-slate-200/80 hover:border-[#C8102E]/50 shadow-sm hover:shadow p-4 min-h-[124px] flex flex-col items-center justify-center text-center gap-2.5 transition-all"
                        >
                          <div
                            className={`w-12 h-12 rounded-2xl border flex items-center justify-center group-hover:scale-105 transition-transform ${cat.iconBg}`}
                          >
                            <IconComp className={`w-6 h-6 ${cat.iconColor}`} />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900 group-hover:text-[#A50D26]">
                              {cat.label}
                            </div>
                            <div className="text-[11px] font-medium text-slate-400">
                              {cat.labelKo}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* ========== STEP 2: ISSUE DETAILS FORM ========== */}
              {reportStep === 2 && selectedCategory && (
                <form onSubmit={handleSubmitReport} className="space-y-4">
                  {/* Selected Category Pill */}
                  {(() => {
                    const cat = getCategory(selectedCategory);
                    const CatIcon = cat.Icon;
                    return (
                      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cat.iconBg}`}
                          >
                            <CatIcon className={`w-5 h-5 ${cat.iconColor}`} />
                          </div>
                          <div>
                            <div className="text-[11px] font-medium text-slate-400">Category</div>
                            <div className="text-sm font-bold text-slate-900">
                              {cat.label}{' '}
                              <span className="text-xs font-normal text-slate-400">
                                · {cat.labelKo}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReportStep(1)}
                          className="min-h-[36px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
                        >
                          Change
                        </button>
                      </div>
                    );
                  })()}

                  {/* LOCATION SECTION */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="building-select"
                        className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
                      >
                        <Building2 className="w-4 h-4 text-[#C8102E]" />
                        Campus Building <span className="text-[#C8102E]">*</span>
                      </label>

                      {isEnhanced && (
                        <button
                          type="button"
                          disabled={gpsLoading}
                          onClick={handleUseCurrentLocation}
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#C8102E] border border-rose-200 text-xs font-semibold transition-colors disabled:opacity-60"
                        >
                          {gpsLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <LocateFixed className="w-3.5 h-3.5" />
                          )}
                          {gpsLoading ? 'Locating...' : 'Use Current Location'}
                        </button>
                      )}
                    </div>

                    {/* Enhanced Location: Interactive Campus Mini-Map & Nearest Building Chips */}
                    {isEnhanced && (
                      <>
                        <CampusMiniMap
                          userCoords={userCoords}
                          locationFocusTick={locationFocusTick}
                          selectedBuildingId={selectedBuildingId}
                          nearestIds={nearestBuildings.map((b) => b.id)}
                          onSelectBuilding={(bId) => {
                            setSelectedBuildingId(bId);
                            setFormError('');
                          }}
                        />

                        {gpsNotice && (
                          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
                            {gpsNotice}
                          </div>
                        )}

                        {nearestBuildings.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold text-slate-500">
                              Nearest Buildings
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {nearestBuildings.map((b) => {
                                const selected = selectedBuildingId === b.id;
                                return (
                                  <button
                                    key={b.id}
                                    type="button"
                                    onClick={() => {
                                      setSelectedBuildingId(b.id);
                                      setFormError('');
                                    }}
                                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                                      selected
                                        ? 'bg-[#C8102E] text-white border-[#C8102E] shadow-xs'
                                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    <span>{b.nameEn}</span>
                                    <span
                                      className={`text-[10.5px] px-1.5 py-0.5 rounded-md ${
                                        selected
                                          ? 'bg-white/20 text-white'
                                          : 'bg-white text-slate-500'
                                      }`}
                                    >
                                      {formatDistance(b.distanceMeters)}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {/* Manual Building Dropdown (Always Available) */}
                    <div className="relative">
                      <select
                        id="building-select"
                        ref={manualBuildingSelectRef}
                        value={selectedBuildingId}
                        onChange={(e) => {
                          setSelectedBuildingId(e.target.value);
                          setFormError('');
                        }}
                        className="w-full min-h-[46px] appearance-none rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 px-3.5 pr-9 text-sm font-medium text-slate-900 outline-none transition-all"
                      >
                        <option value="">Select a KNU building</option>
                        {alphabeticalBuildings.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.nameEn} · {b.nameKo}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* ROOM / SPECIFIC SPOT */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-2">
                    <label
                      htmlFor="room-input"
                      className="text-xs font-bold text-slate-800 block"
                    >
                      Room or Specific Spot <span className="text-[#C8102E]">*</span>
                    </label>
                    <input
                      id="room-input"
                      type="text"
                      value={roomInput}
                      onChange={(e) => {
                        setRoomInput(e.target.value);
                        setFormError('');
                      }}
                      placeholder={`e.g., ${getCategory(selectedCategory).placeholder}, 3F West Hallway`}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
                    />
                  </div>

                  {/* REAL-TIME DUPLICATE WARNING CARD (Default v2 Mode Only) */}
                  {isEnhanced && detectedDuplicate && (
                    <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 shadow-sm space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-extrabold text-amber-950">
                              Similar Issue Already Reported
                            </div>
                            <div className="text-[11px] font-medium text-amber-800 mt-0.5">
                              {getBuilding(detectedDuplicate.buildingId).nameEn} ·{' '}
                              {detectedDuplicate.room} ·{' '}
                              {formatRelativeTime(detectedDuplicate.createdAt)}
                            </div>
                          </div>
                        </div>
                        <StatusBadge status={detectedDuplicate.status} />
                      </div>

                      <div className="bg-white rounded-xl border border-amber-200/80 p-3 flex items-start gap-3">
                        {detectedDuplicate.photoUrl && (
                          <img
                            src={detectedDuplicate.photoUrl}
                            alt="Existing issue"
                            onClick={() =>
                              setLightboxData({
                                photo: detectedDuplicate.photoUrl,
                                title: `${getBuilding(detectedDuplicate.buildingId).nameEn} · ${detectedDuplicate.room}`,
                                subtitle: `Reported by ${detectedDuplicate.reporterName}`
                              })
                            }
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0 cursor-pointer"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs text-slate-700 leading-snug line-clamp-2">
                            {detectedDuplicate.description ||
                              `${getCategory(detectedDuplicate.category).label} issue reported by ${detectedDuplicate.reporterName}.`}
                          </p>
                          <div className="text-[11px] font-semibold text-amber-900">
                            {detectedDuplicate.confirmations}{' '}
                            {detectedDuplicate.confirmations === 1
                              ? 'person confirmed'
                              : 'people confirmed'}
                          </div>
                        </div>
                      </div>

                      {detectedDuplicate.confirmedByMe ? (
                        <div className="w-full min-h-[46px] rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2">
                          <Check className="w-4 h-4" />
                          You confirmed this issue
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={Boolean(busyReportIds[detectedDuplicate.id])}
                          onClick={() =>
                            handleConfirmIssue(detectedDuplicate, {
                              redirectToFeed: true,
                              allowToggle: false
                            })
                          }
                          className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A50D26] disabled:opacity-60 text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-colors"
                        >
                          <ThumbsUp className="w-4 h-4" />
                          Confirm Issue (+1)
                        </button>
                      )}
                    </div>
                  )}

                  {/* PHOTO ATTACHMENT (CAMERA + GALLERY WITH CLIENT-SIDE COMPRESSION) */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Camera className="w-4 h-4 text-[#C8102E]" />
                        Photo Attachment
                      </span>
                      <span className="text-[11px] text-slate-400">Optional</span>
                    </div>

                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />

                    {photoPreview ? (
                      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                        <img
                          src={photoPreview}
                          alt="Attached issue preview"
                          className="w-full h-44 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setPhotoPreview(null)}
                          className="absolute top-2.5 right-2.5 min-h-[36px] min-w-[36px] rounded-full bg-slate-950/75 hover:bg-slate-950 text-white flex items-center justify-center transition-colors"
                          aria-label="Remove attached photo"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={compressingPhoto}
                          onClick={() => cameraInputRef.current?.click()}
                          className="min-h-[52px] rounded-xl border border-slate-300 bg-slate-50 hover:bg-rose-50/50 hover:border-[#C8102E]/60 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                        >
                          {compressingPhoto ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[#C8102E]" />
                          ) : (
                            <Camera className="w-4 h-4 text-[#C8102E]" />
                          )}
                          Take Photo
                        </button>
                        <button
                          type="button"
                          disabled={compressingPhoto}
                          onClick={() => galleryInputRef.current?.click()}
                          className="min-h-[52px] rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                        >
                          <ImageIcon className="w-4 h-4 text-slate-600" />
                          Gallery
                        </button>
                      </div>
                    )}
                  </div>

                  {/* OPTIONAL DESCRIPTION */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="description-input"
                        className="text-xs font-bold text-slate-800"
                      >
                        Description
                      </label>
                      <span className="text-[11px] text-slate-400">Optional</span>
                    </div>
                    <textarea
                      id="description-input"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Add brief details (e.g., flickering display, leaking tap, broken latch)..."
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none resize-none transition-all"
                    />
                  </div>

                  {formError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReport || compressingPhoto}
                    className="w-full min-h-[52px] rounded-2xl bg-[#C8102E] hover:bg-[#A50D26] disabled:opacity-60 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-red-700/15 flex items-center justify-center gap-2 transition-all"
                  >
                    {submittingReport ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    {submittingReport ? 'Submitting Report...' : 'Submit Report'}
                  </button>
                </form>
              )}

              {/* ========== STEP 3: REPORT SUBMITTED CONFIRMATION ========== */}
              {reportStep === 3 && (
                <section className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 text-center space-y-5 mt-2">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <div className="space-y-1.5">
                    <h1 className="text-xl font-extrabold text-slate-900">Report Submitted</h1>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                      Thank you for helping keep Kyungpook National University facilities in great shape.
                    </p>
                  </div>

                  {lastSubmittedSummary && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-left space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Report Summary
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {lastSubmittedSummary.categoryLabel}
                      </div>
                      <div className="text-xs text-slate-600">
                        {lastSubmittedSummary.buildingName} · {lastSubmittedSummary.room}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        resetReportWizard();
                        setActiveTab('all');
                      }}
                      className="w-full min-h-[48px] rounded-xl bg-[#C8102E] hover:bg-[#A50D26] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      View All Reports
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={resetReportWizard}
                      className="w-full min-h-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors"
                    >
                      Submit Another Issue
                    </button>
                  </div>
                </section>
              )}
            </>
          )}

          {/* -------------------- TAB 2: ALL REPORTS FEED -------------------- */}
          {activeTab === 'all' && (
            <section className="space-y-3.5">
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  Campus Reports
                </h1>
                <p className="text-xs text-slate-500">
                  Live maintenance status across KNU Daegu campus buildings.
                </p>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search building, room, category, or details..."
                  className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-red-100 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {['All', ...STATUS_OPTIONS].map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              {/* Feed Cards / Empty State */}
              {!initialLoaded ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-2.5">
                  <Loader2 className="w-6 h-6 animate-spin text-[#C8102E] mx-auto" />
                  <p className="text-xs font-medium text-slate-500">Loading campus reports...</p>
                </div>
              ) : filteredAllReports.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-800">No reports found</h2>
                  <p className="text-xs text-slate-500">
                    {searchQuery || statusFilter !== 'All'
                      ? 'Try adjusting your search query or status filter.'
                      : 'No campus facility issues have been reported yet.'}
                  </p>
                  {searchQuery || statusFilter !== 'All' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('All');
                      }}
                      className="min-h-[42px] px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                    >
                      Clear Filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        resetReportWizard();
                        setActiveTab('report');
                      }}
                      className="min-h-[42px] px-4 rounded-xl bg-[#C8102E] text-white text-xs font-semibold"
                    >
                      Report an Issue
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">{filteredAllReports.map(renderReportCard)}</div>
              )}
            </section>
          )}

          {/* -------------------- TAB 3: MY REPORTS -------------------- */}
          {activeTab === 'mine' && (
            <section className="space-y-3.5">
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  My Reports
                </h1>
                <p className="text-xs text-slate-500">
                  Track repairs for issues you submitted or confirmed.
                </p>
              </div>

              {isEnhanced && (
                <div className="grid grid-cols-3 p-1 rounded-xl bg-slate-200/75 border border-slate-200">
                  {[
                    { key: 'all', label: 'All' },
                    { key: 'submitted', label: 'Submitted' },
                    { key: 'confirmed', label: 'Confirmed (+1)' }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setMyReportsFilter(tab.key)}
                      className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                        myReportsFilter === tab.key
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {filteredMyReports.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-[#C8102E] mx-auto flex items-center justify-center">
                    <PlusCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-slate-900">No reports here yet</h2>
                    <p className="text-xs text-slate-500 max-w-[240px] mx-auto">
                      Spot broken campus equipment? Submit a quick report to track its repair status.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetReportWizard();
                      setActiveTab('report');
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-[#C8102E] hover:bg-[#A50D26] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Report an Issue
                  </button>
                </div>
              ) : (
                <div className="space-y-3">{filteredMyReports.map(renderReportCard)}</div>
              )}
            </section>
          )}
        </main>

        {/* ==================== FIXED MOBILE BOTTOM NAVIGATION ==================== */}
        <nav
          className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 py-1.5 grid grid-cols-3 gap-1"
          aria-label="Primary Navigation"
        >
          <button
            type="button"
            onClick={() => handleTabSwitch('report')}
            className={`min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'report'
                ? 'bg-rose-50 text-[#C8102E]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="text-[11px] font-bold">Report</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('all')}
            className={`min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'all'
                ? 'bg-rose-50 text-[#C8102E]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <div className="relative">
              <ClipboardList className="w-5 h-5" />
              {enrichedReports.length > 0 && (
                <span className="absolute -top-1.5 -right-3 min-w-[18px] h-4 px-1 rounded-full bg-slate-900 text-white text-[9.5px] font-bold flex items-center justify-center">
                  {enrichedReports.length}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold">All Reports</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('mine')}
            className={`min-h-[54px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'mine'
                ? 'bg-rose-50 text-[#C8102E]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span className="text-[11px] font-bold">My Reports</span>
          </button>
        </nav>

        {/* ==================== MODALS ==================== */}
        <AccountModal
          isOpen={accountModalOpen}
          onClose={() => setAccountModalOpen(false)}
          currentUser={currentUser}
          userStats={userStats}
          promptMessage={authPromptMessage}
          onSignIn={handleSignIn}
          onRegister={handleRegister}
          onSignOut={handleSignOut}
        />

        <PhotoLightbox data={lightboxData} onClose={() => setLightboxData(null)} />
      </div>
    </div>
  );
}