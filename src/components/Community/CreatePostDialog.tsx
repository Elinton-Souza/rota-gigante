import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { FeedCategory } from '@/hooks/useFeed';

interface CreatePostDialogProps {
  onSubmit: (content: string, category: FeedCategory) => void;
  isPending: boolean;
}

const CreatePostDialog: React.FC<CreatePostDialogProps> = ({ onSubmit, isPending }) => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<FeedCategory>('aviso');

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSubmit(content.trim().slice(0, 500), category);
    setContent('');
    setCategory('aviso');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 w-full">
          <Plus className="h-4 w-4" />
          Nova Publicação
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova Publicação</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Select value={category} onValueChange={(v) => setCategory(v as FeedCategory)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="oferta_frete">Oferta de Frete</SelectItem>
              <SelectItem value="aviso">Aviso</SelectItem>
              <SelectItem value="dica">Dica</SelectItem>
              <SelectItem value="pergunta">Pergunta</SelectItem>
            </SelectContent>
          </Select>

          <Textarea
            placeholder="O que está acontecendo na estrada?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={500}
            rows={4}
          />
          <p className="text-xs text-muted-foreground text-right">{content.length}/500</p>

          <Button onClick={handleSubmit} disabled={!content.trim() || isPending} className="w-full">
            {isPending ? 'Publicando...' : 'Publicar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePostDialog;
