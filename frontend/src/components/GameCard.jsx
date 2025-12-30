import React from 'react'
import { Card, CardContent, CardActions, Typography, Button, Chip, Box } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'

function GameCard({ game }) {
  const navigate = useNavigate()

  const difficultyColor = {
    'Easy': 'success',
    'Medium': 'warning',
    'Hard': 'error'
  }

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 6,
        }
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h4" component="div" gutterBottom>
          {game.title}
        </Typography>
        
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {game.subtitle}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          {game.description}
        </Typography>
        
        <Box sx={{ mt: 2, mb: 1 }}>
          <Chip
            label={game.difficulty}
            color={difficultyColor[game.difficulty]}
            size="small"
            sx={{ mr: 1 }}
          />
        </Box>
        
        <Box sx={{ mt: 2 }}>
          {game.topics.map((topic, index) => (
            <Chip
              key={index}
              label={topic}
              variant="outlined"
              size="small"
              sx={{ mr: 0.5, mb: 0.5 }}
            />
          ))}
        </Box>
      </CardContent>
      
      <CardActions>
        <Button
          fullWidth
          variant="contained"
          startIcon={<PlayArrowIcon />}
          onClick={() => navigate(`/${game.id}`)}
        >
          시작하기
        </Button>
      </CardActions>
    </Card>
  )
}

export default GameCard