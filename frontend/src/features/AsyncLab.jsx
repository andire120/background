import React, { useState } from 'react'
import {
  Box, Typography, Button, Card, CardContent, TextField,
  Grid, Alert, LinearProgress, Paper, Chip
} from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import apiClient from '../api/client'

function AsyncLab() {
  const [taskCount, setTaskCount] = useState(5)
  const [duration, setDuration] = useState(1)
  const [syncResult, setSyncResult] = useState(null)
  const [asyncResult, setAsyncResult] = useState(null)
  const [loading, setLoading] = useState({ sync: false, async: false })

  const runSync = async () => {
    try {
      setLoading({ ...loading, sync: true })
      setSyncResult(null)
      
      const response = await apiClient.post('/game-async/sync', null, {
        params: { task_count: taskCount, duration: duration }
      })
      
      setSyncResult(response.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading({ ...loading, sync: false })
    }
  }

  const runAsync = async () => {
    try {
      setLoading({ ...loading, async: true })
      setAsyncResult(null)
      
      const response = await apiClient.post('/game-async/async', null, {
        params: { task_count: taskCount, duration: duration }
      })
      
      setAsyncResult(response.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading({ ...loading, async: false })
    }
  }

  const comparisonData = syncResult && asyncResult ? [
    {
      name: 'Sync',
      duration: syncResult.total_duration,
      fill: '#ef4444'
    },
    {
      name: 'Async',
      duration: asyncResult.total_duration,
      fill: '#10b981'
    }
  ] : []

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        ⚡ Async Lab
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        동기와 비동기의 성능 차이를 실시간으로 비교해보세요.
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            실험 설정
          </Typography>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="작업 개수"
                value={taskCount}
                onChange={(e) => setTaskCount(Number(e.target.value))}
                inputProps={{ min: 1, max: 20 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="각 작업 소요 시간 (초)"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                inputProps={{ min: 0.1, max: 5, step: 0.1 }}
              />
            </Grid>
          </Grid>

          <Alert severity="info" sx={{ mb: 2 }}>
            총 {taskCount}개의 작업을 각각 {duration}초씩 처리합니다.
            <br />
            예상 동기 시간: {(taskCount * duration).toFixed(1)}초 | 예상 비동기 시간: ~{duration}초
          </Alert>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Button
                fullWidth
                variant="outlined"
                color="error"
                size="large"
                onClick={runSync}
                disabled={loading.sync}
              >
                {loading.sync ? '실행 중...' : '🐢 동기 실행 (Sync)'}
              </Button>
              {loading.sync && <LinearProgress sx={{ mt: 1 }} />}
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                fullWidth
                variant="contained"
                color="success"
                size="large"
                onClick={runAsync}
                disabled={loading.async}
              >
                {loading.async ? '실행 중...' : '⚡ 비동기 실행 (Async)'}
              </Button>
              {loading.async && <LinearProgress sx={{ mt: 1 }} />}
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {(syncResult || asyncResult) && (
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            실행 결과
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            {syncResult && (
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" color="error">
                      동기 방식 (Sync)
                    </Typography>
                    <Typography variant="h4" sx={{ my: 2 }}>
                      {syncResult.total_duration}초
                    </Typography>
                    <Chip label={`효율: ${syncResult.efficiency}`} color="error" />
                  </CardContent>
                </Card>
              </Grid>
            )}
            {asyncResult && (
              <Grid item xs={12} md={6}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" color="success.main">
                      비동기 방식 (Async)
                    </Typography>
                    <Typography variant="h4" sx={{ my: 2 }}>
                      {asyncResult.total_duration}초
                    </Typography>
                    <Chip label={`효율: ${asyncResult.efficiency}`} color="success" />
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          {comparisonData.length > 0 && (
            <>
              <Typography variant="h6" gutterBottom>
                성능 비교
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis label={{ value: '소요 시간 (초)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="duration" name="실행 시간 (초)" />
                </BarChart>
              </ResponsiveContainer>

              <Alert severity="success" sx={{ mt: 2 }}>
                비동기 방식이 약 {((syncResult.total_duration / asyncResult.total_duration)).toFixed(1)}배 빠릅니다!
              </Alert>
            </>
          )}
        </Paper>
      )}
    </Box>
  )
}

export default AsyncLab