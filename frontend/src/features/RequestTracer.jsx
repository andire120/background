import React, { useState } from 'react'
import {
  Box, Typography, Button, Card, CardContent, TextField,
  Select, MenuItem, FormControl, InputLabel, Alert,
  Stepper, Step, StepLabel, StepContent, Chip, Paper
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import apiClient from '../api/client'

function RequestTracer() {
  const [scenario, setScenario] = useState('normal')
  const [authToken, setAuthToken] = useState('Bearer sample-token-123')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const scenarios = [
    { value: 'normal', label: '✅ 정상 요청', description: '모든 검증을 통과하는 정상적인 요청' },
    { value: 'missing_auth', label: '❌ 인증 누락', description: 'Authorization 헤더가 없는 요청' },
    { value: 'invalid_data', label: '⚠️ 데이터 오류', description: '잘못된 형식의 데이터 전송' },
  ]

  const handleTrace = async () => {
    try {
      setLoading(true)
      setResult(null)

      const headers = scenario !== 'missing_auth' && authToken
        ? { 'Authorization': authToken }
        : {}

      const response = await apiClient.post(
        '/game-request/trace',
        {
          scenario: scenario,
          user_data: { name: 'Test User' }
        },
        { headers }
      )

      // 성공 응답
      setResult({
        success: response.status === 'success',
        data: response.data,
        message: response.message
      })
    } catch (err) {
      // 에러 응답도 trace 데이터가 있을 수 있음
      setResult({
        success: false,
        error: err,
        // 에러 응답의 data에도 trace가 있을 수 있음
        data: err.data || null
      })
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    if (status === 'PASS') return 'success'
    if (status === 'FAIL') return 'error'
    return 'info'
  }

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        🕵️ Request Tracer
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        요청이 서버를 통과하는 과정을 단계별로 추적합니다.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            시나리오 설정
          </Typography>

          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>시나리오 선택</InputLabel>
            <Select
              value={scenario}
              label="시나리오 선택"
              onChange={(e) => setScenario(e.target.value)}
            >
              {scenarios.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Alert severity="info" sx={{ mb: 2 }}>
            {scenarios.find(s => s.value === scenario)?.description}
          </Alert>

          {scenario !== 'missing_auth' && (
            <TextField
              fullWidth
              label="Authorization Token"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              sx={{ mb: 2 }}
            />
          )}

          <Button
            fullWidth
            variant="contained"
            size="large"
            startIcon={<SendIcon />}
            onClick={handleTrace}
            disabled={loading}
          >
            {loading ? '요청 전송 중...' : '요청 전송'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            요청 추적 결과
          </Typography>

          {result.success ? (
            <>
              <Alert severity="success" sx={{ mb: 3 }}>
                {result.data.result}
              </Alert>

              <Stepper orientation="vertical">
                {result.data.trace.map((log, index) => (
                  <Step key={index} active completed>
                    <StepLabel
                      StepIconComponent={() => (
                        <Chip
                          label={log.status}
                          color={getStatusColor(log.status)}
                          size="small"
                        />
                      )}
                    >
                      <Typography variant="subtitle1">
                        {log.step}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {log.timestamp}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2">
                        {log.message}
                      </Typography>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </>
          ) : (
            <Alert severity="error">
              <Typography variant="subtitle1" gutterBottom>
                오류 발생: {result.error.message}
              </Typography>
              {result.error.detail && (
                <Typography variant="body2">
                  상세: {JSON.stringify(result.error.detail)}
                </Typography>
              )}
            </Alert>
          )}
        </Paper>
      )}
    </Box>
  )
}

export default RequestTracer