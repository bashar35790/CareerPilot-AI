export const SERVICE_NAME = 'careerpilot-backend';
export const API_BASE_PATH = '/api/v1';

export function healthPayload() {
  return {
    status: 'healthy' as const,
    service: SERVICE_NAME,
    uptimeSeconds: Math.round(process.uptime()),
  };
}

export function serviceInfo() {
  return {
    ...healthPayload(),
    apiBase: API_BASE_PATH,
    health: `${API_BASE_PATH}/health`,
    endpoints: [
      `${API_BASE_PATH}/auth`,
      `${API_BASE_PATH}/resumes`,
      `${API_BASE_PATH}/jobs`,
      `${API_BASE_PATH}/users`,
      `${API_BASE_PATH}/analyses`,
      `${API_BASE_PATH}/roadmaps`,
    ],
  };
}
