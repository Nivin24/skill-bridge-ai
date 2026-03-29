import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Onboard() {
  const nav = useNavigate()
  useEffect(() => { nav('/chat') }, [])
  return null
}
