import React, { useState, useEffect } from 'react'
import {
  Box, Typography, Button, Card, CardContent, Grid, Alert, Paper,
  LinearProgress, Chip, Switch, FormControlLabel, TextField
} from '@mui/material'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import LockIcon from '@mui/icons-material/Lock'
import LockOpenIcon from '@mui/icons-material/LockOpen'
import RefreshIcon from '@mui/icons-material/Refresh'
import apiClient from '../api/client'

function TransactionWar() {
  const [stock, setStock] = useState(null)
  const [mode, setMode] = useState('unsafe') // 'unsafe' or 'safe'
  const [autoMode, setAutoMode] = useState(false)
  const [clickCount, setClickCount] = useState(10)
  const [purchasing, setPurchasing] = useState(false)
  const [results, setResults] = useState([])

  useEffect(() => {
    fetchStock()
  }, [])

  const fetchStock = async () => {
    try {
      const response = await apiClient.get('/game-lock/stock')
      setStock(response.data)
    } catch (err) {
      console.error(err)
    }
  }

  const purchase = async () => {
    try {
      const endpoint = mode === 'safe' ? '/game-lock/purchase/safe' : '/game-lock/purchase/unsafe'
      const response = await apiClient.post(endpoint)
      
      setResults(prev => [...prev, {
        mode: mode,
        success: true,
        remaining: response.data.remaining_quantity,
        timestamp: new Date().toLocaleTimeString()
      }])
      
      await fetchStock()
    } catch (err) {
      setResults(prev => [...prev, {
        mode: mode,
        success: false,
        error: err.message,
        timestamp: new Date().toLocaleTimeString()
      }])
    }
  }

  const handleManualClick = () => {
    purchase()
  }

  const handleAutoClick = async () => {
    setPurchasing(true)
    setResults([])
    
    for (let i = 0; i < clickCount; i++) {
      await purchase()
      await new Promise(resolve => setTimeout(resolve, 50))
    }
    
    setPurchasing(false)
  }

  const handleReset = async () => {
    try {
      await apiClient.post('/game-lock/reset', null, {
        params: { quantity: 100 }
      })
      setResults([])
      await fetchStock()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        🔒 Transaction War
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        동시 요청 상황에서 Race Condition과 Database Lock의 차이를 체험하세요.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                현재 재고
              </Typography>
              {stock && (
                <>
                  <Typography variant="h2" color="primary" sx={{ my: 2 }}>
                    {stock.quantity}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stock.item_name}
                  </Typography>
                </>
              )}
              <Button
                fullWidth
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleReset}
                sx={{ mt: 2 }}
              >
                재고 초기화 (100개)
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                구매 설정
              </Typography>

              <FormControlLabel
                control={
                  <Switch
                    checked={mode === 'safe'}
                    onChange={(e) => setMode(e.target.checked ? 'safe' : 'unsafe')}
                  />
                }
                label={
                  <Box display="flex" alignItems="center" gap={1}>
                    {mode === 'safe' ? (
                      <>
                        <LockIcon /> Safe Mode (DB Lock)
                      </>
                    ) : (
                      <>
                        <LockOpenIcon /> Unsafe Mode (No Lock)
                      </>
                    )}
                  </Box>
                }
                sx={{ mb: 2 }}
              />

              <Alert severity={mode === 'safe' ? 'success' : 'warning'} sx={{ mb: 2 }}>
                {mode === 'safe' 
                  ? '✅ SELECT FOR UPDATE를 사용하여 안전하게 처리합니다.'
                  : '⚠️ 일반 SELECT-UPDATE를 사용합니다. Race Condition이 발생할 수 있습니다!'
                }
              </Alert>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="large"
                    startIcon={<ShoppingCartIcon />}
                    onClick={handleManualClick}
                    disabled={purchasing || !stock || stock.quantity <= 0}
                  >
                    구매하기
                  </Button>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="자동 구매 횟수"
                    value={clickCount}
                    onChange={(e) => setClickCount(Number(e.target.value))}
                    inputProps={{ min: 1, max: 100 }}
                    size="small"
                    sx={{ mb: 1 }}
                  />
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={handleAutoClick}
                    disabled={purchasing || !stock || stock.quantity <= 0}
                  >
                    {purchasing ? '구매 중...' : `${clickCount}회 연속 구매`}
                  </Button>
                </Grid>
              </Grid>

              {purchasing && <LinearProgress sx={{ mt: 2 }} />}
            </CardContent>
          </Card>
        </Grid>

        {results.length > 0 && (
          <Grid item xs={12}>
            <Paper elevation={3} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                구매 결과 ({results.length}건)
              </Typography>

              <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
                {results.map((result, index) => (
                  <Alert
                    key={index}
                    severity={result.success ? 'success' : 'error'}
                    sx={{ mb: 1 }}
                  >
                    <Box display="flex" alignItems="center" gap={1}>
                      <Chip
                        label={result.mode === 'safe' ? 'SAFE' : 'UNSAFE'}
                        color={result.mode === 'safe' ? 'success' : 'warning'}
                        size="small"
                      />
                      <Typography variant="body2">
                        {result.success 
                          ? `구매 성공 | 남은 재고: ${result.remaining}`
                          : `구매 실패 | ${result.error}`
                        }
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                        {result.timestamp}
                      </Typography>
                    </Box>
                  </Alert>
                ))}
              </Box>

              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  💡 Unsafe 모드에서는 동시 요청 시 재고가 음수가 되거나 정확하지 않을 수 있습니다.
                  Safe 모드는 Database Lock을 사용하여 이를 방지합니다.
                </Typography>
              </Alert>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}

export default TransactionWar