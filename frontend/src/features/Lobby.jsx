import React, { useState, useEffect } from 'react'
import { Grid, Typography, Box, CircularProgress, Alert } from '@mui/material'
import GameCard from '../components/GameCard'
import apiClient from '../api/client'

function Lobby() {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchGames()
  }, [])

  const fetchGames = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get('/lobby/')
      setGames(response.data.games)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 2 }}>
        {error}
      </Alert>
    )
  }

  return (
    <Box>
      <Box textAlign="center" mb={6}>
        <Typography variant="h2" component="h1" gutterBottom>
          🎮 Backend Playground
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          게임을 하듯 배우는 백엔드 개념
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          각 게임을 통해 Middleware, Async, Transaction의 동작 원리를 시각적으로 이해할 수 있습니다.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {games.map((game) => (
          <Grid item key={game.id} xs={12} md={4}>
            <GameCard game={game} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

export default Lobby