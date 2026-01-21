import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Moon, Sun, Monitor, Bell, Shield, HelpCircle, FileText, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/contexts/ThemeContext';
import { useProfile } from '@/hooks/useProfile';
import ClearHistorySection from '@/components/Settings/ClearHistorySection';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { profile, isVehicleConfigured } = useProfile();

  const themeOptions = [
    { value: 'light' as const, icon: Sun, label: 'Claro' },
    { value: 'dark' as const, icon: Moon, label: 'Escuro' },
    { value: 'auto' as const, icon: Monitor, label: 'Automático' },
  ];

  return (
    <div className="min-h-screen bg-background safe-area-top safe-area-bottom">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="flex items-center gap-4 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold text-foreground">Configurações</h1>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6 max-w-lg mx-auto">
        {/* Theme */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <h2 className="font-semibold text-foreground mb-4">Aparência</h2>
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-colors ${
                  theme === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent'
                }`}
              >
                <option.icon className="h-6 w-6" />
                <span className="text-sm font-medium">{option.label}</span>
              </button>
            ))}
          </div>
          {theme === 'auto' && (
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Escuro das 18h às 6h, claro no resto do dia
            </p>
          )}
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <h2 className="font-semibold text-foreground mb-4">Notificações</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Alertas de rota</p>
                  <p className="text-xs text-muted-foreground">Pontes baixas, fiscalização</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Tempo de descanso</p>
                  <p className="text-xs text-muted-foreground">Lembrete a cada 4h</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </motion.div>

        {/* Navigation History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card rounded-2xl p-4 shadow-sm border border-border"
        >
          <h2 className="font-semibold text-foreground mb-4">Dados do Aplicativo</h2>
          <ClearHistorySection />
        </motion.div>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden"
        >
          <button
            onClick={() => navigate('/vehicle')}
            className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors border-b border-border"
          >
            <Truck className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1 text-left">
              <p className="font-medium text-foreground">Meu Veículo</p>
              <p className="text-xs text-muted-foreground">
                {isVehicleConfigured ? 'Configurado' : 'Não configurado'}
              </p>
            </div>
            {!isVehicleConfigured && (
              <span className="h-2 w-2 rounded-full bg-warning" />
            )}
          </button>
          <button className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors border-b border-border">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <p className="font-medium text-foreground">Privacidade</p>
          </button>
          <button className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors border-b border-border">
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
            <p className="font-medium text-foreground">Ajuda</p>
          </button>
          <button className="w-full flex items-center gap-3 p-4 hover:bg-accent transition-colors">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <p className="font-medium text-foreground">Termos de uso</p>
          </button>
        </motion.div>

        {/* Version */}
        <p className="text-center text-xs text-muted-foreground">
          Rota Gigante v1.0.0
        </p>
      </div>
    </div>
  );
};

export default Settings;
