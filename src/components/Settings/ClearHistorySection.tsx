import React, { useState } from 'react';
import { Trash2, Loader2, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const ClearHistorySection: React.FC = () => {
  const { user } = useAuth();
  const [isClearing, setIsClearing] = useState(false);
  const [open, setOpen] = useState(false);

  const handleClearHistory = async () => {
    if (!user) {
      toast.error('Você precisa estar logado');
      return;
    }

    setIsClearing(true);

    try {
      const { error } = await supabase
        .from('navigation_history')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('Error clearing history:', error);
        toast.error('Erro ao limpar histórico');
        return;
      }

      toast.success('Histórico de navegação limpo com sucesso');
      setOpen(false);
    } catch (err) {
      console.error('Failed to clear history:', err);
      toast.error('Erro ao limpar histórico');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <History className="h-5 w-5 text-muted-foreground" />
        <div>
          <p className="font-medium text-foreground">Histórico de navegação</p>
          <p className="text-xs text-muted-foreground">Limpar destinos recentes</p>
        </div>
      </div>
      
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="max-w-sm mx-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Limpar histórico?</AlertDialogTitle>
            <AlertDialogDescription>
              Isso irá remover todos os seus destinos recentes. Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="h-12 touch-target">Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleClearHistory}
              disabled={isClearing}
              className="h-12 touch-target bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isClearing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Limpando...
                </>
              ) : (
                'Limpar histórico'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ClearHistorySection;
