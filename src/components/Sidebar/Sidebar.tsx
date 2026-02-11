import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Truck, Settings, LogOut, Moon, Sun, Monitor, User, MapPin, BookOpen, Calculator, Users, BedDouble } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import { useNavigate } from 'react-router-dom';
import DrivingStatusCard from '@/components/DrivingLog/DrivingStatusCard';
import { useDrivingLog } from '@/hooks/useDrivingLog';
interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, signOut } = useAuth();
  const { theme, setTheme, actualTheme } = useTheme();
  const { profile, isVehicleConfigured } = useProfile();
  const { isDriving } = useDrivingLog();
  const navigate = useNavigate();

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const themeOptions = [
    { value: 'light' as const, icon: Sun, label: 'Claro' },
    { value: 'dark' as const, icon: Moon, label: 'Escuro' },
    { value: 'auto' as const, icon: Monitor, label: 'Auto' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-sidebar z-50 shadow-xl safe-area-top"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-6 border-b border-sidebar-border">
                <div className="flex items-center justify-between mb-6">
                  <h1 className="text-xl font-bold text-sidebar-foreground">
                    Rota Gigante
                  </h1>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClose}
                    className="text-sidebar-foreground hover:bg-sidebar-accent"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* User Info */}
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-sidebar-primary flex items-center justify-center">
                    <User className="h-6 w-6 text-sidebar-primary-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold text-sidebar-foreground">
                      {profile?.full_name || 'Motorista'}
                    </p>
                    <p className="text-sm text-sidebar-foreground/70">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Driving Status Card */}
              <div className="px-4 py-2">
                <DrivingStatusCard compact />
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-4 space-y-2">
                <button
                  onClick={() => handleNavigation('/driving-log')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <BookOpen className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Diário de Bordo</p>
                    <p className="text-xs text-sidebar-foreground/70">Lei 13.103/2015</p>
                  </div>
                </button>

                <button
                  onClick={() => handleNavigation('/freight')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <Calculator className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Calculadora de Frete</p>
                    <p className="text-xs text-sidebar-foreground/70">Análise ANTT e custos</p>
                  </div>
                </button>

                <button
                  onClick={() => handleNavigation('/community')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <Users className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Rede da Estrada</p>
                    <p className="text-xs text-sidebar-foreground/70">Feed e chat entre motoristas</p>
                  </div>
                </button>

                {!isDriving && (
                  <button
                    onClick={() => handleNavigation('/rest-mode')}
                    className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors bg-sky-50/50 dark:bg-sky-950/20"
                  >
                    <BedDouble className="h-5 w-5 text-sky-500" />
                    <div className="text-left">
                      <p className="font-medium">Modo Descanso</p>
                      <p className="text-xs text-sidebar-foreground/70">Relaxe durante a parada</p>
                    </div>
                  </button>
                )}

                <button
                  onClick={() => handleNavigation('/vehicle')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <Truck className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Meu Gigante</p>
                    <p className="text-xs text-sidebar-foreground/70">
                      {isVehicleConfigured ? 'Veículo configurado' : 'Configure seu veículo'}
                    </p>
                  </div>
                  {!isVehicleConfigured && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-warning" />
                  )}
                </button>

                <button
                  onClick={() => handleNavigation('/pois')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <MapPin className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Pontos de Apoio</p>
                    <p className="text-xs text-sidebar-foreground/70">Postos, paradas, balanças</p>
                  </div>
                </button>

                <button
                  onClick={() => handleNavigation('/settings')}
                  className="w-full flex items-center gap-3 p-4 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                >
                  <Settings className="h-5 w-5 text-sidebar-primary" />
                  <div className="text-left">
                    <p className="font-medium">Configurações</p>
                  </div>
                </button>
              </nav>

              {/* Theme Switcher */}
              <div className="p-4 border-t border-sidebar-border">
                <p className="text-xs text-sidebar-foreground/70 mb-3 px-2">Tema</p>
                <div className="flex gap-2">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setTheme(option.value)}
                      className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl transition-colors ${
                        theme === option.value
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent'
                      }`}
                    >
                      <option.icon className="h-5 w-5" />
                      <span className="text-xs">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Logout */}
              <div className="p-4 border-t border-sidebar-border">
                <Button
                  variant="ghost"
                  className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Sair
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
