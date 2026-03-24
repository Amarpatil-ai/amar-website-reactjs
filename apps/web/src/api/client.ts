const API_URL = import.meta.env.VITE_API_URL || '';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string; details?: unknown };
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('accessToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  let json: ApiResponse<T>;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch (parseError) {
    // If JSON parsing fails, return a generic error
    console.error('Failed to parse response:', parseError);
    throw new Error(`Server error (${res.status}): Invalid response`);
  }
  
  if (!res.ok) {
    if (res.status === 401 && path.startsWith('/api/admin')) {
      // Never redirect for any fitness route - 401 may mean Google Fit not connected or token expired
      const isFitnessRoute = path.includes('/fitness');
      if (isFitnessRoute) {
        const errorMessage = json.error?.message || json.error?.code || 'Unauthorized';
        const error = new Error(errorMessage);
        (error as any).status = res.status;
        (error as any).response = json;
        throw error;
      }

      // Try to refresh token first (except for auth endpoints)
      if (!path.includes('/auth/')) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const refreshRes = await fetch(`${API_URL}/api/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken }),
            });
            const refreshJson = await refreshRes.json();
            if (refreshRes.ok && refreshJson.success && refreshJson.data) {
              localStorage.setItem('accessToken', refreshJson.data.accessToken);
              localStorage.setItem('refreshToken', refreshJson.data.refreshToken);
              if (refreshJson.data.role) {
                localStorage.setItem('userRole', refreshJson.data.role);
              }
              // Retry the original request with new token
              const retryHeaders: HeadersInit = {
                'Content-Type': 'application/json',
                ...options.headers,
                'Authorization': `Bearer ${refreshJson.data.accessToken}`,
              };
              const retryRes = await fetch(`${API_URL}${path}`, { ...options, headers: retryHeaders });
              const retryJson = await retryRes.json();
              if (retryRes.ok) {
                return retryJson as ApiResponse<T>;
              }
            }
          } catch (refreshError) {
            // Refresh failed, proceed to redirect
          }
        }
        // Refresh failed or no refresh token - redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userRole');
        window.location.href = '/admin/login';
      }
    }
    // Extract error message from response
    const errorMessage = json.error?.message || json.error?.code || `Request failed (${res.status})`;
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    (error as any).response = json;
    throw error;
  }
  return json;
}

async function downloadBlob(
  path: string,
  filename: string,
  onProgress?: (progress: number, status: string) => void
): Promise<void> {
  const API_URL = import.meta.env.VITE_API_URL || '';
  const token = localStorage.getItem('accessToken');
  const headers: HeadersInit = {};
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  // Simulate progress for better UX
  const progressSteps = [
    { progress: 10, status: 'Preparing resume data...' },
    { progress: 30, status: 'Rendering template...' },
    { progress: 50, status: 'Generating PDF content...' },
    { progress: 70, status: 'Optimizing layout...' },
    { progress: 90, status: 'Finalizing PDF...' },
  ];

  let currentStep = 0;
  const progressInterval = setInterval(() => {
    if (currentStep < progressSteps.length) {
      onProgress?.(progressSteps[currentStep].progress, progressSteps[currentStep].status);
      currentStep++;
    }
  }, 300);

  try {
    const res = await fetch(`${API_URL}${path}`, { headers });
    if (!res.ok) throw new Error('Download failed');
    
    onProgress?.(95, 'Downloading PDF...');
    const blob = await res.blob();
    
    onProgress?.(100, 'Complete!');
    await new Promise((resolve) => setTimeout(resolve, 200)); // Brief delay to show 100%
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } finally {
    clearInterval(progressInterval);
  }
}

async function uploadFile<T>(
  path: string,
  file: File,
  fieldName: string = 'image',
  folder?: string
): Promise<ApiResponse<T>> {
  const API_URL = import.meta.env.VITE_API_URL || '';
  const token = localStorage.getItem('accessToken');
  const formData = new FormData();
  formData.append(fieldName, file);

  const url = folder ? `${path}?folder=${encodeURIComponent(folder)}` : path;
  const headers: HeadersInit = {};
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${url}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const json = (await res.json()) as ApiResponse<T>;
  
  if (!res.ok) {
    if (res.status === 401 && path.startsWith('/api/admin') && !path.includes('/fitness')) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/admin/login';
    }
    const errorMessage = json.error?.message || json.error?.code || `Upload failed (${res.status})`;
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    (error as any).response = json;
    throw error;
  }
  
  return json;
}

async function downloadPdfFromPost(
  path: string,
  body: unknown,
  filename: string,
  onProgress?: (progress: number, status: string) => void
): Promise<void> {
  const API_URL = import.meta.env.VITE_API_URL || '';
  const token = localStorage.getItem('accessToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  // Simulate progress for better UX
  const progressSteps = [
    { progress: 10, status: 'Preparing resume data...' },
    { progress: 30, status: 'Rendering template...' },
    { progress: 50, status: 'Generating PDF content...' },
    { progress: 70, status: 'Optimizing layout...' },
    { progress: 90, status: 'Finalizing PDF...' },
  ];

  let currentStep = 0;
  const progressInterval = setInterval(() => {
    if (currentStep < progressSteps.length) {
      onProgress?.(progressSteps[currentStep].progress, progressSteps[currentStep].status);
      currentStep++;
    }
  }, 300);

  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error('Download failed');
    
    onProgress?.(95, 'Downloading PDF...');
    const blob = await res.blob();
    
    onProgress?.(100, 'Complete!');
    await new Promise((resolve) => setTimeout(resolve, 200)); // Brief delay to show 100%
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } finally {
    clearInterval(progressInterval);
  }
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  downloadPdf: (
    versionId: string,
    templateKey: string,
    onProgress?: (progress: number, status: string) => void
  ) =>
    downloadBlob(
      `/api/resume/export/${versionId}?template=${encodeURIComponent(templateKey)}`,
      `resume-${versionId.slice(0, 8)}.pdf`,
      onProgress
    ),
  downloadPreviewPdf: (
    content: unknown,
    templateKey: string,
    onProgress?: (progress: number, status: string) => void
  ) =>
    downloadPdfFromPost(
      `/api/resume/export/preview`,
      { content, templateKey },
      'resume-preview.pdf',
      onProgress
    ),
  uploadImage: <T = { url: string; key: string }>(file: File, folder?: string) =>
    uploadFile<T>(`/api/admin/upload/image`, file, 'image', folder),
  uploadProfilePhoto: <T = { url: string; key: string }>(file: File) =>
    uploadFile<T>(`/api/admin/upload/profile-photo`, file, 'photo'),
};
