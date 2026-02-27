import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

import Navbar from './components/Navbar'
import ClienteRoute from './components/ClienteRoute'
import GestorRoute from './components/GestorRoute'

import Home from './pages/explorar/Home'
import DetalleAlojamiento from './pages/explorar/DetalleAlojamiento'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import MisReservas from './pages/cliente/MisReservas'
import PanelGestor from './pages/gestor/PanelGestor'
import CrearAlojamiento from './pages/gestor/CrearAlojamiento'
import EditarAlojamiento from './pages/gestor/EditarAlojamiento'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/alojamientos/:id" element={<DetalleAlojamiento />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ClienteRoute />}>
              <Route path="/mis-reservas" element={<MisReservas />} />
            </Route>

            <Route element={<GestorRoute />}>
              <Route path="/gestor" element={<PanelGestor />} />
              <Route path="/gestor/nuevo" element={<CrearAlojamiento />} />
              <Route path="/gestor/editar/:id" element={<EditarAlojamiento />} />
            </Route>
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  )
}
