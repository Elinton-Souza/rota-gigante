import React from 'react';
import { Car } from 'lucide-react';

const ChatSafetyLock: React.FC = () => (
  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-warning/10 border border-warning/30 text-warning">
    <Car className="h-5 w-5 shrink-0" />
    <p className="text-sm font-medium">Chat disponível apenas com veículo parado</p>
  </div>
);

export default ChatSafetyLock;
