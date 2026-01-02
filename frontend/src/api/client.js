import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// 응답 인터셉터: 표준 응답 포맷 처리
apiClient.interceptors.response.use(
  (response) => {
    // 성공 응답의 경우 전체 data 반환
    return response.data;
  },
  (error) => {
    // 에러 응답 처리
    if (error.response) {
      // 서버가 응답을 반환한 경우
      const errorData = error.response.data;
      return Promise.reject({
        message: errorData.message || '요청 처리 중 오류가 발생했습니다.',
        code: errorData.code || error.response.status,
        detail: errorData.error_detail || null,
        data: errorData.data || null  // 에러 응답의 data도 포함
      });
    } else if (error.request) {
      // 요청은 전송되었으나 응답이 없는 경우
      return Promise.reject({
        message: '서버로부터 응답이 없습니다.',
        code: 0
      });
    } else {
      // 요청 설정 중 에러 발생
      return Promise.reject({
        message: error.message || '알 수 없는 오류가 발생했습니다.',
        code: -1
      });
    }
  }
);

export default apiClient;